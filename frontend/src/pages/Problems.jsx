import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import DifficultyBadge from "@/components/DifficultyBadge";
import { Search, CheckCircle2, ArrowUpRight, FlaskConical } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";

export default function Problems() {
  const { user } = useAuth();
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [difficulty, setDifficulty] = useState("all");
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState("all");

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (difficulty !== "all") params.difficulty = difficulty;
      if (activeTag !== "all") params.tag = activeTag;
      if (search) params.search = search;
      const { data } = await api.get("/problems", { params });
      setProblems(data);
    } catch (e) {
      setProblems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty, search, activeTag, user?.id]);

  const allTags = useMemo(() => {
    const s = new Set();
    problems.forEach((p) => (p.tags || []).forEach((t) => s.add(t)));
    return Array.from(s).sort();
  }, [problems]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight">
            Problems
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Browse challenges, filter by difficulty or tag, and start building.
          </p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search problems..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="problems-search-input"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-3 items-center mb-6">
        <ToggleGroup
          type="single"
          value={difficulty}
          onValueChange={(v) => v && setDifficulty(v)}
          data-testid="problems-difficulty-filter"
        >
          <ToggleGroupItem value="all" className="text-xs">All</ToggleGroupItem>
          <ToggleGroupItem value="easy" className="text-xs data-[state=on]:text-emerald-300">Easy</ToggleGroupItem>
          <ToggleGroupItem value="medium" className="text-xs data-[state=on]:text-amber-300">Medium</ToggleGroupItem>
          <ToggleGroupItem value="hard" className="text-xs data-[state=on]:text-rose-300">Hard</ToggleGroupItem>
        </ToggleGroup>

        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5" data-testid="problems-tag-filter">
            <TagChip active={activeTag === "all"} onClick={() => setActiveTag("all")}>
              All tags
            </TagChip>
            {allTags.map((t) => (
              <TagChip key={t} active={activeTag === t} onClick={() => setActiveTag(t)}>
                {t}
              </TagChip>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-xl" />
          ))}
        </div>
      ) : problems.length === 0 ? (
        <Card className="p-10 text-center border-dashed">
          <FlaskConical className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
          <div className="font-medium">No problems match your filters</div>
          <div className="text-sm text-muted-foreground mt-1">Try clearing the search or filters.</div>
          <Button
            variant="secondary"
            className="mt-4"
            onClick={() => {
              setSearch("");
              setDifficulty("all");
              setActiveTag("all");
            }}
          >
            Clear filters
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {problems.map((p, idx) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: Math.min(idx * 0.02, 0.2) }}
            >
              <Link to={`/problems/${p.id}`} data-testid="problem-card-open-button">
                <Card className="p-5 h-full card-hover border-border/70 bg-card/80 hover:bg-card hover:border-border/90" data-testid="problem-card">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-muted-foreground font-mono">#{p.order}</div>
                      <div className="font-display text-lg font-semibold tracking-tight mt-0.5">
                        {p.title}
                      </div>
                    </div>
                    <DifficultyBadge difficulty={p.difficulty} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(p.tags || []).slice(0, 4).map((t) => (
                      <span
                        key={t}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-muted text-muted-foreground"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <span className="text-muted-foreground">
                        {p.test_count} tests
                      </span>
                      <span className="text-primary font-medium">{p.points} pts</span>
                    </div>
                    {p.solved ? (
                      <span className="inline-flex items-center gap-1 text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Solved
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-muted-foreground group-hover:text-primary">
                        Open <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function TagChip({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`text-[11px] px-2.5 py-1 rounded-md border transition-colors duration-150 ${
        active
          ? "bg-primary/15 text-primary border-primary/30"
          : "bg-muted text-muted-foreground border-border hover:border-border/80"
      }`}
    >
      {children}
    </button>
  );
}
