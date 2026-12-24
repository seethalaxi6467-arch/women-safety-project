import type {
  AcademicGoal,
  DayKey,
  FocusSessionRecord,
  SkillTrack,
  SmartNote,
  StudyTask,
} from "../types";

export const ASSETS = {
  heroBrain: "/src/assets/images/hero_neural_brain_1798123514505.jpg",
  aboutCore: "/src/assets/images/about_sanctuary_core_1798123512809.jpg",
  workflow: "/src/assets/images/workflow_constellation_1798123513259.jpg",
  focusSphere: "/src/assets/images/focus_acoustic_sphere_1798123511634.jpg",
  wellnessSculpture: "/src/assets/images/wellness_balance_sculpture_1798123514128.jpg",
};

export const DAYS: DayKey[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const SUBJECT_OPTIONS = [
  "Computer Science",
  "Mathematics",
  "Physics",
  "Biology",
  "Economics",
  "Literature",
  "Design & Research",
];

export interface FeatureItem {
  id: string;
  index: string;
  title: string;
  category: string;
  description: string;
  actionLabel: string;
  target:
    | { type: "scroll"; id: string }
    | { type: "drawer"; drawer: "notes" | "goals" | "achievements" };
  span: "wide" | "normal";
}

export const FEATURES_LIST: FeatureItem[] = [
  {
    id: "dashboard",
    index: "01",
    title: "Smart Dashboard",
    category: "Command View",
    description:
      "A single calm workspace uniting today's classes, study blocks, completed focus hours, and upcoming milestones without clutter.",
    actionLabel: "View Analytics",
    target: { type: "scroll", id: "analytics" },
    span: "wide",
  },
  {
    id: "assistant",
    index: "02",
    title: "AI Learning Assistant",
    category: "Guided Reasoning",
    description:
      "Ask complex academic questions and switch between clear explanations, step-by-step walkthroughs, summaries, and practice quizzes.",
    actionLabel: "Open AI Studio",
    target: { type: "scroll", id: "studio" },
    span: "normal",
  },
  {
    id: "planner",
    index: "03",
    title: "Smart Study Planner",
    category: "Scheduling",
    description:
      "Map coursework across a balanced weekly calendar with priority labels, time estimates, and instant completion tracking.",
    actionLabel: "Open Planner",
    target: { type: "scroll", id: "planner" },
    span: "normal",
  },
  {
    id: "focus",
    index: "04",
    title: "Focus Zone",
    category: "Deep Work",
    description:
      "Distraction-free Pomodoro and deep-work sessions paired with optional gentle brown-noise acoustics and quiet completion chimes.",
    actionLabel: "Enter Focus Zone",
    target: { type: "scroll", id: "focus" },
    span: "normal",
  },
  {
    id: "analytics",
    index: "05",
    title: "Progress Analytics",
    category: "Insight",
    description:
      "See where your study hours actually go across subjects, weekly cadence, focus sessions, and completed learning milestones.",
    actionLabel: "Inspect Charts",
    target: { type: "scroll", id: "analytics" },
    span: "wide",
  },
  {
    id: "skills",
    index: "06",
    title: "Skill Development",
    category: "Career Craft",
    description:
      "Structured programming roadmaps spanning Python, Algorithms, Web Engineering, SQL, Machine Learning, and System Design.",
    actionLabel: "Explore Roadmaps",
    target: { type: "scroll", id: "skills" },
    span: "normal",
  },
  {
    id: "goals",
    index: "07",
    title: "Goal Tracker",
    category: "Milestones",
    description:
      "Define semester objectives, track measurable completion increments, and keep long-horizon coursework moving steadily forward.",
    actionLabel: "Manage Goals",
    target: { type: "drawer", drawer: "goals" },
    span: "normal",
  },
  {
    id: "notes",
    index: "08",
    title: "Smart Notes",
    category: "Knowledge Vault",
    description:
      "Capture personal study insights or save structured explanations directly from the AI Learning Studio into a searchable archive.",
    actionLabel: "Open Smart Notes",
    target: { type: "drawer", drawer: "notes" },
    span: "normal",
  },
  {
    id: "wellness",
    index: "09",
    title: "Student Wellness",
    category: "Balance",
    description:
      "Daily mood check-ins, reflective journaling, and guided 4-4-4-4 box breathing designed to protect clarity during exam weeks.",
    actionLabel: "Open Wellness",
    target: { type: "scroll", id: "wellness" },
    span: "normal",
  },
  {
    id: "achievements",
    index: "10",
    title: "Achievement Center",
    category: "Consistency",
    description:
      "Earn quiet recognition milestones automatically as you complete study tasks, log focus blocks, check in on wellbeing, and master modules.",
    actionLabel: "View Milestones",
    target: { type: "drawer", drawer: "achievements" },
    span: "wide",
  },
];

export const WORKFLOW_STEPS = [
  {
    number: "01",
    title: "Structure Your Week",
    description:
      "Lay out assignments, exam prep, and reading blocks inside the Smart Study Planner so every afternoon has clear intent.",
  },
  {
    number: "02",
    title: "Clarify with AI",
    description:
      "Bring difficult theorems, code snippets, or essay outlines into the Learning Studio for structured reasoning and active recall.",
  },
  {
    number: "03",
    title: "Protect Deep Focus",
    description:
      "Step into the Focus Zone to work in measured intervals with calm acoustics while every completed minute logs automatically.",
  },
  {
    number: "04",
    title: "Reflect & Advance",
    description:
      "Review progress analytics, advance your programming roadmap, and run daily mood check-ins to sustain steady momentum.",
  },
];

export const SUGGESTED_PROMPTS = [
  {
    label: "Big-O vs. Omega notation",
    subject: "Computer Science",
    mode: "explain" as const,
    prompt: "Explain the difference between Big-O, Big-Theta, and Big-Omega notation with a simple sorting example.",
  },
  {
    label: "Quiz on cellular respiration",
    subject: "Biology",
    mode: "quiz" as const,
    prompt: "Test me on glycolysis, the Krebs cycle, and oxidative phosphorylation.",
  },
  {
    label: "Integration by parts walkthrough",
    subject: "Mathematics",
    mode: "steps" as const,
    prompt: "Walk me step by step through solving the integral of x * e^x dx using integration by parts.",
  },
  {
    label: "Keynesian multiplier summary",
    subject: "Economics",
    mode: "summarize" as const,
    prompt: "Summarize the Keynesian spending multiplier, marginal propensity to consume, and its real-world limitations.",
  },
];

export const SKILL_TRACKS: SkillTrack[] = [
  {
    id: "python",
    name: "Python Foundations",
    category: "Core Language",
    level: "Beginner to Intermediate",
    summary: "Write clean, idiomatic Python for scripting, data pipelines, and academic computation.",
    modules: [
      { id: "py-1", title: "Variables, Control Flow & Functions", hours: 4 },
      { id: "py-2", title: "Lists, Dictionaries & Comprehensions", hours: 5 },
      { id: "py-3", title: "Object-Oriented Design & Modules", hours: 6 },
      { id: "py-4", title: "File I/O, Testing & Virtual Envs", hours: 4 },
    ],
  },
  {
    id: "dsa",
    name: "Algorithms & Data Structures",
    category: "Computer Science",
    level: "Intermediate",
    summary: "Master problem-solving patterns, asymptotic analysis, and technical interview fluency.",
    modules: [
      { id: "dsa-1", title: "Arrays, Hash Maps & Two Pointers", hours: 6 },
      { id: "dsa-2", title: "Stacks, Queues & Linked Lists", hours: 5 },
      { id: "dsa-3", title: "Trees, Graphs & BFS / DFS", hours: 8 },
      { id: "dsa-4", title: "Dynamic Programming Essentials", hours: 9 },
    ],
  },
  {
    id: "web",
    name: "Modern Web Engineering",
    category: "Full-Stack",
    level: "Intermediate",
    summary: "Build accessible, responsive interfaces and reliable REST APIs with TypeScript and React.",
    modules: [
      { id: "web-1", title: "Semantic HTML & Responsive CSS Grid", hours: 5 },
      { id: "web-2", title: "TypeScript & React Component Patterns", hours: 7 },
      { id: "web-3", title: "State Architecture & Async Data Fetching", hours: 6 },
      { id: "web-4", title: "Node APIs, Validation & Deployment", hours: 6 },
    ],
  },
  {
    id: "ml",
    name: "Applied Machine Learning",
    category: "Data Science",
    level: "Intermediate to Advanced",
    summary: "Move from linear algebra intuition to training, evaluating, and interpreting real models.",
    modules: [
      { id: "ml-1", title: "Linear Algebra & Probability Refresher", hours: 7 },
      { id: "ml-2", title: "Regression, Classification & Metrics", hours: 6 },
      { id: "ml-3", title: "Decision Trees & Ensemble Methods", hours: 6 },
      { id: "ml-4", title: "Neural Networks & Overfitting Control", hours: 8 },
    ],
  },
  {
    id: "sql",
    name: "SQL & Relational Design",
    category: "Data Systems",
    level: "Beginner to Intermediate",
    summary: "Model normalized schemas, write complex analytical joins, and optimize query indexes.",
    modules: [
      { id: "sql-1", title: "Schema Normalization & Constraints", hours: 4 },
      { id: "sql-2", title: "Joins, Subqueries & Aggregations", hours: 5 },
      { id: "sql-3", title: "Window Functions & CTEs", hours: 5 },
      { id: "sql-4", title: "Indexing & Query Execution Plans", hours: 4 },
    ],
  },
  {
    id: "system",
    name: "System Design Fundamentals",
    category: "Architecture",
    level: "Advanced",
    summary: "Reason clearly about scalability, caching, queues, and fault tolerance in distributed apps.",
    modules: [
      { id: "sys-1", title: "Latency, Throughput & Load Balancing", hours: 5 },
      { id: "sys-2", title: "Caching Strategies & CDNs", hours: 4 },
      { id: "sys-3", title: "Replication, Sharding & Consistency", hours: 7 },
      { id: "sys-4", title: "Event Queues & Observability", hours: 5 },
    ],
  },
];

export const INITIAL_TASKS: StudyTask[] = [
  {
    id: "t-1",
    title: "Graph traversal problem set (BFS & DFS)",
    subject: "Computer Science",
    day: "Mon",
    timeSlot: "09:00",
    durationMin: 60,
    priority: "High",
    completed: true,
  },
  {
    id: "t-2",
    title: "Linear algebra eigenvalues lecture notes",
    subject: "Mathematics",
    day: "Tue",
    timeSlot: "14:00",
    durationMin: 45,
    priority: "Standard",
    completed: true,
  },
  {
    id: "t-3",
    title: "Macroeconomics policy essay outline",
    subject: "Economics",
    day: "Wed",
    timeSlot: "10:30",
    durationMin: 50,
    priority: "High",
    completed: false,
  },
  {
    id: "t-4",
    title: "Cellular respiration flashcards review",
    subject: "Biology",
    day: "Thu",
    timeSlot: "16:00",
    durationMin: 35,
    priority: "Light",
    completed: false,
  },
  {
    id: "t-5",
    title: "Thermodynamics lab error analysis",
    subject: "Physics",
    day: "Fri",
    timeSlot: "11:00",
    durationMin: 60,
    priority: "High",
    completed: false,
  },
  {
    id: "t-6",
    title: "Weekly synthesis & literature summary",
    subject: "Literature",
    day: "Sat",
    timeSlot: "10:00",
    durationMin: 45,
    priority: "Standard",
    completed: false,
  },
];

export const INITIAL_GOALS: AcademicGoal[] = [
  {
    id: "g-1",
    title: "Complete Algorithms core module set",
    target: "End of month",
    progress: 65,
    completed: false,
  },
  {
    id: "g-2",
    title: "Maintain 8 focused deep-work sessions weekly",
    target: "Ongoing rhythm",
    progress: 75,
    completed: false,
  },
  {
    id: "g-3",
    title: "Finish midterm calculus review packet",
    target: "Next Thursday",
    progress: 100,
    completed: true,
  },
];

export const INITIAL_NOTES: SmartNote[] = [
  {
    id: "n-1",
    title: "Time Complexity Quick Reference",
    subject: "Computer Science",
    content:
      "Binary search scales at O(log n), merge sort guarantees O(n log n) in worst case, and hash table lookups average O(1) with a good load factor.",
    createdAt: "Starter note",
  },
  {
    id: "n-2",
    title: "Box Breathing Cadence",
    subject: "Wellbeing",
    content:
      "Inhale 4 seconds, hold 4 seconds, exhale 4 seconds, hold 4 seconds. Two minutes before an exam lowers physical tension noticeably.",
    createdAt: "Starter note",
  },
];

export const INITIAL_FOCUS_SESSIONS: FocusSessionRecord[] = [
  { id: "fs-1", label: "Deep Work Block", minutes: 50, completedAt: "Mon", day: "Mon" },
  { id: "fs-2", label: "Problem Set Sprint", minutes: 25, completedAt: "Tue", day: "Tue" },
  { id: "fs-3", label: "Essay Drafting", minutes: 50, completedAt: "Wed", day: "Wed" },
  { id: "fs-4", label: "Active Recall Review", minutes: 25, completedAt: "Thu", day: "Thu" },
];

export const INITIAL_COMPLETED_MODULES = ["py-1", "py-2", "dsa-1", "sql-1"];

export interface ExampleTestimonial {
  id: string;
  quote: string;
  name: string;
  program: string;
  institution: string;
  outcome: string;
}

export const EXAMPLE_TESTIMONIALS: ExampleTestimonial[] = [
  {
    id: "ex-1",
    quote:
      "Before putting my week into MINDMATE, exam revision meant bouncing between four apps and losing track of lab deadlines. Keeping the planner, AI tutor, and timer in one quiet space gave me my evenings back.",
    name: "Aarav Nair",
    program: "B.S. Computer Science (Illustrative Example)",
    institution: "Year 3 · Software Track",
    outcome: "Cut late-night cramming from 4 nights a week to zero during midterms",
  },
  {
    id: "ex-2",
    quote:
      "The step-by-step reasoning mode helped me actually understand differential equations instead of memorizing answers. Saving those summaries straight into Smart Notes made final review straightforward.",
    name: "Maya Lindholm",
    program: "B.Sc. Applied Mathematics (Illustrative Example)",
    institution: "Year 2 · Honours Cohort",
    outcome: "Built 14 reusable chapter review sheets in a single semester",
  },
  {
    id: "ex-3",
    quote:
      "Pairing deep-work blocks with the daily mood check-in made me notice when fatigue crept in before burnout hit. The pacing feels calm and respectful rather than loud or gamified.",
    name: "Daniel Okafor",
    program: "M.Sc. Quantitative Economics (Illustrative Example)",
    institution: "Graduate Fellow",
    outcome: "Sustained 10 hours of calm weekly deep focus across 8 consecutive weeks",
  },
];
