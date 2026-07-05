import { Domain, FlatGoal, Goal, Skill } from "@/types/domain";

function skill(
  id: string,
  name: string,
  baseLevel: number,
  activity: string,
  weight = 3
): Skill {
  return {
    id,
    name,
    baseLevel,
    weight,
    goals: [
      { id: `${id}-default`, name: activity, dueDate: null, xp: 10, completed: false },
    ],
  };
}

// Seed data for a fresh character sheet. Domain colors double as radar
// chart accents and per-domain UI accents (Pokémon-type-chart inspired).
// Every skill starts from a base level with no goals — add goals with a
// due date and check them off to grow past the base.
export const DEFAULT_DOMAINS: Domain[] = [
  {
    id: "intellectual",
    name: "Intellectual",
    value: 50,
    useAutoCalc: true,
    color: "#38bdf8",
    skills: [
      skill("intellectual-problem-solving", "Problem Solving", 50, "Solve a puzzle or brain teaser"),
      skill("intellectual-Technical", "Technical", 50, "Learn a new tool or software feature"),
      skill("intellectual-analytical", "Analytical", 50, "Analyze an article or dataset"),
      skill("intellectual-memory", "Memory", 50, "Practice a memorization technique"),
      skill("intellectual-learning", "Learning", 50, "Read a book chapter"),
      skill("intellectual-explanation", "Explanation", 50, "Teach someone something you know"),
    ],
  },
  {
    id: "physical",
    name: "Physical",
    value: 50,
    useAutoCalc: true,
    color: "#f43f5e",
    skills: [
      skill("physical-strength", "Strength", 50, "Do a strength workout"),
      skill("physical-Endurance", "Endurance", 50, "Go for a run"),
      skill("physical-flexibility", "Flexibility", 50, "Stretch for 10 minutes"),
      skill("physical-coordination", "Coordination", 50, "Practice a coordination drill"),
      skill("physical-athletic-performance", "Athletic Performance", 50, "Play a sport"),
    ],
  },
  {
    id: "creative",
    name: "Creative",
    value: 50,
    useAutoCalc: true,
    color: "#d946ef",
    skills: [
      skill("creative-ideation", "Ideation", 50, "Brainstorm 10 new ideas"),
      skill("creative-expression", "Expression", 50, "Write in a journal"),
      skill("creative-crafting", "Crafting", 50, "Make something with your hands"),
      skill("creative-aesthetics", "Aesthetics", 50, "Redesign or organize a space"),
      skill("creative-innovation", "Innovation", 50, "Prototype a new idea"),
    ],
  },
  {
    id: "social",
    name: "Social",
    value: 50,
    useAutoCalc: true,
    color: "#facc15",
    skills: [
      skill("social-communication", "Communication", 50, "Have a meaningful conversation"),
      skill("social-listening", "Listening", 50, "Practice active listening"),
      skill("social-charisma", "Charisma", 50, "Introduce yourself to someone new"),
      skill("social-relationships", "Relationships", 50, "Reach out to a friend or family member"),
      skill("social-persuasion", "Persuasion", 50, "Make a case for an idea"),
    ],
  },
  {
    id: "practical",
    name: "Practical",
    value: 50,
    useAutoCalc: true,
    color: "#34d399",
    skills: [
      skill("practical-tools", "Tools", 50, "Fix something with a tool"),
      skill("practical-mechanical", "Mechanical", 50, "Repair or maintain something mechanical"),
      skill("practical-cooking", "Cooking", 50, "Cook a meal from scratch"),
      skill("practical-home", "Home", 50, "Complete a household chore"),
      skill("practical-finance", "Finance", 50, "Review your budget"),
      skill("practical-survival", "Survival", 50, "Practice a survival skill"),
    ],
  },
  {
    id: "philosophical",
    name: "Inner",
    value: 50,
    useAutoCalc: true,
    color: "#818cf8",
    skills: [
      skill("philosophical-self-awareness", "Self-Awareness", 50, "Reflect on your day"),
      skill("philosophical-mindfulness", "Mindfulness", 50, "Meditate for 10 minutes"),
      skill("philosophical-ethics", "Ethics", 50, "Consider a moral dilemma"),
      skill("philosophical-logic", "Logic", 50, "Solve a logic problem"),
      skill("philosophical-politics", "Politics", 50, "Read about a civic issue"),
      skill("philosophical-public-service", "Public Service", 50, "Volunteer for a cause"),
      skill("philosophical-religion", "Religion", 50, "Reflect on your beliefs"),
      skill("philosophical-Purpose", "Purpose", 50, "Reflect on your goals"),
    ],
  },
];

// Short blurbs shown in the domain popup, keyed by domain id.
export const DOMAIN_DESCRIPTIONS: Record<string, string> = {
  intellectual: "Thinking, learning, problem-solving",
  physical: "Strength, endurance, coordination",
  creative: "Creating and expressing",
  social: "Interaction, charisma, relationships",
  practical: "Real-world competence, building, doing",
  philosophical: "Meaning, values, discipline, purpose",
};

export function clamp(value: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, value));
}

export const MAX_SKILL_WEIGHT = 5;

export function clampWeight(weight: number): number {
  return Math.round(clamp(weight, 1, MAX_SKILL_WEIGHT));
}

// Data saved before weighting existed has no `weight` field — treat that,
// and any other bad value, as the neutral weight rather than failing.
export function getSkillWeight(skill: Skill): number {
  return typeof skill.weight === "number" && skill.weight > 0
    ? clampWeight(skill.weight)
    : 1;
}

// Guards the localStorage boundary: persisted data may be from an older
// version of the Skill/Domain shape and must not be trusted as-is.
export function isValidDomains(value: unknown): value is Domain[] {
  return (
    Array.isArray(value) &&
    value.every(
      (d) =>
        d &&
        typeof d.id === "string" &&
        typeof d.name === "string" &&
        typeof d.value === "number" &&
        typeof d.useAutoCalc === "boolean" &&
        typeof d.color === "string" &&
        Array.isArray(d.skills) &&
        d.skills.every(
          (s: unknown) =>
            s !== null &&
            typeof s === "object" &&
            typeof (s as Skill).id === "string" &&
            typeof (s as Skill).name === "string" &&
            typeof (s as Skill).baseLevel === "number" &&
            ((s as Skill).weight === undefined ||
              typeof (s as Skill).weight === "number") &&
            Array.isArray((s as Skill).goals) &&
            (s as Skill).goals.every(
              (g: unknown) =>
                g !== null &&
                typeof g === "object" &&
                typeof (g as Goal).id === "string" &&
                typeof (g as Goal).name === "string" &&
                ((g as Goal).dueDate === null ||
                  typeof (g as Goal).dueDate === "string") &&
                typeof (g as Goal).xp === "number" &&
                typeof (g as Goal).completed === "boolean"
            )
        )
    )
  );
}

export function getSkillXp(skill: Skill): number {
  const earned = skill.goals
    .filter((g) => g.completed)
    .reduce((sum, g) => sum + g.xp, 0);
  return clamp(skill.baseLevel + earned);
}

export function getDomainScore(domain: Domain): number {
  if (!domain.useAutoCalc) return clamp(domain.value);
  if (domain.skills.length === 0) return 0;
  const totalWeight = domain.skills.reduce((sum, s) => sum + getSkillWeight(s), 0);
  const weightedSum = domain.skills.reduce(
    (sum, s) => sum + getSkillXp(s) * getSkillWeight(s),
    0
  );
  return Math.round(clamp(weightedSum / totalWeight));
}

// The domain score with no completed-goal XP counted — the "floor" that
// the green increase area on the radar chart is drawn above.
export function getDomainBaseScore(domain: Domain): number {
  if (!domain.useAutoCalc) return clamp(domain.value);
  if (domain.skills.length === 0) return 0;
  const totalWeight = domain.skills.reduce((sum, s) => sum + getSkillWeight(s), 0);
  const weightedSum = domain.skills.reduce(
    (sum, s) => sum + clamp(s.baseLevel) * getSkillWeight(s),
    0
  );
  return Math.round(clamp(weightedSum / totalWeight));
}

export function getAllGoals(domains: Domain[]): FlatGoal[] {
  return domains.flatMap((d) =>
    d.skills.flatMap((s) =>
      s.goals.map((g) => ({
        ...g,
        domainId: d.id,
        domainName: d.name,
        domainColor: d.color,
        skillId: s.id,
        skillName: s.name,
      }))
    )
  );
}

export function sortGoalsByDueDate<
  T extends { completed: boolean; dueDate: string | null }
>(goals: T[]): T[] {
  return [...goals].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (!a.dueDate || !b.dueDate) return a.dueDate ? -1 : b.dueDate ? 1 : 0;
    return a.dueDate.localeCompare(b.dueDate);
  });
}

export function cloneDefaultDomains(): Domain[] {
  return DEFAULT_DOMAINS.map((d) => ({
    ...d,
    skills: d.skills.map((s) => ({ ...s, goals: s.goals.map((g) => ({ ...g })) })),
  }));
}
