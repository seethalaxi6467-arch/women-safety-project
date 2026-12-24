export type StudioMode = "explain" | "quiz" | "steps" | "summarize";

export type DayKey = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";

export type TaskPriority = "High" | "Standard" | "Light";

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  day: DayKey;
  timeSlot: string;
  durationMin: number;
  priority: TaskPriority;
  completed: boolean;
}

export interface SmartNote {
  id: string;
  title: string;
  subject: string;
  content: string;
  createdAt: string;
}

export interface AcademicGoal {
  id: string;
  title: string;
  target: string;
  progress: number;
  completed: boolean;
}

export interface MoodEntry {
  id: string;
  mood: "Calm" | "Focused" | "Energized" | "Tired" | "Overwhelmed";
  note: string;
  dateLabel: string;
}

export interface FocusSessionRecord {
  id: string;
  label: string;
  minutes: number;
  completedAt: string;
  day: DayKey;
}

export interface AIMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  mode?: StudioMode;
  subject?: string;
}

export interface SkillModule {
  id: string;
  title: string;
  hours: number;
}

export interface SkillTrack {
  id: string;
  name: string;
  category: string;
  level: string;
  summary: string;
  modules: SkillModule[];
}

export type DrawerView = "notes" | "goals" | "achievements" | null;
