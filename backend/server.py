from fastapi import FastAPI, APIRouter, HTTPException, Depends, Query, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import uuid
import bcrypt
import jwt
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Mongo
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT
JWT_SECRET = os.environ.get('JWT_SECRET', 'frontforge-dev-secret-change-me')
JWT_ALGO = 'HS256'
JWT_EXPIRE_HOURS = 24 * 7

app = FastAPI(title="FrontForge API")
api_router = APIRouter(prefix="/api")
security = HTTPBearer(auto_error=False)

# ===== Utilities =====
def now_utc() -> datetime:
    return datetime.now(timezone.utc)

def iso(dt: datetime) -> str:
    return dt.astimezone(timezone.utc).isoformat()

def serialize_doc(doc: Optional[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    if not doc:
        return None
    out = {}
    for k, v in doc.items():
        if k == '_id':
            continue
        if isinstance(v, datetime):
            out[k] = iso(v)
        elif isinstance(v, list):
            out[k] = [serialize_doc(i) if isinstance(i, dict) else (iso(i) if isinstance(i, datetime) else i) for i in v]
        elif isinstance(v, dict):
            out[k] = serialize_doc(v)
        else:
            out[k] = v
    return out

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))
    except Exception:
        return False

def create_jwt(user_id: str) -> str:
    payload = {
        'sub': user_id,
        'iat': int(now_utc().timestamp()),
        'exp': int((now_utc() + timedelta(hours=JWT_EXPIRE_HOURS)).timestamp()),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)

async def get_current_user(creds: Optional[HTTPAuthorizationCredentials] = Depends(security)) -> Dict[str, Any]:
    if not creds or not creds.credentials:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(creds.credentials, JWT_SECRET, algorithms=[JWT_ALGO])
        user_id = payload.get('sub')
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = await db.users.find_one({'id': user_id})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

async def maybe_user(creds: Optional[HTTPAuthorizationCredentials] = Depends(security)) -> Optional[Dict[str, Any]]:
    if not creds or not creds.credentials:
        return None
    try:
        payload = jwt.decode(creds.credentials, JWT_SECRET, algorithms=[JWT_ALGO])
        user = await db.users.find_one({'id': payload.get('sub')})
        return user
    except Exception:
        return None

# ===== Schemas =====
class RegisterIn(BaseModel):
    email: EmailStr
    username: str = Field(min_length=2, max_length=30)
    password: str = Field(min_length=6, max_length=128)

class LoginIn(BaseModel):
    email: EmailStr
    password: str

class AuthOut(BaseModel):
    token: str
    user: Dict[str, Any]

class TestCase(BaseModel):
    id: str
    type: str  # dom | output | style | consoleContains
    selector: Optional[str] = None
    assertion: str  # exists | hasText | hasClass | hasAttr | hasStyle | equals | contains
    attr: Optional[str] = None
    styleProp: Optional[str] = None
    expected: Any = None
    description: str
    points: int = 10

class StarterCode(BaseModel):
    html: str = ""
    css: str = ""
    js: str = ""

class ProblemIn(BaseModel):
    title: str
    description: str
    difficulty: str  # easy | medium | hard
    tags: List[str] = []
    starter_code: StarterCode
    test_cases: List[TestCase]
    points: int = 100
    preview_libs: List[str] = []  # e.g., ["tailwind", "bootstrap"]

class SubmissionIn(BaseModel):
    problem_id: str
    code: Dict[str, str]  # {html, css, js}
    passed_tests: int
    total_tests: int
    score: int
    test_results: List[Dict[str, Any]] = []

# ===== Public health =====
@api_router.get("/")
async def root():
    return {"message": "FrontForge API", "status": "ok"}

# ===== Auth =====
@api_router.post("/auth/register", response_model=AuthOut)
async def register(body: RegisterIn):
    existing = await db.users.find_one({'$or': [{'email': body.email.lower()}, {'username': body.username}]})
    if existing:
        raise HTTPException(status_code=400, detail="Email or username already registered")
    user_id = str(uuid.uuid4())
    user_doc = {
        'id': user_id,
        'email': body.email.lower(),
        'username': body.username,
        'password_hash': hash_password(body.password),
        'avatar': f"https://api.dicebear.com/7.x/identicon/svg?seed={body.username}",
        'points': 0,
        'streak': 0,
        'last_solved_date': None,
        'solved_problems': [],
        'badges': [],
        'created_at': now_utc(),
    }
    await db.users.insert_one(user_doc)
    token = create_jwt(user_id)
    user_out = serialize_doc(user_doc)
    user_out.pop('password_hash', None)
    return AuthOut(token=token, user=user_out)

@api_router.post("/auth/login", response_model=AuthOut)
async def login(body: LoginIn):
    user = await db.users.find_one({'email': body.email.lower()})
    if not user or not verify_password(body.password, user.get('password_hash', '')):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_jwt(user['id'])
    user_out = serialize_doc(user)
    user_out.pop('password_hash', None)
    return AuthOut(token=token, user=user_out)

@api_router.get("/auth/me")
async def me(current=Depends(get_current_user)):
    user_out = serialize_doc(current)
    user_out.pop('password_hash', None)
    return user_out

# ===== Problems =====
@api_router.get("/problems")
async def list_problems(
    difficulty: Optional[str] = None,
    tag: Optional[str] = None,
    search: Optional[str] = None,
    user=Depends(maybe_user),
):
    q: Dict[str, Any] = {}
    if difficulty and difficulty != 'all':
        q['difficulty'] = difficulty
    if tag and tag != 'all':
        q['tags'] = tag
    if search:
        q['title'] = {'$regex': search, '$options': 'i'}
    cursor = db.problems.find(q).sort('order', 1)
    items = await cursor.to_list(length=500)
    solved = set(user.get('solved_problems', [])) if user else set()
    out = []
    for p in items:
        pd = serialize_doc(p)
        pd['solved'] = pd['id'] in solved
        # Strip test_cases from list view to reduce payload (but keep count)
        pd['test_count'] = len(pd.get('test_cases', []))
        pd.pop('test_cases', None)
        pd.pop('starter_code', None)
        out.append(pd)
    return out

@api_router.get("/problems/{problem_id}")
async def get_problem(problem_id: str, user=Depends(maybe_user)):
    p = await db.problems.find_one({'id': problem_id})
    if not p:
        raise HTTPException(status_code=404, detail="Problem not found")
    pd = serialize_doc(p)
    if user:
        pd['solved'] = problem_id in user.get('solved_problems', [])
        # Load latest submission (to resume)
        last_sub = await db.submissions.find_one(
            {'user_id': user['id'], 'problem_id': problem_id},
            sort=[('created_at', -1)],
        )
        pd['last_submission'] = serialize_doc(last_sub) if last_sub else None
    else:
        pd['solved'] = False
        pd['last_submission'] = None
    return pd

# ===== Submissions =====
@api_router.post("/submissions")
async def create_submission(body: SubmissionIn, current=Depends(get_current_user)):
    problem = await db.problems.find_one({'id': body.problem_id})
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found")

    passed_all = body.passed_tests == body.total_tests and body.total_tests > 0
    already_solved = body.problem_id in current.get('solved_problems', [])

    sub_doc = {
        'id': str(uuid.uuid4()),
        'user_id': current['id'],
        'username': current['username'],
        'problem_id': body.problem_id,
        'problem_title': problem.get('title', ''),
        'difficulty': problem.get('difficulty', 'easy'),
        'code': body.code,
        'passed_tests': body.passed_tests,
        'total_tests': body.total_tests,
        'score': body.score,
        'status': 'accepted' if passed_all else 'wrong_answer',
        'test_results': body.test_results,
        'created_at': now_utc(),
    }
    await db.submissions.insert_one(sub_doc)

    # Update user stats if first-time pass
    newly_earned_badges: List[Dict[str, Any]] = []
    updates: Dict[str, Any] = {}
    points_delta = 0
    if passed_all and not already_solved:
        points_delta = problem.get('points', 100)
        today = now_utc().date().isoformat()
        last_date = current.get('last_solved_date')
        # Streak logic
        new_streak = current.get('streak', 0)
        if last_date == today:
            pass  # streak unchanged
        else:
            yesterday = (now_utc() - timedelta(days=1)).date().isoformat()
            if last_date == yesterday:
                new_streak += 1
            else:
                new_streak = 1
        updates = {
            '$addToSet': {'solved_problems': body.problem_id},
            '$inc': {'points': points_delta},
            '$set': {'streak': new_streak, 'last_solved_date': today},
        }
        await db.users.update_one({'id': current['id']}, updates)

        # Reload user to check badge eligibility
        updated = await db.users.find_one({'id': current['id']})
        newly_earned_badges = await _award_badges(updated)

    return {
        'submission': serialize_doc(sub_doc),
        'points_earned': points_delta,
        'newly_earned_badges': newly_earned_badges,
        'first_solve': passed_all and not already_solved,
    }

async def _award_badges(user: Dict[str, Any]) -> List[Dict[str, Any]]:
    existing = set(user.get('badges', []))
    badges = await db.badges.find({}).to_list(length=200)
    solved = user.get('solved_problems', [])
    # Count solves per difficulty
    counts = {'easy': 0, 'medium': 0, 'hard': 0}
    if solved:
        probs = await db.problems.find({'id': {'$in': solved}}).to_list(length=500)
        for p in probs:
            d = p.get('difficulty', 'easy')
            if d in counts:
                counts[d] += 1
    total_solved = len(solved)
    streak = user.get('streak', 0)
    points = user.get('points', 0)

    newly: List[Dict[str, Any]] = []
    for b in badges:
        if b['id'] in existing:
            continue
        criteria = b.get('criteria', {})
        kind = criteria.get('type')
        threshold = criteria.get('value', 0)
        ok = False
        if kind == 'first_solve' and total_solved >= 1:
            ok = True
        elif kind == 'easy_count' and counts['easy'] >= threshold:
            ok = True
        elif kind == 'medium_count' and counts['medium'] >= threshold:
            ok = True
        elif kind == 'hard_count' and counts['hard'] >= threshold:
            ok = True
        elif kind == 'total_count' and total_solved >= threshold:
            ok = True
        elif kind == 'streak' and streak >= threshold:
            ok = True
        elif kind == 'points' and points >= threshold:
            ok = True
        if ok:
            newly.append(serialize_doc(b))
            await db.users.update_one({'id': user['id']}, {'$addToSet': {'badges': b['id']}})
    return newly

@api_router.get("/submissions/user/{user_id}")
async def user_submissions(user_id: str):
    items = await db.submissions.find({'user_id': user_id}).sort('created_at', -1).limit(100).to_list(length=100)
    return [serialize_doc(i) for i in items]

@api_router.get("/submissions/me")
async def my_submissions(current=Depends(get_current_user)):
    items = await db.submissions.find({'user_id': current['id']}).sort('created_at', -1).limit(100).to_list(length=100)
    return [serialize_doc(i) for i in items]

# ===== Leaderboard =====
@api_router.get("/leaderboard")
async def leaderboard(limit: int = Query(50, ge=1, le=200)):
    cursor = db.users.find({}, {'password_hash': 0}).sort([('points', -1), ('username', 1)]).limit(limit)
    items = await cursor.to_list(length=limit)
    out = []
    for idx, u in enumerate(items):
        ud = serialize_doc(u)
        ud.pop('password_hash', None)
        ud.pop('email', None)
        ud['rank'] = idx + 1
        ud['solved_count'] = len(ud.get('solved_problems', []))
        ud['badges_count'] = len(ud.get('badges', []))
        out.append(ud)
    return out

# ===== Profile =====
@api_router.get("/profile/{user_id}")
async def profile(user_id: str):
    u = await db.users.find_one({'id': user_id})
    if not u:
        raise HTTPException(status_code=404, detail="User not found")
    ud = serialize_doc(u)
    ud.pop('password_hash', None)
    ud.pop('email', None)
    # Gather badges details
    badge_ids = ud.get('badges', [])
    badges_docs = await db.badges.find({'id': {'$in': badge_ids}}).to_list(length=200) if badge_ids else []
    ud['badges_detail'] = [serialize_doc(b) for b in badges_docs]
    # Submission counts per difficulty
    pipeline = [
        {'$match': {'user_id': user_id, 'status': 'accepted'}},
        {'$group': {'_id': '$problem_id', 'difficulty': {'$first': '$difficulty'}}},
    ]
    solved = await db.submissions.aggregate(pipeline).to_list(length=500)
    stats = {'easy': 0, 'medium': 0, 'hard': 0}
    for s in solved:
        d = s.get('difficulty', 'easy')
        if d in stats:
            stats[d] += 1
    ud['stats'] = {
        'solved_easy': stats['easy'],
        'solved_medium': stats['medium'],
        'solved_hard': stats['hard'],
        'total_solved': len(ud.get('solved_problems', [])),
    }
    # Recent submissions
    subs = await db.submissions.find({'user_id': user_id}).sort('created_at', -1).limit(20).to_list(length=20)
    ud['recent_submissions'] = [serialize_doc(s) for s in subs]
    return ud

# ===== Badges =====
@api_router.get("/badges")
async def list_badges():
    items = await db.badges.find({}).to_list(length=200)
    return [serialize_doc(b) for b in items]

# ===== Stats =====
@api_router.get("/stats/overview")
async def stats_overview():
    users_count = await db.users.count_documents({})
    problems_count = await db.problems.count_documents({})
    submissions_count = await db.submissions.count_documents({})
    return {
        'users': users_count,
        'problems': problems_count,
        'submissions': submissions_count,
    }

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def on_startup():
    # Indexes
    try:
        await db.users.create_index('id', unique=True)
        await db.users.create_index('email', unique=True)
        await db.users.create_index('username', unique=True)
        await db.problems.create_index('id', unique=True)
        await db.problems.create_index('difficulty')
        await db.problems.create_index('tags')
        await db.submissions.create_index([('user_id', 1), ('created_at', -1)])
        await db.submissions.create_index('problem_id')
        await db.badges.create_index('id', unique=True)
        logger.info('Indexes ensured')
    except Exception as e:
        logger.warning(f"Index creation issue: {e}")
    # Seed if empty
    try:
        from seed_data import seed_if_empty
        await seed_if_empty(db)
    except Exception as e:
        logger.error(f"Seed error: {e}")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
