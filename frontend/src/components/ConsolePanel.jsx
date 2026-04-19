import React from "react";
import { Button } from "@/components/ui/button";
import { Eraser } from "lucide-react";

export default function ConsolePanel({ logs, onClear }) {
  return (
    <div className="h-full flex flex-col" data-testid="workspace-console-panel">
      <div className="flex items-center justify-between px-3 py-2 border-b border-border/70 bg-secondary/40">
        <div className="text-xs font-medium text-muted-foreground">
          Console {logs.length > 0 && <span className="text-primary">({logs.length})</span>}
        </div>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 px-2 text-xs"
          onClick={onClear}
          data-testid="workspace-console-clear-button"
        >
          <Eraser className="h-3.5 w-3.5 mr-1" />
          Clear
        </Button>
      </div>
      <div className="flex-1 overflow-auto font-mono text-xs bg-[#0a0f1b]">
        {logs.length === 0 ? (
          <div className="text-muted-foreground/70 italic px-3 py-3">Console output will appear here...</div>
        ) : (
          <div className="divide-y divide-border/30">
            {logs.map((l, i) => (
              <div key={i} className="px-3 py-1.5 flex items-start gap-2">
                <span
                  className={`h-1.5 w-1.5 rounded-full mt-1.5 flex-shrink-0 ${
                    l.level === "error"
                      ? "bg-rose-400"
                      : l.level === "warn"
                      ? "bg-amber-400"
                      : "bg-slate-500"
                  }`}
                />
                <pre
                  className={`whitespace-pre-wrap break-words ${
                    l.level === "error"
                      ? "text-rose-300"
                      : l.level === "warn"
                      ? "text-amber-300"
                      : "text-slate-200"
                  }`}
                >
                  {l.message}
                </pre>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
