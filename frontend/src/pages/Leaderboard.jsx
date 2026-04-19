import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link } from "react-router-dom";
import { Crown, Medal, Trophy, Flame } from "lucide-react";

export default function Leaderboard() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/leaderboard", { params: { limit: 100 } });
        setRows(data);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <div className="mb-6">
        <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight">
          Leaderboard
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Top coders by points earned.
        </p>
      </div>

      {loading ? (
        <Skeleton className="h-96 rounded-xl" />
      ) : rows.length === 0 ? (
        <Card className="p-10 text-center border-dashed">
          <Trophy className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <div className="font-medium">No rankings yet</div>
          <div className="text-sm text-muted-foreground mt-1">Be the first to solve problems.</div>
        </Card>
      ) : (
        <Card className="border-border/70 overflow-hidden" data-testid="leaderboard-table">
          <div className="grid grid-cols-[48px_1fr_90px_90px_90px] md:grid-cols-[56px_1fr_100px_100px_100px] items-center gap-3 px-4 py-3 text-xs text-muted-foreground border-b border-border/70 bg-secondary/40">
            <div>Rank</div>
            <div>User</div>
            <div className="text-right">Points</div>
            <div className="text-right">Solved</div>
            <div className="text-right">Streak</div>
          </div>
          {rows.map((u) => (
            <div
              key={u.id}
              className="grid grid-cols-[48px_1fr_90px_90px_90px] md:grid-cols-[56px_1fr_100px_100px_100px] items-center gap-3 px-4 py-3 border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors"
              data-testid="leaderboard-row"
            >
              <div className="text-sm font-mono">
                <RankCell rank={u.rank} />
              </div>
              <Link to={`/profile/${u.id}`} className="flex items-center gap-3 min-w-0">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={u.avatar} alt={u.username} />
                  <AvatarFallback className="text-xs">
                    {(u.username || "U").slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium truncate hover:text-primary">{u.username}</span>
              </Link>
              <div className="text-right text-sm font-semibold text-primary">{u.points || 0}</div>
              <div className="text-right text-sm text-muted-foreground">{u.solved_count}</div>
              <div className="text-right text-sm">
                <span className="inline-flex items-center gap-1 text-amber-300">
                  <Flame className="h-3.5 w-3.5" />
                  {u.streak || 0}
                </span>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}

function RankCell({ rank }) {
  if (rank === 1) {
    return (
      <span className="inline-flex items-center gap-1 text-amber-300">
        <Crown className="h-4 w-4" /> 1
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="inline-flex items-center gap-1 text-slate-300">
        <Medal className="h-4 w-4" /> 2
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="inline-flex items-center gap-1 text-amber-500">
        <Medal className="h-4 w-4" /> 3
      </span>
    );
  }
  return <span className="text-muted-foreground">{rank}</span>;
}
