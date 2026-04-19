import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ArrowRight,
  Code2,
  Terminal,
  Trophy,
  Zap,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="relative">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 hero-radial pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 md:pt-24 pb-16">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/25 bg-primary/10 text-primary text-xs font-medium">
              <Sparkles className="h-3.5 w-3.5" />
              Practice. Build. Level up.
            </div>
            <h1 className="font-display mt-5 text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.05]">
              The dojo for <span className="text-primary">front-end</span> coders.
            </h1>
            <p className="mt-5 text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed">
              Solve real HTML, CSS, and JavaScript challenges in a browser IDE with a live
              sandboxed preview and instant automated evaluation. Ship muscle memory, not slides.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild data-testid="landing-start-button">
                <Link to={user ? "/problems" : "/register"}>
                  {user ? "Continue Practicing" : "Start Practicing"}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="secondary" asChild data-testid="landing-browse-button">
                <Link to="/problems">Browse Problems</Link>
              </Button>
            </div>
          </motion.div>

          {/* Preview mock */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-14"
          >
            <Card className="overflow-hidden border-border/70 bg-card/80 backdrop-blur supports-[backdrop-filter]:bg-card/60">
              <div className="flex items-center gap-2 px-4 h-9 border-b border-border/70 bg-secondary/50">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500/60" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/60" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/60" />
                <span className="ml-3 text-xs text-muted-foreground font-mono">frontforge/problems/center-a-div</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 min-h-[280px]">
                <div className="p-4 border-r border-border/70">
                  <div className="text-xs text-muted-foreground mb-2">Problem</div>
                  <div className="font-display text-lg">Center a Div</div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Horizontally and vertically center <code className="font-mono text-primary">#box</code> using any CSS technique.
                  </p>
                </div>
                <div className="p-4 border-r border-border/70 bg-[#0b1220]">
                  <div className="text-xs text-muted-foreground mb-2">Editor</div>
                  <pre className="font-mono text-xs leading-relaxed text-slate-200">
{`body {
  display: flex;
  justify-content: center;
  align-items: center;
}
#box {
  padding: 16px 24px;
  background: #0ea5e9;
}`}
                  </pre>
                </div>
                <div className="p-4">
                  <div className="text-xs text-muted-foreground mb-2">Preview & Tests</div>
                  <div className="h-24 rounded-md bg-background border border-border/70 grid place-items-center">
                    <div className="px-3 py-1 rounded-md bg-primary text-primary-foreground text-xs">Centered!</div>
                  </div>
                  <div className="mt-3 space-y-1.5">
                    <TestRow passed label="body uses flex" />
                    <TestRow passed label="justify-content: center" />
                    <TestRow passed label="align-items: center" />
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Feature
            icon={Code2}
            title="Real IDE in your browser"
            desc="Monaco editor with HTML/CSS/JS tabs, syntax highlighting, and autocomplete."
          />
          <Feature
            icon={Terminal}
            title="Live sandboxed preview"
            desc="Your code runs in an isolated iframe. Capture console output in real time."
          />
          <Feature
            icon={ShieldCheck}
            title="Deterministic evaluation"
            desc="Automated DOM, style, and output assertions with crisp pass/fail signals."
          />
          <Feature
            icon={Trophy}
            title="Leaderboard & badges"
            desc="Earn points, streaks, and badges as you solve progressively harder problems."
          />
          <Feature
            icon={Zap}
            title="Instant feedback loop"
            desc="Debounced rendering, in-iframe console, and sub-second test execution."
          />
          <Feature
            icon={Sparkles}
            title="Tailwind + Bootstrap ready"
            desc="Optional CDN libs preloaded into the preview on problems that need them."
          />
        </div>
      </section>
    </div>
  );
}

function Feature({ icon: Icon, title, desc }) {
  return (
    <Card className="p-5 card-hover border-border/70 bg-card/60">
      <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary border border-primary/25 grid place-items-center mb-3">
        <Icon className="h-4 w-4" />
      </div>
      <div className="font-display text-base font-semibold">{title}</div>
      <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
    </Card>
  );
}

function TestRow({ passed, label }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className={`h-1.5 w-1.5 rounded-full ${passed ? "bg-emerald-400" : "bg-rose-400"}`} />
      <span className={passed ? "text-emerald-300" : "text-rose-300"}>{label}</span>
    </div>
  );
}
