/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Mail } from "lucide-react";
import type {
  AIMessage,
  AcademicGoal,
  DayKey,
  DrawerView,
  FocusSessionRecord,
  MoodEntry,
  SmartNote,
  StudyTask,
} from "./types";
import {
  ASSETS,
  EXAMPLE_TESTIMONIALS,
  FEATURES_LIST,
  INITIAL_COMPLETED_MODULES,
  INITIAL_FOCUS_SESSIONS,
  INITIAL_GOALS,
  INITIAL_NOTES,
  INITIAL_TASKS,
  WORKFLOW_STEPS,
} from "./data/mindmateData";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useParallaxOffset } from "./hooks/useScrollReveal";
import { Navbar } from "./components/Navbar";
import { BrandMark } from "./components/BrandMark";
import { Reveal } from "./components/Reveal";
import { LearningStudio } from "./components/LearningStudio";
import { StudyPlanner } from "./components/StudyPlanner";
import { FocusZone } from "./components/FocusZone";
import { ProgressAnalytics } from "./components/ProgressAnalytics";
import { SkillDevelopment } from "./components/SkillDevelopment";
import { WellnessSection } from "./components/WellnessSection";
import { WorkspaceModal } from "./components/WorkspaceModal";

export default function App() {
  const heroParallax = useParallaxOffset(0.09, 54);
  const ambientParallax = useParallaxOffset(-0.06, 40);

  // Persisted interactive student workspace state
  const [tasks, setTasks] = useLocalStorage<StudyTask[]>("mindmate_tasks_v1", INITIAL_TASKS);
  const [goals, setGoals] = useLocalStorage<AcademicGoal[]>("mindmate_goals_v1", INITIAL_GOALS);
  const [notes, setNotes] = useLocalStorage<SmartNote[]>("mindmate_notes_v1", INITIAL_NOTES);
  const [moodEntries, setMoodEntries] = useLocalStorage<MoodEntry[]>("mindmate_moods_v1", []);
  const [focusSessions, setFocusSessions] = useLocalStorage<FocusSessionRecord[]>(
    "mindmate_focus_v1",
    INITIAL_FOCUS_SESSIONS
  );
  const [completedModules, setCompletedModules] = useLocalStorage<string[]>(
    "mindmate_modules_v1",
    INITIAL_COMPLETED_MODULES
  );
  const [aiMessages, setAiMessages] = useLocalStorage<AIMessage[]>("mindmate_ai_v1", []);
  const [questionsAskedCount, setQuestionsAskedCount] = useLocalStorage<number>(
    "mindmate_questions_count_v1",
    0
  );
  const [joinedEmail, setJoinedEmail] = useLocalStorage<string>("mindmate_joined_email_v1", "");

  const [drawerView, setDrawerView] = useState<DrawerView>(null);
  const [signupInput, setSignupInput] = useState("");
  const [signupError, setSignupError] = useState<string | null>(null);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleAddNote = (title: string, subject: string, content: string) => {
    const entry: SmartNote = {
      id: `n-${Date.now()}`,
      title,
      subject,
      content,
      createdAt: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    };
    setNotes((prev) => [entry, ...prev]);
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleAddGoal = (title: string, target: string) => {
    setGoals((prev) => [
      { id: `g-${Date.now()}`, title, target, progress: 0, completed: false },
      ...prev,
    ]);
  };

  const handleUpdateGoalProgress = (id: string, delta: number) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const next = Math.max(0, Math.min(100, g.progress + delta));
        return { ...g, progress: next, completed: next === 100 };
      })
    );
  };

  const handleToggleGoal = (id: string) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === id
          ? { ...g, completed: !g.completed, progress: !g.completed ? 100 : g.progress }
          : g
      )
    );
  };

  const handleDeleteGoal = (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const handleLogFocusSession = (label: string, minutes: number, day: DayKey) => {
    const next: FocusSessionRecord = {
      id: `fs-${Date.now()}`,
      label,
      minutes,
      day,
      completedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setFocusSessions((prev) => [next, ...prev]);
  };

  const handleToggleModule = (moduleId: string) => {
    setCompletedModules((prev) =>
      prev.includes(moduleId) ? prev.filter((id) => id !== moduleId) : [...prev, moduleId]
    );
  };

  const handleLogMood = (mood: MoodEntry["mood"], note: string) => {
    const entry: MoodEntry = {
      id: `m-${Date.now()}`,
      mood,
      note,
      dateLabel: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    };
    setMoodEntries((prev) => [entry, ...prev]);
  };

  const achievements = useMemo(() => {
    const completedTaskCount = tasks.filter((t) => t.completed).length;
    const totalFocusMin = focusSessions.reduce((sum, s) => sum + s.minutes, 0);
    return [
      {
        id: "ach-planner",
        title: "Structured Scholar",
        detail: "Complete at least 2 tasks in the Smart Study Planner.",
        unlocked: completedTaskCount >= 2,
      },
      {
        id: "ach-focus",
        title: "Deep Focus Rhythm",
        detail: "Log 150 or more focused minutes inside the Focus Zone.",
        unlocked: totalFocusMin >= 150,
      },
      {
        id: "ach-ai",
        title: "Curious Inquirer",
        detail: "Ask a question in the live AI Learning Studio.",
        unlocked: questionsAskedCount >= 1 || aiMessages.some((m) => m.role === "user"),
      },
      {
        id: "ach-notes",
        title: "Archivist",
        detail: "Maintain 3 or more saved entries in Smart Notes.",
        unlocked: notes.length >= 3,
      },
      {
        id: "ach-skills",
        title: "Skill Builder",
        detail: "Complete 4 or more modules across programming roadmaps.",
        unlocked: completedModules.length >= 4,
      },
      {
        id: "ach-wellness",
        title: "Mindful Pace",
        detail: "Log your first daily mood check-in inside Student Wellness.",
        unlocked: moodEntries.length >= 1,
      },
    ];
  }, [tasks, focusSessions, questionsAskedCount, aiMessages, notes, completedModules, moodEntries]);

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = signupInput.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(cleaned)) {
      setSignupError("Please enter a valid student or personal email address.");
      return;
    }
    setSignupError(null);
    setJoinedEmail(cleaned);
    setSignupInput("");
  };

  return (
    <div id="top" className="min-h-screen bg-[#06080F] text-[#F4F1EA] relative overflow-x-clip">
      {/* Subtle global ambient atmosphere (Midnight Black -> Royal Navy -> Champagne glow) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div
          style={{ transform: `translate3d(0, ${ambientParallax}px, 0)` }}
          className="animate-gentle-drift absolute -top-40 right-[-10%] h-[640px] w-[640px] rounded-full bg-[#132146]/45 blur-[130px]"
        />
        <div className="absolute top-[36%] -left-48 h-[520px] w-[520px] rounded-full bg-[#0E1833]/50 blur-[130px]" />
        <div className="absolute top-[68%] right-[-8%] h-[480px] w-[480px] rounded-full bg-[#D4AF6A]/[0.045] blur-[140px]" />
      </div>

      <Navbar />

      <main className="relative z-10">
        {/* 1. HERO SECTION */}
        <section className="relative min-h-[92vh] pt-28 pb-20 md:pt-32 md:pb-28 flex items-center">
          <div className="mx-auto max-w-[1240px] px-6 md:px-10 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
              <div className="lg:col-span-6 space-y-7">
                <div className="inline-flex items-center gap-3 text-sm text-[#D4AF6A]">
                  <BrandMark className="h-6 w-6" />
                  <span className="font-medium tracking-[0.06em]">
                    MINDMATE · Smart Student Support
                  </span>
                </div>

                <h1 className="font-display text-[clamp(2.65rem,5.2vw,4.6rem)] font-medium leading-[1.03] tracking-[-0.015em] text-[#F4F1EA] [text-wrap:balance]">
                  Where clarity meets <span className="text-champagne italic">intelligent</span> study.
                </h1>

                <p className="max-w-xl text-base md:text-lg text-[#B8B4AA] leading-[1.68]">
                  A quiet, unified academic workspace designed for ambitious students. Combine live AI reasoning, composed weekly planning, deep focus acoustics, skill roadmaps, and daily wellbeing in one seamless vertical experience.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => scrollToSection("studio")}
                    className="inline-flex items-center gap-2.5 rounded-md bg-[#D4AF6A] px-7 py-3.5 text-sm font-semibold text-[#06080F] hover:bg-[#E7CCA0] transition-colors whitespace-nowrap shrink-0"
                  >
                    Get Started
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection("features")}
                    className="inline-flex items-center gap-2 rounded-md border border-[#D4AF6A]/28 bg-[#0B1224]/50 px-6 py-3.5 text-sm font-medium text-[#E8E4DA] hover:border-[#D4AF6A]/60 transition-colors whitespace-nowrap shrink-0"
                  >
                    Explore Capabilities
                  </button>
                </div>

                <div className="pt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#9C988E]">
                  <span>10 integrated student tools</span>
                  <span aria-hidden="true">·</span>
                  <span>Live AI academic studio</span>
                  <span aria-hidden="true">·</span>
                  <span>Local private workspace</span>
                </div>
              </div>

              {/* 3D AI Neural Brain Visual */}
              <div className="lg:col-span-6 flex items-center justify-center relative">
                <div
                  style={{ transform: `translate3d(0, ${heroParallax}px, 0)` }}
                  className="relative w-full max-w-[540px] aspect-square flex items-center justify-center"
                >
                  <div
                    className="absolute inset-8 rounded-full bg-[#D4AF6A]/[0.08] blur-[90px]"
                    aria-hidden="true"
                  />
                  <img
                    src={ASSETS.heroBrain}
                    alt="Sculptural 3D obsidian glass AI neural brain illuminated with champagne gold filament pathways"
                    referrerPolicy="no-referrer"
                    className="relative z-10 w-full h-full object-contain animate-ambient-float mix-blend-lighten rounded-3xl"
                    style={{
                      maskImage:
                        "radial-gradient(circle at center, black 62%, transparent 98%)",
                      WebkitMaskImage:
                        "radial-gradient(circle at center, black 62%, transparent 98%)",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="gold-divider mx-auto max-w-[1240px]" />

        {/* 2. ABOUT SECTION */}
        <section id="about" className="scroll-mt-24 py-24 md:py-32">
          <div className="mx-auto max-w-[1240px] px-6 md:px-10">
            <Reveal>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                <div className="lg:col-span-5">
                  <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#D4AF6A]/18 bg-[#090E1C]">
                    <img
                      src={ASSETS.aboutCore}
                      alt="Architectural 3D glass prism framed by concentric champagne gold rings"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06080F]/65 via-transparent to-transparent" />
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-8">
                  <div>
                    <p className="text-sm font-medium text-[#D4AF6A] mb-3">
                      02. About MINDMATE
                    </p>
                    <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tight text-[#F4F1EA] leading-[1.08] [text-wrap:balance]">
                      One calm sanctuary instead of ten scattered apps.
                    </h2>
                    <p className="mt-5 text-base md:text-lg text-[#B5B2A8] leading-relaxed max-w-2xl">
                      Students today lose hours switching between note editors, chat windows, calendars, timers, and spreadsheets. MINDMATE brings intellectual rigor and human composure together in a single cohesive environment built around how deep learning actually happens.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t border-white/8">
                    <div>
                      <h3 className="font-display text-2xl font-medium text-[#F4F1EA]">
                        Our Vision
                      </h3>
                      <p className="mt-2 text-sm text-[#B5B2A8] leading-relaxed">
                        Academic tools should feel as thoughtful and enduring as a well-kept university library—quietly supporting curiosity, mastery, and mental poise across every term.
                      </p>
                    </div>
                    <div>
                      <h3 className="font-display text-2xl font-medium text-[#F4F1EA]">
                        Our Mission
                      </h3>
                      <p className="mt-2 text-sm text-[#B5B2A8] leading-relaxed">
                        Equip learners with structured AI mentorship, honest progress visibility, and restorative habits so ambition never comes at the expense of wellbeing.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <div className="gold-divider mx-auto max-w-[1240px]" />

        {/* 3. FEATURES SECTION (All 10 requested capabilities) */}
        <section id="features" className="scroll-mt-24 py-24 md:py-32">
          <div className="mx-auto max-w-[1240px] px-6 md:px-10">
            <Reveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
                <div className="max-w-2xl">
                  <p className="text-sm font-medium text-[#D4AF6A] mb-3">
                    03. Platform Architecture
                  </p>
                  <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tight text-[#F4F1EA] leading-[1.08] [text-wrap:balance]">
                    Ten essential instruments, harmonized.
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setDrawerView("notes")}
                    className="px-4 py-2 text-xs font-medium rounded-md border border-[#D4AF6A]/25 text-[#E7CCA0] hover:bg-[#D4AF6A]/10 transition-colors whitespace-nowrap shrink-0"
                  >
                    Smart Notes ({notes.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerView("goals")}
                    className="px-4 py-2 text-xs font-medium rounded-md border border-[#D4AF6A]/25 text-[#E7CCA0] hover:bg-[#D4AF6A]/10 transition-colors whitespace-nowrap shrink-0"
                  >
                    Goals ({goals.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerView("achievements")}
                    className="px-4 py-2 text-xs font-medium rounded-md border border-[#D4AF6A]/25 text-[#E7CCA0] hover:bg-[#D4AF6A]/10 transition-colors whitespace-nowrap shrink-0"
                  >
                    Milestones ({achievements.filter((a) => a.unlocked).length}/
                    {achievements.length})
                  </button>
                </div>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {FEATURES_LIST.map((feat, idx) => (
                <Reveal
                  key={feat.id}
                  delayMs={(idx % 3) * 60}
                  className={feat.span === "wide" ? "lg:col-span-2" : ""}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (feat.target.type === "scroll") {
                        scrollToSection(feat.target.id);
                      } else {
                        setDrawerView(feat.target.drawer);
                      }
                    }}
                    className="w-full h-full text-left glass-panel glass-panel-hover rounded-2xl p-7 flex flex-col justify-between min-h-[210px] group"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-4 text-xs text-[#9C988E]">
                        <span className="font-mono-tabular text-[#D4AF6A]">
                          {feat.index}
                        </span>
                        <span>{feat.category}</span>
                      </div>
                      <h3 className="mt-4 font-display text-2xl md:text-[28px] font-medium text-[#F4F1EA] leading-tight">
                        {feat.title}
                      </h3>
                      <p className="mt-3 text-sm text-[#B5B2A8] leading-relaxed max-w-xl">
                        {feat.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-white/6 flex items-center justify-between text-xs font-medium text-[#D4AF6A]">
                      <span>{feat.actionLabel}</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <div className="gold-divider mx-auto max-w-[1240px]" />

        {/* 4. HOW IT WORKS SECTION */}
        <section id="how-it-works" className="scroll-mt-24 py-24 md:py-32">
          <div className="mx-auto max-w-[1240px] px-6 md:px-10">
            <Reveal>
              <div className="max-w-2xl mb-12">
                <p className="text-sm font-medium text-[#D4AF6A] mb-3">
                  04. How It Works
                </p>
                <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tight text-[#F4F1EA] leading-[1.08] [text-wrap:balance]">
                  Four deliberate stages from question to mastery.
                </h2>
              </div>
            </Reveal>

            <Reveal delayMs={80}>
              <div className="relative aspect-[16/9] max-h-[420px] w-full rounded-2xl overflow-hidden border border-[#D4AF6A]/18 bg-[#06080F] mb-12">
                <img
                  src={ASSETS.workflow}
                  alt="Four linked dark obsidian glass monoliths joined by luminous champagne gold light pathways"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06080F]/70 via-transparent to-[#06080F]/25" />
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {WORKFLOW_STEPS.map((step, i) => (
                <Reveal key={step.number} delayMs={i * 70}>
                  <div className="pt-5 border-t border-[#D4AF6A]/30">
                    <div className="font-mono-tabular text-xs text-[#D4AF6A] mb-3">
                      Step {step.number}
                    </div>
                    <h3 className="font-display text-2xl font-medium text-[#F4F1EA]">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-[#B5B2A8] leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <div className="gold-divider mx-auto max-w-[1240px]" />

        {/* 5. AI LEARNING STUDIO SECTION */}
        <LearningStudio
          messages={aiMessages}
          setMessages={setAiMessages}
          onSaveNote={handleAddNote}
          onQuestionAsked={() => setQuestionsAskedCount((c) => c + 1)}
        />

        <div className="gold-divider mx-auto max-w-[1240px]" />

        {/* 6. STUDY PLANNER SECTION */}
        <StudyPlanner tasks={tasks} setTasks={setTasks} />

        <div className="gold-divider mx-auto max-w-[1240px]" />

        {/* 7. FOCUS ZONE SECTION */}
        <FocusZone sessions={focusSessions} onLogSession={handleLogFocusSession} />

        <div className="gold-divider mx-auto max-w-[1240px]" />

        {/* 8. PROGRESS ANALYTICS SECTION */}
        <ProgressAnalytics
          tasks={tasks}
          sessions={focusSessions}
          completedModules={completedModules}
        />

        <div className="gold-divider mx-auto max-w-[1240px]" />

        {/* 9. SKILL DEVELOPMENT SECTION */}
        <SkillDevelopment
          completedModules={completedModules}
          onToggleModule={handleToggleModule}
        />

        <div className="gold-divider mx-auto max-w-[1240px]" />

        {/* 10. WELLNESS SECTION */}
        <WellnessSection moodEntries={moodEntries} onLogMood={handleLogMood} />

        <div className="gold-divider mx-auto max-w-[1240px]" />

        {/* 11. TESTIMONIAL / IMPACT SECTION (Clearly labeled as examples) */}
        <section id="impact" className="scroll-mt-24 py-24 md:py-32">
          <div className="mx-auto max-w-[1240px] px-6 md:px-10">
            <Reveal>
              <div className="max-w-2xl mb-14">
                <p className="text-sm font-medium text-[#D4AF6A] mb-3">
                  11. Student Impact · Illustrative Examples
                </p>
                <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tight text-[#F4F1EA] leading-[1.08] [text-wrap:balance]">
                  How a calmer routine transforms a semester.
                </h2>
                <p className="mt-4 text-sm text-[#9C988E] leading-relaxed">
                  Note: The stories below are illustrative sample scenarios demonstrating typical student workflows inside MINDMATE, not verified customer reviews.
                </p>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {EXAMPLE_TESTIMONIALS.map((item, idx) => (
                <Reveal key={item.id} delayMs={idx * 80}>
                  <figure className="glass-panel rounded-2xl p-7 h-full flex flex-col justify-between gap-8">
                    <div>
                      <div className="text-xs text-[#D4AF6A] mb-4">
                        Illustrative Example
                      </div>
                      <blockquote className="text-[15px] text-[#EAE6DC] leading-[1.7]">
                        “{item.quote}”
                      </blockquote>
                    </div>

                    <figcaption className="pt-5 border-t border-white/8 space-y-1.5">
                      <div className="font-display text-xl font-medium text-[#F4F1EA]">
                        {item.name}
                      </div>
                      <div className="text-xs text-[#9C988E]">
                        {item.program} · {item.institution}
                      </div>
                      <div className="pt-1 text-xs text-[#E7CCA0]">
                        Outcome: {item.outcome}
                      </div>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <div className="gold-divider mx-auto max-w-[1240px]" />

        {/* 12. FINAL CTA SECTION */}
        <section id="join" className="scroll-mt-24 py-24 md:py-32">
          <div className="mx-auto max-w-[1000px] px-6 md:px-10 text-center">
            <Reveal>
              <div className="glass-panel rounded-3xl px-8 py-14 md:px-16 md:py-20 relative overflow-hidden">
                <div
                  className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-[520px] rounded-full bg-[#D4AF6A]/[0.09] blur-[100px]"
                  aria-hidden="true"
                />
                <div className="relative z-10">
                  <p className="text-sm font-medium text-[#D4AF6A] mb-4">
                    12. Begin Your Term
                  </p>
                  <h2 className="font-display text-4xl md:text-6xl font-medium tracking-tight text-[#F4F1EA] leading-[1.05] [text-wrap:balance]">
                    Bring quiet precision to everything you learn.
                  </h2>
                  <p className="mt-5 max-w-xl mx-auto text-base text-[#B5B2A8] leading-relaxed">
                    Start using the interactive studio, study planner, focus timer, and roadmaps immediately—or leave your email below to receive campus release updates.
                  </p>

                  {joinedEmail ? (
                    <div className="mt-8 inline-flex items-center gap-2.5 rounded-lg border border-[#D4AF6A]/45 bg-[#D4AF6A]/12 px-6 py-3.5 text-sm text-[#F4F1EA]">
                      <Check className="h-4 w-4 text-[#D4AF6A]" />
                      <span>
                        Registered locally for <strong>{joinedEmail}</strong>. Welcome to MINDMATE.
                      </span>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleJoinSubmit}
                      className="mt-9 max-w-lg mx-auto flex flex-col sm:flex-row gap-3"
                    >
                      <label htmlFor="join-email" className="sr-only">
                        Your email address
                      </label>
                      <input
                        id="join-email"
                        type="email"
                        value={signupInput}
                        onChange={(e) => {
                          setSignupInput(e.target.value);
                          if (signupError) setSignupError(null);
                        }}
                        placeholder="Enter your student email"
                        className="flex-1 rounded-md bg-[#090E1C] border border-[#D4AF6A]/25 px-4 py-3.5 text-sm text-[#F4F1EA] placeholder:text-[#7E7B73] focus:outline-none focus:border-[#D4AF6A]"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center gap-2 rounded-md bg-[#D4AF6A] px-7 py-3.5 text-sm font-semibold text-[#06080F] hover:bg-[#E7CCA0] transition-colors whitespace-nowrap shrink-0"
                      >
                        Join MINDMATE
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </form>
                  )}

                  {signupError && (
                    <p className="mt-3 text-xs text-amber-300">{signupError}</p>
                  )}
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* PREMIUM FOOTER */}
      <footer className="relative z-10 border-t border-white/8 bg-[#05070C]">
        <div className="mx-auto max-w-[1240px] px-6 md:px-10 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <BrandMark className="h-6 w-6" />
                <span className="font-display text-xl font-semibold tracking-[0.14em] text-[#F4F1EA]">
                  MINDMATE
                </span>
              </div>
              <p className="text-sm text-[#9C988E] max-w-sm leading-relaxed">
                Smart Student Support designed for clarity, structured progress, technical growth, and calm academic wellbeing.
              </p>
              <a
                href="mailto:hello@mindmate.edu"
                className="inline-flex items-center gap-2 text-sm text-[#D4AF6A] hover:text-[#E7CCA0] transition-colors"
              >
                <Mail className="h-4 w-4" />
                hello@mindmate.edu
              </a>
            </div>

            <div className="md:col-span-4">
              <h4 className="text-xs font-medium text-[#E8E4DA] mb-4">
                Navigate
              </h4>
              <ul className="grid grid-cols-2 gap-y-2.5 gap-x-6 text-sm text-[#9C988E]">
                {[
                  ["About", "about"],
                  ["Features", "features"],
                  ["How It Works", "how-it-works"],
                  ["AI Studio", "studio"],
                  ["Study Planner", "planner"],
                  ["Focus Zone", "focus"],
                  ["Analytics", "analytics"],
                  ["Skill Roadmaps", "skills"],
                  ["Wellness", "wellness"],
                  ["Examples", "impact"],
                ].map(([label, id]) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(id);
                      }}
                      className="hover:text-[#D4AF6A] transition-colors"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3">
              <h4 className="text-xs font-medium text-[#E8E4DA] mb-4">
                Workspace & Social
              </h4>
              <ul className="space-y-2.5 text-sm text-[#9C988E]">
                <li>
                  <button
                    type="button"
                    onClick={() => setDrawerView("notes")}
                    className="hover:text-[#D4AF6A] transition-colors"
                  >
                    Smart Notes
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setDrawerView("goals")}
                    className="hover:text-[#D4AF6A] transition-colors"
                  >
                    Goal Tracker
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setDrawerView("achievements")}
                    className="hover:text-[#D4AF6A] transition-colors"
                  >
                    Achievement Center
                  </button>
                </li>
                <li className="pt-2 flex items-center gap-4 text-xs text-[#B5B2A8]">
                  <a
                    href="#join"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection("join");
                    }}
                    className="hover:text-[#D4AF6A] transition-colors"
                  >
                    LinkedIn
                  </a>
                  <span aria-hidden="true">·</span>
                  <a
                    href="#join"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection("join");
                    }}
                    className="hover:text-[#D4AF6A] transition-colors"
                  >
                    GitHub
                  </a>
                  <span aria-hidden="true">·</span>
                  <a
                    href="#join"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection("join");
                    }}
                    className="hover:text-[#D4AF6A] transition-colors"
                  >
                    X
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7E7B73]">
            <span>© {new Date().getFullYear()} MINDMATE. All rights reserved.</span>
            <span>Interactive data is stored privately in your browser.</span>
          </div>
        </div>
      </footer>

      {/* Interactive Drawer for Smart Notes, Goal Tracker, and Achievement Center */}
      <WorkspaceModal
        view={drawerView}
        onClose={() => setDrawerView(null)}
        onSwitchView={(next) => setDrawerView(next)}
        notes={notes}
        onAddNote={handleAddNote}
        onDeleteNote={handleDeleteNote}
        goals={goals}
        onAddGoal={handleAddGoal}
        onUpdateGoalProgress={handleUpdateGoalProgress}
        onToggleGoal={handleToggleGoal}
        onDeleteGoal={handleDeleteGoal}
        achievements={achievements}
      />
    </div>
  );
}
