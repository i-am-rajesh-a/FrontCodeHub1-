import React from "react";
import { CheckCircle2, XCircle, Loader2, CircleDashed } from "lucide-react";

export default function TestsPanel({ results, running, totalTests }) {
  const passed = results.filter((r) => r.passed).length;
  const total = results.length || totalTests || 0;

  return (
    <div className="h-full flex flex-col" data-testid="workspace-tests-panel">
      <div className="flex items-center justify-between px-3 py-2 border-b border-border/70 bg-secondary/40">
        <div className="text-xs font-medium text-muted-foreground">Tests</div>
        <div className="text-xs">
          {running ? (
            <span className="inline-flex items-center gap-1.5 text-primary">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Running…
            </span>
          ) : total > 0 ? (
            <span
              className={
                passed === total
                  ? "text-emerald-300 font-semibold"
                  : "text-muted-foreground"
              }
              data-testid="tests-summary"
            >
              {passed}/{total} passed
            </span>
          ) : (
            <span className="text-muted-foreground">Not run yet</span>
          )}
        </div>
      </div>
      <div className="flex-1 overflow-auto">
        {results.length === 0 ? (
          <div className="text-xs text-muted-foreground italic p-3">
            Click <span className="text-primary font-medium">Run Tests</span> to evaluate your solution.
          </div>
        ) : (
          <ul className="divide-y divide-border/40">
            {results.map((r, i) => (
              <li key={r.id || i} className="px-3 py-2 flex items-start gap-2" data-testid={`test-result-${i}`}>
                <div className="mt-0.5 flex-shrink-0">
                  {r.passed ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : r.deferred ? (
                    <CircleDashed className="h-4 w-4 text-amber-300" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-400" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div
                    className={`text-sm ${
                      r.passed ? "text-slate-100" : "text-slate-200"
                    }`}
                  >
                    {r.description}
                  </div>
                  {!r.passed && r.message && (
                    <div className="text-xs text-rose-300/80 mt-0.5 font-mono">
                      {r.message}
                    </div>
                  )}
                </div>
                <div className="text-[10px] text-muted-foreground flex-shrink-0">
                  {r.points} pt{r.points === 1 ? "" : "s"}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
