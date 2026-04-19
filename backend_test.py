#!/usr/bin/env python3
"""
Backend API Testing for FrontForge Platform
Tests all authentication, problems, submissions, profile, leaderboard, and badges endpoints
"""

import requests
import sys
import uuid
from datetime import datetime

class FrontForgeAPITester:
    def __init__(self, base_url="https://frontend-dojo-1.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if not success:
                details += f" (expected {expected_status})"
                try:
                    error_data = response.json()
                    details += f" - {error_data.get('detail', 'No error details')}"
                except:
                    details += f" - {response.text[:100]}"

            self.log_test(name, success, details)
            
            if success:
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test API health endpoint"""
        success, response = self.run_test(
            "API Health Check",
            "GET",
            "",
            200
        )
        return success and response.get('status') == 'ok'

    def test_register(self):
        """Test user registration"""
        unique_id = str(uuid.uuid4())[:8]
        test_email = f"test_{unique_id}@example.com"
        test_username = f"testuser_{unique_id}"
        test_password = "TestPass123!"

        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data={
                "email": test_email,
                "username": test_username,
                "password": test_password
            }
        )
        
        if success and 'token' in response and 'user' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            self.test_email = test_email
            self.test_password = test_password
            return True
        return False

    def test_login(self):
        """Test user login with registered credentials"""
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data={
                "email": self.test_email,
                "password": self.test_password
            }
        )
        
        if success and 'token' in response:
            self.token = response['token']
            return True
        return False

    def test_login_invalid(self):
        """Test login with invalid credentials"""
        success, response = self.run_test(
            "Login Invalid Credentials",
            "POST",
            "auth/login",
            401,
            data={
                "email": "invalid@example.com",
                "password": "wrongpassword"
            }
        )
        return success

    def test_auth_me(self):
        """Test /auth/me endpoint with valid JWT"""
        success, response = self.run_test(
            "Get Current User (/auth/me)",
            "GET",
            "auth/me",
            200
        )
        return success and response.get('id') == self.user_id

    def test_problems_list(self):
        """Test GET /problems - returns 16 seeded problems"""
        success, response = self.run_test(
            "List All Problems",
            "GET",
            "problems",
            200
        )
        
        if success:
            problems = response if isinstance(response, list) else []
            expected_count = 16
            actual_count = len(problems)
            
            if actual_count == expected_count:
                self.log_test(f"Problems Count Check ({expected_count})", True)
                return True
            else:
                self.log_test(f"Problems Count Check", False, f"Expected {expected_count}, got {actual_count}")
                return False
        return False

    def test_problems_difficulty_filter(self):
        """Test problems filtering by difficulty"""
        for difficulty in ['easy', 'medium', 'hard']:
            success, response = self.run_test(
                f"Filter Problems by {difficulty.title()}",
                "GET",
                f"problems?difficulty={difficulty}",
                200
            )
            
            if success and isinstance(response, list):
                # Check that all returned problems have the correct difficulty
                all_correct = all(p.get('difficulty') == difficulty for p in response)
                if not all_correct:
                    self.log_test(f"Difficulty Filter Validation ({difficulty})", False, "Some problems have wrong difficulty")
                    return False
                else:
                    self.log_test(f"Difficulty Filter Validation ({difficulty})", True)
            else:
                return False
        return True

    def test_problems_search(self):
        """Test problems search functionality"""
        success, response = self.run_test(
            "Search Problems (Hello)",
            "GET",
            "problems?search=Hello",
            200
        )
        
        if success and isinstance(response, list):
            # Should find "Hello Heading" problem
            found_hello = any('Hello' in p.get('title', '') for p in response)
            if found_hello:
                self.log_test("Search Results Validation", True)
                return True
            else:
                self.log_test("Search Results Validation", False, "No 'Hello' problems found")
                return False
        return False

    def test_problems_tag_filter(self):
        """Test problems filtering by tag"""
        success, response = self.run_test(
            "Filter Problems by Tag (html)",
            "GET",
            "problems?tag=html",
            200
        )
        
        if success and isinstance(response, list):
            # Check that returned problems have the 'html' tag
            has_html_tag = any('html' in p.get('tags', []) for p in response)
            if has_html_tag:
                self.log_test("Tag Filter Validation", True)
                return True
            else:
                self.log_test("Tag Filter Validation", False, "No problems with 'html' tag found")
                return False
        return False

    def test_problem_detail(self):
        """Test GET /problems/:id - get specific problem with test_cases and starter_code"""
        # First get a problem ID from the list
        success, problems = self.run_test(
            "Get Problems for Detail Test",
            "GET",
            "problems",
            200
        )
        
        if not success or not problems:
            return False
            
        problem_id = problems[0]['id']
        
        success, response = self.run_test(
            "Get Problem Detail",
            "GET",
            f"problems/{problem_id}",
            200
        )
        
        if success:
            # Check that it has test_cases and starter_code
            has_test_cases = 'test_cases' in response and isinstance(response['test_cases'], list)
            has_starter_code = 'starter_code' in response and isinstance(response['starter_code'], dict)
            
            if has_test_cases and has_starter_code:
                self.log_test("Problem Detail Structure", True)
                self.test_problem_id = problem_id  # Store for submission test
                return True
            else:
                self.log_test("Problem Detail Structure", False, "Missing test_cases or starter_code")
                return False
        return False

    def test_submission_create(self):
        """Test POST /submissions - create submission and check points/badges"""
        if not hasattr(self, 'test_problem_id'):
            self.log_test("Create Submission", False, "No problem ID available")
            return False
            
        success, response = self.run_test(
            "Create Submission",
            "POST",
            "submissions",
            200,
            data={
                "problem_id": self.test_problem_id,
                "code": {
                    "html": "<h1>Hello, FrontForge!</h1>",
                    "css": "",
                    "js": ""
                },
                "passed_tests": 2,
                "total_tests": 2,
                "score": 100,
                "test_results": []
            }
        )
        
        if success:
            # Check response structure
            has_submission = 'submission' in response
            has_points = 'points_earned' in response
            has_badges = 'newly_earned_badges' in response
            has_first_solve = 'first_solve' in response
            
            if all([has_submission, has_points, has_badges, has_first_solve]):
                self.log_test("Submission Response Structure", True)
                return True
            else:
                self.log_test("Submission Response Structure", False, "Missing required fields")
                return False
        return False

    def test_my_submissions(self):
        """Test GET /submissions/me - get user's submissions"""
        success, response = self.run_test(
            "Get My Submissions",
            "GET",
            "submissions/me",
            200
        )
        
        if success and isinstance(response, list):
            # Should have at least one submission from previous test
            if len(response) >= 1:
                self.log_test("Submissions List Validation", True)
                return True
            else:
                self.log_test("Submissions List Validation", False, "No submissions found")
                return False
        return False

    def test_profile(self):
        """Test GET /profile/:id - get user profile with stats and badges"""
        success, response = self.run_test(
            "Get User Profile",
            "GET",
            f"profile/{self.user_id}",
            200
        )
        
        if success:
            # Check profile structure
            has_stats = 'stats' in response
            has_badges_detail = 'badges_detail' in response
            has_recent_submissions = 'recent_submissions' in response
            
            if all([has_stats, has_badges_detail, has_recent_submissions]):
                self.log_test("Profile Structure Validation", True)
                return True
            else:
                self.log_test("Profile Structure Validation", False, "Missing required profile fields")
                return False
        return False

    def test_leaderboard(self):
        """Test GET /leaderboard - get ranked users by points"""
        success, response = self.run_test(
            "Get Leaderboard",
            "GET",
            "leaderboard",
            200
        )
        
        if success and isinstance(response, list):
            # Check that users have rank, points, solved_count
            if response:
                user = response[0]
                has_rank = 'rank' in user
                has_points = 'points' in user
                has_solved_count = 'solved_count' in user
                
                if all([has_rank, has_points, has_solved_count]):
                    self.log_test("Leaderboard Structure Validation", True)
                    return True
                else:
                    self.log_test("Leaderboard Structure Validation", False, "Missing required leaderboard fields")
                    return False
            else:
                self.log_test("Leaderboard Data", True, "Empty leaderboard is valid")
                return True
        return False

    def test_badges_list(self):
        """Test GET /badges - get all 11 badges"""
        success, response = self.run_test(
            "List All Badges",
            "GET",
            "badges",
            200
        )
        
        if success and isinstance(response, list):
            expected_count = 11
            actual_count = len(response)
            
            if actual_count == expected_count:
                self.log_test(f"Badges Count Check ({expected_count})", True)
                return True
            else:
                self.log_test(f"Badges Count Check", False, f"Expected {expected_count}, got {actual_count}")
                return False
        return False

    def run_all_tests(self):
        """Run all backend API tests"""
        print("🚀 Starting FrontForge Backend API Tests")
        print(f"Testing against: {self.base_url}")
        print("=" * 60)
        
        # Health check
        if not self.test_health_check():
            print("❌ API is not responding. Stopping tests.")
            return False
            
        # Authentication tests
        if not self.test_register():
            print("❌ Registration failed. Stopping tests.")
            return False
            
        if not self.test_login():
            print("❌ Login failed. Stopping tests.")
            return False
            
        self.test_login_invalid()
        self.test_auth_me()
        
        # Problems tests
        self.test_problems_list()
        self.test_problems_difficulty_filter()
        self.test_problems_search()
        self.test_problems_tag_filter()
        self.test_problem_detail()
        
        # Submissions tests
        self.test_submission_create()
        self.test_my_submissions()
        
        # Profile and leaderboard tests
        self.test_profile()
        self.test_leaderboard()
        
        # Badges test
        self.test_badges_list()
        
        # Summary
        print("\n" + "=" * 60)
        print(f"📊 Backend API Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All backend tests passed!")
            return True
        else:
            print(f"⚠️  {self.tests_run - self.tests_passed} tests failed")
            return False

def main():
    tester = FrontForgeAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())