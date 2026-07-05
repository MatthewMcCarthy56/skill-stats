"use client";

import { useMemo, useState } from "react";
import { Domain } from "@/types/domain";
import { getAllGoals, sortGoalsByDueDate } from "@/lib/domains";

interface GoalsListProps {
  domains: Domain[];
  onToggleGoalCompleted: (domainId: string, skillId: string, goalId: string) => void;
  onRemoveGoal: (domainId: string, skillId: string, goalId: string) => void;
}

export default function GoalsList({
  domains,
  onToggleGoalCompleted,
  onRemoveGoal,
}: GoalsListProps) {
  const [activeDomainIds, setActiveDomainIds] = useState<Set<string>>(new Set());
  const [hideCompleted, setHideCompleted] = useState(false);
  const [dueDateFilter, setDueDateFilter] = useState<"all" | "has-due-date" | "no-due-date">(
    "all"
  );
  const today = new Date().toISOString().slice(0, 10);

  const toggleFilter = (domainId: string) => {
    setActiveDomainIds((prev) => {
      const next = new Set(prev);
      if (next.has(domainId)) next.delete(domainId);
      else next.add(domainId);
      return next;
    });
  };

  const allGoals = useMemo(() => sortGoalsByDueDate(getAllGoals(domains)), [domains]);
  const goals = allGoals
    .filter((g) => activeDomainIds.size === 0 || activeDomainIds.has(g.domainId))
    .filter((g) => !hideCompleted || !g.completed)
    .filter((g) => {
      if (dueDateFilter === "has-due-date") return !!g.dueDate;
      if (dueDateFilter === "no-due-date") return !g.dueDate;
      return true;
    });

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
          Goals
        </h2>
        <label className="flex items-center gap-1.5 text-xs text-slate-400">
          <input
            type="checkbox"
            checked={hideCompleted}
            onChange={() => setHideCompleted((prev) => !prev)}
            className="h-3.5 w-3.5 cursor-pointer accent-slate-600"
          />
          Hide completed
        </label>
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setActiveDomainIds(new Set())}
          className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
            activeDomainIds.size === 0
              ? "border-slate-500 bg-slate-800 text-slate-100"
              : "border-slate-700 text-slate-400 hover:border-slate-600"
          }`}
        >
          All
        </button>
        {domains.map((d) => {
          const active = activeDomainIds.has(d.id);
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => toggleFilter(d.id)}
              className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors"
              style={
                active
                  ? { borderColor: d.color, background: `${d.color}22`, color: d.color }
                  : { borderColor: "#334155", color: "#94a3b8" }
              }
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: d.color }}
              />
              {d.name}
            </button>
          );
        })}
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {(
          [
            { key: "all", label: "All" },
            { key: "has-due-date", label: "Has due date" },
            { key: "no-due-date", label: "No due date" },
          ] as const
        ).map((opt) => (
          <button
            key={opt.key}
            type="button"
            onClick={() => setDueDateFilter(opt.key)}
            className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
              dueDateFilter === opt.key
                ? "border-slate-500 bg-slate-800 text-slate-100"
                : "border-slate-700 text-slate-400 hover:border-slate-600"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {goals.length === 0 && (
        <p className="text-sm text-slate-600">
          {allGoals.length === 0
            ? "No goals yet — open a domain and add one to a skill."
            : hideCompleted && goals.length === 0 && allGoals.every((g) => g.completed)
              ? "All goals are completed."
              : "No goals match this filter."}
        </p>
      )}

      <div className="flex-1 divide-y divide-slate-800 overflow-y-auto pr-3">
        {goals.map((goal) => {
          const overdue = !goal.completed && !!goal.dueDate && goal.dueDate < today;
          return (
            <div key={goal.id} className="flex items-center gap-3 py-2.5 text-sm">
              <input
                type="checkbox"
                checked={goal.completed}
                onChange={() =>
                  onToggleGoalCompleted(goal.domainId, goal.skillId, goal.id)
                }
                className="h-3.5 w-3.5 shrink-0 cursor-pointer"
              />
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ background: goal.domainColor }}
              />
              <div className="min-w-0 flex-1">
                <div
                  className={`truncate font-medium ${
                    goal.completed ? "text-slate-600 line-through" : "text-slate-200"
                  }`}
                >
                  {goal.name}
                </div>
                <div className="truncate text-xs text-slate-500">
                  {goal.domainName} · {goal.skillName}
                </div>
              </div>
              <span
                className={`shrink-0 text-xs ${
                  overdue ? "font-medium text-rose-400" : "text-slate-500"
                }`}
              >
                {goal.dueDate ?? "No due date"}
              </span>
              <span
                className="w-9 shrink-0 text-right font-mono text-xs tabular-nums"
                style={{ color: goal.completed ? goal.domainColor : "#64748b" }}
              >
                +{goal.xp}
              </span>
              <button
                type="button"
                onClick={() => onRemoveGoal(goal.domainId, goal.skillId, goal.id)}
                aria-label={`Remove ${goal.name}`}
                className="shrink-0 text-slate-600 hover:text-rose-400"
              >
                ×
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
