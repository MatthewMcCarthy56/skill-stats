"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Domain, Skill } from "@/types/domain";
import { clamp, clampWeight, cloneDefaultDomains } from "@/lib/domains";
import { createClient } from "@/lib/supabase/client";

export function useSkillDomains(initialDomains: Domain[]) {
  // Server already loaded the user's row (or defaults for a fresh
  // account), so the first client render has real data — no post-mount
  // fetch or hydration-mismatch dance needed.
  const [domains, setDomains] = useState<Domain[]>(initialDomains);
  const initialDomainsRef = useRef(initialDomains);

  useEffect(() => {
    // Compare by reference rather than a "first render" flag: React Strict
    // Mode double-invokes effects on mount, which would flip a mutable
    // first-render flag before any real change happened and cause a
    // phantom write of the untouched initial data. Identity comparison
    // against the original prop is safe no matter how many times this
    // particular effect run fires.
    if (domains === initialDomainsRef.current) return;

    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      supabase.from("skill_data").upsert({ user_id: user.id, domains }).then();
    });
  }, [domains]);

  const setDomainValue = useCallback((domainId: string, value: number) => {
    setDomains((prev) =>
      prev.map((d) => (d.id === domainId ? { ...d, value: clamp(value) } : d))
    );
  }, []);

  const toggleAutoCalc = useCallback((domainId: string) => {
    setDomains((prev) =>
      prev.map((d) =>
        d.id === domainId ? { ...d, useAutoCalc: !d.useAutoCalc } : d
      )
    );
  }, []);

  const mapSkill = useCallback(
    (domainId: string, skillId: string, updater: (s: Skill) => Skill) => {
      setDomains((prev) =>
        prev.map((d) =>
          d.id === domainId
            ? {
                ...d,
                skills: d.skills.map((s) =>
                  s.id === skillId ? updater(s) : s
                ),
              }
            : d
        )
      );
    },
    []
  );

  const addSkill = useCallback((domainId: string, name: string) => {
    setDomains((prev) =>
      prev.map((d) =>
        d.id === domainId
          ? {
              ...d,
              skills: [
                ...d.skills,
                { id: crypto.randomUUID(), name, baseLevel: 50, weight: 3, goals: [] },
              ],
            }
          : d
      )
    );
  }, []);

  const removeSkill = useCallback((domainId: string, skillId: string) => {
    setDomains((prev) =>
      prev.map((d) =>
        d.id === domainId
          ? { ...d, skills: d.skills.filter((s) => s.id !== skillId) }
          : d
      )
    );
  }, []);

  const renameSkill = useCallback(
    (domainId: string, skillId: string, name: string) => {
      mapSkill(domainId, skillId, (s) => ({ ...s, name }));
    },
    [mapSkill]
  );

  const setSkillBaseLevel = useCallback(
    (domainId: string, skillId: string, baseLevel: number) => {
      mapSkill(domainId, skillId, (s) => ({ ...s, baseLevel: clamp(baseLevel) }));
    },
    [mapSkill]
  );

  const setSkillWeight = useCallback(
    (domainId: string, skillId: string, weight: number) => {
      mapSkill(domainId, skillId, (s) => ({ ...s, weight: clampWeight(weight) }));
    },
    [mapSkill]
  );

  const addGoal = useCallback(
    (domainId: string, skillId: string, name: string, dueDate: string | null, xp: number) => {
      mapSkill(domainId, skillId, (s) => ({
        ...s,
        goals: [
          ...s.goals,
          { id: crypto.randomUUID(), name, dueDate, xp, completed: false },
        ],
      }));
    },
    [mapSkill]
  );

  const removeGoal = useCallback(
    (domainId: string, skillId: string, goalId: string) => {
      mapSkill(domainId, skillId, (s) => ({
        ...s,
        goals: s.goals.filter((g) => g.id !== goalId),
      }));
    },
    [mapSkill]
  );

  const toggleGoalCompleted = useCallback(
    (domainId: string, skillId: string, goalId: string) => {
      mapSkill(domainId, skillId, (s) => ({
        ...s,
        goals: s.goals.map((g) =>
          g.id === goalId ? { ...g, completed: !g.completed } : g
        ),
      }));
    },
    [mapSkill]
  );

  const resetAll = useCallback(() => {
    setDomains(cloneDefaultDomains());
  }, []);

  return {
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
  };
}
