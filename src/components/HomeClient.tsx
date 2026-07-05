"use client";

import { useState } from "react";
import RadarChartComponent from "@/components/RadarChartComponent";
import DomainPanel from "@/components/DomainPanel";
import Modal from "@/components/Modal";
import GoalsList from "@/components/GoalsList";
import AccountMenu from "@/components/AccountMenu";
import { useSkillDomains } from "@/hooks/useSkillDomains";
import { getDomainScore } from "@/lib/domains";
import { Domain } from "@/types/domain";

export default function HomeClient({
  username,
  initialDomains,
}: {
  username: string;
  initialDomains: Domain[];
}) {
  const {
    domains,
    setDomainValue,
    toggleAutoCalc,
    addSkill,
    removeSkill,
    renameSkill,
    setSkillBaseLevel,
    setSkillWeight,
    addGoal,
    removeGoal,
    toggleGoalCompleted,
    resetAll,
  } = useSkillDomains(initialDomains);

  const [selectedDomainId, setSelectedDomainId] = useState<string | null>(null);

  const scores = domains.map(getDomainScore);
  const totalPower = scores.reduce((sum, s) => sum + s, 0);
  const overallLevel = domains.length
    ? Math.round(totalPower / domains.length)
    : 0;

  const selectedDomain = domains.find((d) => d.id === selectedDomainId) ?? null;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 lg:flex lg:h-screen lg:flex-col">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 sm:px-6 lg:overflow-hidden lg:px-8">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4 lg:shrink-0">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Skill Stats
            </h1>
            <p className="text-sm text-slate-400">
              Reflect and Improve: Track your skills, set goals, and see your progress over time.
            </p>
          </div>

          <div className="flex items-stretch gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-2 text-right">
              <div className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                Overall Level
              </div>
              <div className="text-xl font-bold text-cyan-400 tabular-nums">
                {overallLevel}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-2 text-right">
              <div className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                Total Power
              </div>
              <div className="text-xl font-bold text-slate-200 tabular-nums">
                {totalPower}
              </div>
            </div>
            <AccountMenu username={username} domains={domains} onResetData={resetAll} />
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-5">
          <section className="lg:col-span-3 lg:min-h-0 lg:overflow-y-auto">
            <div className="select-none rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
              <RadarChartComponent
                domains={domains}
                onSelectDomain={setSelectedDomainId}
              />
              <p className="mt-2 text-center text-xs text-slate-500">
                Click a domain label to view its skills &amp; goals
              </p>
            </div>
          </section>

          <section className="lg:col-span-2 lg:min-h-0">
            <GoalsList
              domains={domains}
              onToggleGoalCompleted={toggleGoalCompleted}
              onRemoveGoal={removeGoal}
            />
          </section>
        </div>
      </div>

      <Modal open={selectedDomain !== null} onClose={() => setSelectedDomainId(null)}>
        {selectedDomain && (
          <DomainPanel
            domain={selectedDomain}
            onClose={() => setSelectedDomainId(null)}
            onValueChange={(v) => setDomainValue(selectedDomain.id, v)}
            onToggleAutoCalc={() => toggleAutoCalc(selectedDomain.id)}
            onAddSkill={(name) => addSkill(selectedDomain.id, name)}
            onRemoveSkill={(skillId) => removeSkill(selectedDomain.id, skillId)}
            onRenameSkill={(skillId, name) =>
              renameSkill(selectedDomain.id, skillId, name)
            }
            onSkillBaseLevelChange={(skillId, baseLevel) =>
              setSkillBaseLevel(selectedDomain.id, skillId, baseLevel)
            }
            onSkillWeightChange={(skillId, weight) =>
              setSkillWeight(selectedDomain.id, skillId, weight)
            }
            onAddGoal={(skillId, name, dueDate, xp) =>
              addGoal(selectedDomain.id, skillId, name, dueDate, xp)
            }
            onRemoveGoal={(skillId, goalId) =>
              removeGoal(selectedDomain.id, skillId, goalId)
            }
            onToggleGoalCompleted={(skillId, goalId) =>
              toggleGoalCompleted(selectedDomain.id, skillId, goalId)
            }
          />
        )}
      </Modal>
    </main>
  );
}
