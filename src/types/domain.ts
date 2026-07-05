export interface Goal {
  id: string;
  name: string;
  dueDate: string | null;
  xp: number;
  completed: boolean;
}

export interface Skill {
  id: string;
  name: string;
  baseLevel: number;
  weight: number;
  goals: Goal[];
}

export interface Domain {
  id: string;
  name: string;
  value: number;
  useAutoCalc: boolean;
  color: string;
  skills: Skill[];
}

export interface FlatGoal extends Goal {
  domainId: string;
  domainName: string;
  domainColor: string;
  skillId: string;
  skillName: string;
}
