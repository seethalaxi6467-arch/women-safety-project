import { useMemo, useState } from "react";
import { Check, Plus, Trash2, Calendar } from "lucide-react";
import type { DayKey, StudyTask, TaskPriority } from "../types";
import { DAYS, SUBJECT_OPTIONS } from "../data/mindmateData";
import { Reveal } from "./Reveal";

interface StudyPlannerProps {
  tasks: StudyTask[];
  setTasks: (value: StudyTask[] | ((prev: StudyTask[]) => StudyTask[])) => void;
}

export function StudyPlanner({ tasks, setTasks }: StudyPlannerProps) {
  const [selectedDay, setSelectedDay] = useState<DayKey | "All">("All");
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState(SUBJECT_OPTIONS[0]);
  const [day, setDay] = useState<DayKey>("Wed");
  const [timeSlot, setTimeSlot] = useState("15:00");
  const [durationMin, setDurationMin] = useState(45);
  const [priority, setPriority] = useState<TaskPriority>("Standard");
  const [formError, setFormError] = useState<string | null>(null);

  const visibleTasks = useMemo(() => {
    const filtered =
      selectedDay === "All" ? tasks : tasks.filter((t) => t.day === selectedDay);
    return [...filtered].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const dayDiff = DAYS.indexOf(a.day) - DAYS.indexOf(b.day);
      if (dayDiff !== 0) return dayDiff;
      return a.timeSlot.localeCompare(b.timeSlot);
    });
  }, [tasks, selectedDay]);

  const completedCount = tasks.filter((t) => t.completed).length;
  const totalMinutes = tasks.reduce((sum, t) => sum + t.durationMin, 0);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setFormError("Enter a short task title before adding it to your schedule.");
      return;
    }
    setFormError(null);
    const nextTask: StudyTask = {
      id: `t-${Date.now()}`,
      title: trimmed,
      subject,
      day,
      timeSlot,
      durationMin,
      priority,
      completed: false,
    };
    setTasks((prev) => [nextTask, ...prev]);
    setTitle("");
    if (selectedDay !== "All" && selectedDay !== day) {
      setSelectedDay(day);
    }
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  return (
    <section id="planner" className="scroll-mt-24 py-24 md:py-32">
      <div className="mx-auto max-w-[1240px] px-6 md:px-10">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#D4AF6A] mb-3">
                06. Smart Study Planner
              </p>
              <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tight text-[#F4F1EA] leading-[1.08] [text-wrap:balance]">
                A composed rhythm for the entire week.
              </h2>
            </div>
            <div className="flex items-center gap-6 text-sm text-[#B5B2A8] font-mono-tabular">
              <div>
                <span className="text-[#F4F1EA] font-medium">
                  {completedCount}/{tasks.length}
                </span>{" "}
                completed
              </div>
              <span aria-hidden="true" className="text-[#D4AF6A]/40">
                ·
              </span>
              <div>
                <span className="text-[#F4F1EA] font-medium">
                  {(totalMinutes / 60).toFixed(1)}h
                </span>{" "}
                scheduled
              </div>
            </div>
          </div>
        </Reveal>

        {/* Weekly Calendar Strip */}
        <Reveal delayMs={60}>
          <div className="mb-8 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedDay("All")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 border ${
                selectedDay === "All"
                  ? "bg-[#D4AF6A] text-[#06080F] border-[#D4AF6A]"
                  : "bg-[#0B1224]/70 text-[#B5B2A8] border-white/8 hover:border-[#D4AF6A]/35 hover:text-[#F4F1EA]"
              }`}
            >
              All Week
            </button>
            {DAYS.map((d) => {
              const count = tasks.filter((t) => t.day === d).length;
              const active = selectedDay === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedDay(d)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 border flex items-center gap-2 ${
                    active
                      ? "bg-[#D4AF6A] text-[#06080F] border-[#D4AF6A]"
                      : "bg-[#0B1224]/70 text-[#B5B2A8] border-white/8 hover:border-[#D4AF6A]/35 hover:text-[#F4F1EA]"
                  }`}
                >
                  <span>{d}</span>
                  <span
                    className={`font-mono-tabular text-xs ${
                      active ? "text-[#06080F]/75" : "text-[#8A877E]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <Reveal delayMs={120}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Schedule Task List */}
            <div className="lg:col-span-7 glass-panel rounded-2xl p-6 md:p-8">
              <div className="flex items-center justify-between pb-4 border-b border-white/8 mb-5">
                <div className="flex items-center gap-2.5 text-sm font-medium text-[#F4F1EA]">
                  <Calendar className="h-4 w-4 text-[#D4AF6A]" />
                  <span>
                    {selectedDay === "All"
                      ? "Weekly Study Schedule"
                      : `${selectedDay} Study Schedule`}
                  </span>
                </div>
                <span className="text-xs text-[#9C988E] font-mono-tabular">
                  {visibleTasks.length} {visibleTasks.length === 1 ? "block" : "blocks"}
                </span>
              </div>

              {visibleTasks.length === 0 ? (
                <div className="py-12 text-center text-sm text-[#9C988E]">
                  No study blocks planned for {selectedDay}. Add one on the right to reserve focused time.
                </div>
              ) : (
                <ul className="divide-y divide-white/6">
                  {visibleTasks.map((task) => (
                    <li
                      key={task.id}
                      className="py-4 flex items-start justify-between gap-4 group"
                    >
                      <button
                        type="button"
                        onClick={() => toggleTask(task.id)}
                        className="flex items-start gap-3.5 text-left flex-1 min-w-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF6A] rounded"
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                            task.completed
                              ? "bg-[#D4AF6A] border-[#D4AF6A] text-[#06080F]"
                              : "border-[#D4AF6A]/45 bg-transparent hover:border-[#D4AF6A]"
                          }`}
                          aria-hidden="true"
                        >
                          {task.completed && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                        </span>
                        <div className="min-w-0">
                          <div
                            className={`text-sm md:text-[15px] font-medium transition-colors ${
                              task.completed
                                ? "line-through text-[#7E7B73]"
                                : "text-[#F4F1EA]"
                            }`}
                          >
                            {task.title}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#9C988E]">
                            <span>{task.subject}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">
                              {task.day} {task.timeSlot}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">{task.durationMin} min</span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                task.priority === "High"
                                  ? "text-[#E7CCA0]"
                                  : "text-[#9C988E]"
                              }
                            >
                              {task.priority} priority
                            </span>
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteTask(task.id)}
                        className="p-2 rounded-md text-[#7E7B73] hover:text-[#F4F1EA] hover:bg-white/5 transition-colors shrink-0"
                        aria-label={`Remove task ${task.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Add Task Form */}
            <form
              onSubmit={handleAddTask}
              className="lg:col-span-5 glass-panel rounded-2xl p-6 md:p-8 space-y-5"
            >
              <div>
                <h3 className="font-display text-2xl font-medium text-[#F4F1EA]">
                  Schedule a Study Block
                </h3>
                <p className="mt-1 text-sm text-[#9C988E]">
                  Changes save automatically and update your analytics below.
                </p>
              </div>

              <div>
                <label
                  htmlFor="task-title"
                  className="block text-xs font-medium text-[#C8C4BA] mb-2"
                >
                  Task Title
                </label>
                <input
                  id="task-title"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="e.g., Practice dynamic programming trees"
                  className="w-full rounded-lg bg-[#090E1C] border border-[#D4AF6A]/20 px-4 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#7E7B73] focus:outline-none focus:border-[#D4AF6A] transition-colors"
                />
                {formError && (
                  <p className="mt-1.5 text-xs text-amber-300">{formError}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="task-subject"
                    className="block text-xs font-medium text-[#C8C4BA] mb-2"
                  >
                    Subject
                  </label>
                  <select
                    id="task-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full rounded-lg bg-[#090E1C] border border-[#D4AF6A]/20 px-3 py-2.5 text-sm text-[#F4F1EA] focus:outline-none focus:border-[#D4AF6A]"
                  >
                    {SUBJECT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt} className="bg-[#090E1C]">
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="task-day"
                    className="block text-xs font-medium text-[#C8C4BA] mb-2"
                  >
                    Day
                  </label>
                  <select
                    id="task-day"
                    value={day}
                    onChange={(e) => setDay(e.target.value as DayKey)}
                    className="w-full rounded-lg bg-[#090E1C] border border-[#D4AF6A]/20 px-3 py-2.5 text-sm text-[#F4F1EA] focus:outline-none focus:border-[#D4AF6A]"
                  >
                    {DAYS.map((d) => (
                      <option key={d} value={d} className="bg-[#090E1C]">
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="task-time"
                    className="block text-xs font-medium text-[#C8C4BA] mb-2"
                  >
                    Time
                  </label>
                  <input
                    id="task-time"
                    type="time"
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full rounded-lg bg-[#090E1C] border border-[#D4AF6A]/20 px-2.5 py-2.5 text-sm font-mono-tabular text-[#F4F1EA] focus:outline-none focus:border-[#D4AF6A]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="task-duration"
                    className="block text-xs font-medium text-[#C8C4BA] mb-2"
                  >
                    Minutes
                  </label>
                  <input
                    id="task-duration"
                    type="number"
                    min={15}
                    max={240}
                    step={5}
                    value={durationMin}
                    onChange={(e) =>
                      setDurationMin(Math.max(15, Math.min(240, Number(e.target.value) || 45)))
                    }
                    className="w-full rounded-lg bg-[#090E1C] border border-[#D4AF6A]/20 px-3 py-2.5 text-sm font-mono-tabular text-[#F4F1EA] focus:outline-none focus:border-[#D4AF6A]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="task-priority"
                    className="block text-xs font-medium text-[#C8C4BA] mb-2"
                  >
                    Priority
                  </label>
                  <select
                    id="task-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="w-full rounded-lg bg-[#090E1C] border border-[#D4AF6A]/20 px-2.5 py-2.5 text-sm text-[#F4F1EA] focus:outline-none focus:border-[#D4AF6A]"
                  >
                    <option value="High" className="bg-[#090E1C]">High</option>
                    <option value="Standard" className="bg-[#090E1C]">Standard</option>
                    <option value="Light" className="bg-[#090E1C]">Light</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-5 py-3 text-sm font-semibold text-[#06080F] hover:bg-[#E7CCA0] transition-colors"
              >
                <Plus className="h-4 w-4" />
                Add to Schedule
              </button>
            </form>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
