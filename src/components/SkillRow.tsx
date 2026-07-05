"use client";

import { useRef, useState } from "react";
import { Skill } from "@/types/domain";
import {
  MAX_SKILL_WEIGHT,
  getSkillWeight,
  getSkillXp,
  sortGoalsByDueDate,
} from "@/lib/domains";

interface SkillRowProps {
  skill: Skill;
  color: string;
  onRemove: () => void;
  onRename: (name: string) => void;
  onBaseLevelChange: (baseLevel: number) => void;
  onWeightChange: (weight: number) => void;
  onAddGoal: (name: string, dueDate: string | null, xp: number) => void;
  onRemoveGoal: (goalId: string) => void;
  onToggleGoalCompleted: (goalId: string) => void;
}

export default function SkillRow({
  skill,
  color,
  onRemove,
  onRename,
  onBaseLevelChange,
  onWeightChange,
  onAddGoal,
  onRemoveGoal,
  onToggleGoalCompleted,
}: SkillRowProps) {
  const [expanded, setExpanded] = useState(false);
  const [goalName, setGoalName] = useState("");
  const [goalDueDate, setGoalDueDate] = useState("");
  const [goalXp, setGoalXp] = useState(10);
  const dueDateInputRef = useRef<HTMLInputElement>(null);
  const currentXp = getSkillXp(skill);
  const today = new Date().toISOString().slice(0, 10);

  const openDueDatePicker = () => {
    const input = dueDateInputRef.current;
    if (!input) return;
    if (typeof input.showPicker === "function") {
      input.showPicker();
    } else {
      input.focus();
    }
  };

  const handleAddGoal = () => {
    const trimmed = goalName.trim();
    if (!trimmed) return;
    onAddGoal(trimmed, goalDueDate || null, goalXp);
    setGoalName("");
    setGoalDueDate("");
    setGoalXp(10);
  };

  const sortedGoals = sortGoalsByDueDate(skill.goals);

  return (
    <div className="rounded-md border border-slate-800/80 bg-slate-950/40">
      <div className="flex items-center gap-2 px-2 py-1.5">
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          aria-label={expanded ? "Collapse skill" : "Expand skill"}
          className="shrink-0 text-slate-500 hover:text-slate-300"
        >
          <svg
            className={`h-3.5 w-3.5 transition-transform duration-200 ${
              expanded ? "rotate-90" : ""
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
        <input
          value={skill.name}
          onChange={(e) => onRename(e.target.value)}
          className="w-20 flex-1 truncate rounded-md border border-transparent bg-transparent px-1.5 py-1 text-sm text-slate-200 hover:border-slate-700 focus:border-slate-600 focus:bg-slate-950 focus:outline-none"
        />
        <span
          className="w-8 shrink-0 text-right font-mono text-xs tabular-nums"
          style={{ color }}
        >
          {currentXp}
        </span>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${skill.name}`}
          className="shrink-0 text-slate-600 hover:text-rose-400"
        >
          ×
        </button>
      </div>

      {expanded && (
        <div className="space-y-3 border-t border-slate-800/80 px-3 py-2.5">
          <div>
            <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500">
              <span>Base level</span>
              <span className="font-mono tabular-nums text-slate-400">
                {skill.baseLevel}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={skill.baseLevel}
              onChange={(e) => onBaseLevelChange(Number(e.target.value))}
              style={{ accentColor: color }}
              className="w-full"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500">
              <span>Weight</span>
              <span className="font-mono tabular-nums text-slate-400">
                {getSkillWeight(skill)}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={MAX_SKILL_WEIGHT}
              value={getSkillWeight(skill)}
              onChange={(e) => onWeightChange(Number(e.target.value))}
              style={{ accentColor: color }}
              className="w-full"
            />
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] text-slate-500">Activites/Goals: Activities you do/will do to improve this skill</div>
            {sortedGoals.length === 0 && (
              <p className="text-xs text-slate-600">No goals yet.</p>
            )}
            {sortedGoals.map((goal) => {
              const overdue = !goal.completed && !!goal.dueDate && goal.dueDate < today;
              return (
                <div
                  key={goal.id}
                  className="flex items-center gap-2 text-xs"
                >
                  <input
                    type="checkbox"
                    checked={goal.completed}
                    onChange={() => onToggleGoalCompleted(goal.id)}
                    className="h-3 w-3 shrink-0 cursor-pointer"
                  />
                  <span
                    className={`flex-1 truncate ${
                      goal.completed
                        ? "text-slate-600 line-through"
                        : "text-slate-300"
                    }`}
                  >
                    {goal.name}
                  </span>
                  <span
                    className={`shrink-0 ${
                      overdue ? "text-rose-400" : "text-slate-600"
                    }`}
                  >
                    {goal.dueDate ?? "No due date"}
                  </span>
                  <span
                    className="w-8 shrink-0 text-right font-mono tabular-nums"
                    style={{ color: goal.completed ? color : undefined }}
                  >
                    +{goal.xp}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveGoal(goal.id)}
                    aria-label={`Remove ${goal.name}`}
                    className="shrink-0 text-slate-600 hover:text-rose-400"
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <input
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddGoal()}
              placeholder="New goal..."
              className="min-w-0 flex-1 rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200 placeholder:text-slate-600 focus:border-slate-500 focus:outline-none"
            />
            <div className="relative inline-flex w-[6.5rem] shrink-0">
              <input
                ref={dueDateInputRef}
                type="date"
                value={goalDueDate}
                onChange={(e) => setGoalDueDate(e.target.value)}
                tabIndex={-1}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
              />
              <button
                type="button"
                onClick={openDueDatePicker}
                className={`w-full truncate rounded-md border border-slate-700 bg-slate-950 px-1.5 py-1 text-left text-xs focus:border-slate-500 focus:outline-none ${
                  goalDueDate ? "text-slate-200" : "text-slate-600"
                }`}
              >
                {goalDueDate || "Optional Date"}
              </button>
            </div>
            <input
              type="number"
              min={1}
              max={100}
              value={goalXp}
              onChange={(e) => setGoalXp(Number(e.target.value))}
              className="w-14 rounded-md border border-slate-700 bg-slate-950 px-1.5 py-1 text-xs text-slate-200 focus:border-slate-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddGoal}
              className="rounded-md bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
            >
              Add
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
