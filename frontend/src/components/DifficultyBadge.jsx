import React from "react";
import { DIFFICULTY_STYLES } from "@/lib/difficulty";

export default function DifficultyBadge({ difficulty, className = "" }) {
  const s = DIFFICULTY_STYLES[difficulty] || DIFFICULTY_STYLES.easy;
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-md ${s.badge} ${className}`}
      data-testid="problem-card-difficulty-badge"
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}
