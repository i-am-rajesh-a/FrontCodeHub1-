import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import DifficultyBadge from "@/components/DifficultyBadge";
import {
  Trophy,
  Flame,
  Award,
  Lock,
  CheckCircle2,
  XCircle,
  Sparkles,
  Star,
  Swords,
  Dumbbell,
  Target,
  Calendar,
  Medal,
} from "lucide-react";

const ICONS = {
  sparkles: Sparkles,
  flame: Flame,
  swords: Swords,
  dumbbell: Dumbbell,
  trophy: Trophy,
  target: Target,
  star: Star,
  calendar: Calendar,
  medal: Medal,
};

export default function Profile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [allBadges, setAllBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [{ data: p }, { data: b }] = await Promise.all([
          api.get(`/profile/${id}`),
          api.get(`/badges`),
        ]);
        setProfile(p);
        setAllBadges(b);
      } catch (e) {
        setProfile(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Skeleton className="h-40 rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl md:col-span-2" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="font-display text-xl">User not found</div>
        <p className="text-sm text-muted-foreground mt-2">This profile does not exist.</p>
      </div>
    );
  }

  const totalProblems = 16;
  const progress = Math.min(100, Math.round((profile.stats.total_solved / totalProblems) * 100));
  const ownedBadgeIds = new Set(profile.badges || []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Header */}
      <Card className="p-6 border-border/70 bg-card/80">
        <div className="flex flex-col md:flex-row md:items-center gap-5">
          <Avatar className="h-20 w-20 border border-border">
            <AvatarImage src={profile.avatar} alt={profile.username} />
            <AvatarFallback className="text-xl">
              {(profile.username || "U").slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="font-display text-2xl font-semibold tracking-tight" data-testid="profile-username">
              {profile.username}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Stat icon={Trophy} label="Points" value={profile.points || 0} testId="profile-points-value" tone="primary" />
              <Stat icon={Flame} label="Streak" value={`${profile.streak || 0} day`} tone="amber" />
              <Stat icon={CheckCircle2} label="Solved" value={profile.stats.total_solved} tone="emerald" />
              <Stat icon={Award} label="Badges" value={(profile.badges || []).length} tone="cyan" />
            </div>
            <div className="mt-4 max-w-md">
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>Progress</span>
                <span>
                  {profile.stats.total_solved}/{totalProblems} problems
                </span>
              </div>
              <Progress value={progress} />
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
        {/* Difficulty breakdown */}
        <Card className="p-5 border-border/70 bg-card/80" data-testid="profile-stats">
          <div className="font-display text-lg font-semibold mb-3">Solved by difficulty</div>
          <DiffRow tone="emerald" label="Easy" value={profile.stats.solved_easy} />
          <DiffRow tone="amber" label="Medium" value={profile.stats.solved_medium} />
          <DiffRow tone="rose" label="Hard" value={profile.stats.solved_hard} />
        </Card>

        {/* Badges */}
        <Card className="p-5 border-border/70 bg-card/80 lg:col-span-2" data-testid="profile-badges-grid">
          <div className="font-display text-lg font-semibold mb-3">Badges</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {allBadges.map((b) => {
              const owned = ownedBadgeIds.has(b.id);
              const Icon = ICONS[b.icon] || Award;
              return (
                <div
                  key={b.id}
                  className={`p-3 rounded-lg border flex items-start gap-2.5 ${
                    owned
                      ? "bg-amber-500/10 border-amber-500/25"
                      : "bg-muted/40 border-dashed border-border/60 opacity-70"
                  }`}
                  title={b.description}
                >
                  <div
                    className={`h-8 w-8 rounded-md grid place-items-center flex-shrink-0 ${
                      owned ? "bg-amber-500/20 text-amber-300" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {owned ? <Icon className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                  </div>
                  <div>
                    <div className="text-sm font-medium">{b.name}</div>
                    <div className="text-xs text-muted-foreground leading-snug">{b.description}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Recent submissions */}
      <Card className="p-5 border-border/70 bg-card/80 mt-4">
        <div className="flex items-center justify-between mb-3">
          <div className="font-display text-lg font-semibold">Recent submissions</div>
          <Link to="/problems" className="text-sm text-primary hover:underline">
            Solve more
          </Link>
        </div>
        {profile.recent_submissions.length === 0 ? (
          <div className="text-sm text-muted-foreground py-6 text-center">
            No submissions yet.
          </div>
        ) : (
          <div className="divide-y divide-border/60">
            {profile.recent_submissions.map((s) => (
              <div key={s.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {s.status === "accepted" ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-400 flex-shrink-0" />
                  )}
                  <Link
                    to={`/problems/${s.problem_id}`}
                    className="text-sm font-medium hover:text-primary truncate"
                  >
                    {s.problem_title}
                  </Link>
                  <DifficultyBadge difficulty={s.difficulty} />
                </div>
                <div className="text-xs text-muted-foreground whitespace-nowrap">
                  {s.passed_tests}/{s.total_tests} • {new Date(s.created_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function Stat({ icon: Icon, label, value, tone = "primary", testId }) {
  const tones = {
    primary: "bg-primary/10 text-primary border-primary/25",
    amber: "bg-amber-500/10 text-amber-300 border-amber-500/25",
    emerald: "bg-emerald-500/10 text-emerald-300 border-emerald-500/25",
    cyan: "bg-cyan-500/10 text-cyan-300 border-cyan-500/25",
  };
  return (
    <div
      className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-md border ${tones[tone]}`}
      data-testid={testId}
    >
      <Icon className="h-3.5 w-3.5" />
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-xs font-semibold">{value}</span>
    </div>
  );
}

function DiffRow({ tone, label, value }) {
  const tones = {
    emerald: "bg-emerald-500",
    amber: "bg-amber-500",
    rose: "bg-rose-500",
  };
  return (
    <div className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
      <div className="flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${tones[tone]}`} />
        <span className="text-sm">{label}</span>
      </div>
      <span className="text-sm font-semibold">{value}</span>
    </div>
  );
}
