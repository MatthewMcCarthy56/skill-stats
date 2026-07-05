"use client";

import { useState } from "react";
import { Domain } from "@/types/domain";
import { DOMAIN_DESCRIPTIONS, getDomainScore } from "@/lib/domains";
import SkillRow from "@/components/SkillRow";

interface DomainPanelProps {
  domain: Domain;
  onClose: () => void;
  onValueChange: (value: number) => void;
  onToggleAutoCalc: () => void;
  onAddSkill: (name: string) => void;
  onRemoveSkill: (skillId: string) => void;
  onRenameSkill: (skillId: string, name: string) => void;
  onSkillBaseLevelChange: (skillId: string, baseLevel: number) => void;
  onSkillWeightChange: (skillId: string, weight: number) => void;
  onAddGoal: (skillId: string, name: string, dueDate: string | null, xp: number) => void;
  onRemoveGoal: (skillId: string, goalId: string) => void;
  onToggleGoalCompleted: (skillId: string, goalId: string) => void;
}

export default function DomainPanel({
  domain,
  onClose,
  onValueChange,
  onToggleAutoCalc,
  onAddSkill,
  onRemoveSkill,
  onRenameSkill,
  onSkillBaseLevelChange,
  onSkillWeightChange,
  onAddGoal,
  onRemoveGoal,
  onToggleGoalCompleted,
}: DomainPanelProps) {
  const [newSkillName, setNewSkillName] = useState("");
  const score = getDomainScore(domain);

  const handleAddSkill = () => {
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    onAddSkill(trimmed);
    setNewSkillName("");
  };

  return (
    <div>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span
            className="h-3 w-3 shrink-0 rounded-full"
            style={{ background: domain.color }}
          />
          <div>
            <h2 className="text-lg font-bold text-slate-100">{domain.name}</h2>
            {DOMAIN_DESCRIPTIONS[domain.id] && (
              <p className="text-xs text-slate-500">
                {DOMAIN_DESCRIPTIONS[domain.id]}
              </p>
            )}
            <span
              className="font-mono text-sm tabular-nums"
              style={{ color: domain.color }}
            >
              {score} / 100
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="shrink-0 rounded-md p-1 text-slate-500 hover:bg-slate-800 hover:text-slate-200"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="mb-4">
        <input
          type="range"
          min={0}
          max={100}
          value={score}
          disabled={domain.useAutoCalc}
          onChange={(e) => onValueChange(Number(e.target.value))}
          style={{ accentColor: domain.color }}
          className="w-full disabled:opacity-40"
        />
        <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
          <label className="flex cursor-pointer items-center gap-1.5 text-slate-400">
            <input
              type="checkbox"
              checked={domain.useAutoCalc}
              onChange={onToggleAutoCalc}
              className="h-3 w-3 cursor-pointer"
            />
            Auto-calc from skill XP
          </label>
          <span>{domain.useAutoCalc ? "auto" : "manual"}</span>
        </div>
      </div>

      <div className="space-y-2 border-t border-slate-800 pt-3">
        {domain.skills.length === 0 && (
          <p className="text-xs text-slate-600">No skills yet — add one below.</p>
        )}
        {domain.skills.map((s) => (
          <SkillRow
            key={s.id}
            skill={s}
            color={domain.color}
            onRemove={() => onRemoveSkill(s.id)}
            onRename={(name) => onRenameSkill(s.id, name)}
            onBaseLevelChange={(baseLevel) =>
              onSkillBaseLevelChange(s.id, baseLevel)
            }
            onWeightChange={(weight) => onSkillWeightChange(s.id, weight)}
            onAddGoal={(name, dueDate, xp) => onAddGoal(s.id, name, dueDate, xp)}
            onRemoveGoal={(goalId) => onRemoveGoal(s.id, goalId)}
            onToggleGoalCompleted={(goalId) =>
              onToggleGoalCompleted(s.id, goalId)
            }
          />
        ))}

        <div className="flex items-center gap-2 pt-1">
          <input
            value={newSkillName}
            onChange={(e) => setNewSkillName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddSkill()}
            placeholder="Add a skill..."
            className="flex-1 rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-sm text-slate-200 placeholder:text-slate-600 focus:border-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddSkill}
            className="rounded-md bg-slate-800 px-3 py-1 text-sm font-medium text-slate-200 hover:bg-slate-700"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
