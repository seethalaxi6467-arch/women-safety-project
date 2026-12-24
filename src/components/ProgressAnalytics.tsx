import { useMemo, useState } from "react";
import type { FocusSessionRecord, StudyTask } from "../types";
import { DAYS, SKILL_TRACKS } from "../data/mindmateData";
import { Reveal } from "./Reveal";

interface ProgressAnalyticsProps {
  tasks: StudyTask[];
  sessions: FocusSessionRecord[];
  completedModules: string[];
}

export function ProgressAnalytics({
  tasks,
  sessions,
  completedModules,
}: ProgressAnalyticsProps) {
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  const weeklyData = useMemo(() => {
    return DAYS.map((day) => {
      const plannedMin = tasks
        .filter((t) => t.day === day)
        .reduce((sum, t) => sum + t.durationMin, 0);
      const focusMin = sessions
        .filter((s) => s.day === day)
        .reduce((sum, s) => sum + s.minutes, 0);
      return {
        day,
        plannedHrs: Number((plannedMin / 60).toFixed(2)),
        focusHrs: Number((focusMin / 60).toFixed(2)),
        totalMin: plannedMin + focusMin,
      };
    });
  }, [tasks, sessions]);

  const maxHrs = Math.max(2, ...weeklyData.map((d) => Math.max(d.plannedHrs, d.focusHrs) + 0.4));

  const subjectDistribution = useMemo(() => {
    const map = new Map<string, number>();
    tasks.forEach((t) => {
      map.set(t.subject, (map.get(t.subject) || 0) + t.durationMin);
    });
    const total = Array.from(map.values()).reduce((a, b) => a + b, 0) || 1;
    return Array.from(map.entries())
      .map(([name, minutes]) => ({
        name,
        minutes,
        pct: Math.round((minutes / total) * 100),
      }))
      .sort((a, b) => b.minutes - a.minutes)
      .slice(0, 5);
  }, [tasks]);

  const completedTasks = tasks.filter((t) => t.completed).length;
  const taskCompletionPct = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0;
  const totalFocusMinutes = sessions.reduce((sum, s) => sum + s.minutes, 0);
  const totalModules = SKILL_TRACKS.reduce((sum, t) => sum + t.modules.length, 0);
  const roadmapPct = totalModules
    ? Math.round((completedModules.length / totalModules) * 100)
    : 0;

  return (
    <section id="analytics" className="scroll-mt-24 py-24 md:py-32">
      <div className="mx-auto max-w-[1240px] px-6 md:px-10">
        <Reveal>
          <div className="max-w-2xl mb-14">
            <p className="text-sm font-medium text-[#D4AF6A] mb-3">
              08. Progress Analytics
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tight text-[#F4F1EA] leading-[1.08] [text-wrap:balance]">
              Quiet clarity on where your effort compounds.
            </h2>
            <p className="mt-4 text-base md:text-lg text-[#B5B2A8] leading-relaxed">
              Every figure below updates live from your Study Planner, Focus Zone, and Skill Roadmap—no fabricated metrics.
            </p>
          </div>
        </Reveal>

        {/* 4-metric overview strip */}
        <Reveal delayMs={60}>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <div className="glass-panel rounded-2xl p-6">
              <div className="text-xs text-[#9C988E]">Task Completion</div>
              <div className="mt-2 font-mono-tabular text-3xl md:text-4xl font-medium text-[#F4F1EA]">
                {taskCompletionPct}%
              </div>
              <div className="mt-2 text-xs text-[#B5B2A8] font-mono-tabular">
                {completedTasks} of {tasks.length} tasks done
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-6">
              <div className="text-xs text-[#9C988E]">Focused Time Logged</div>
              <div className="mt-2 font-mono-tabular text-3xl md:text-4xl font-medium text-[#D4AF6A]">
                {(totalFocusMinutes / 60).toFixed(1)}h
              </div>
              <div className="mt-2 text-xs text-[#B5B2A8] font-mono-tabular">
                {sessions.length} completed sessions
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-6">
              <div className="text-xs text-[#9C988E]">Roadmap Mastery</div>
              <div className="mt-2 font-mono-tabular text-3xl md:text-4xl font-medium text-[#F4F1EA]">
                {roadmapPct}%
              </div>
              <div className="mt-2 text-xs text-[#B5B2A8] font-mono-tabular">
                {completedModules.length} of {totalModules} modules
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-6">
              <div className="text-xs text-[#9C988E]">Active Subjects</div>
              <div className="mt-2 font-mono-tabular text-3xl md:text-4xl font-medium text-[#F4F1EA]">
                {subjectDistribution.length}
              </div>
              <div className="mt-2 text-xs text-[#B5B2A8]">
                Across current schedule
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delayMs={120}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Weekly Planned vs Focused Bar Chart */}
            <div className="lg:col-span-7 glass-panel rounded-2xl p-6 md:p-8 flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="font-display text-2xl font-medium text-[#F4F1EA]">
                    Weekly Cadence
                  </h3>
                  <p className="text-xs text-[#9C988E] mt-1">
                    Scheduled study hours compared with completed focus zone hours.
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs text-[#B5B2A8]">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#2A3D6B]" />
                    Scheduled
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#D4AF6A]" />
                    Focused
                  </span>
                </div>
              </div>

              <div className="relative w-full h-[250px] pt-6">
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-8">
                  {[1, 0.5, 0].map((tick) => (
                    <div
                      key={tick}
                      className="flex items-center gap-3 w-full border-b border-white/6 last:border-white/12"
                    >
                      <span className="font-mono-tabular text-[11px] text-[#7E7B73] -translate-y-2 w-8">
                        {(maxHrs * tick).toFixed(1)}h
                      </span>
                    </div>
                  ))}
                </div>

                <div className="relative z-10 h-full flex items-end justify-between gap-2 sm:gap-4 pl-10 pb-8">
                  {weeklyData.map((d) => {
                    const pHeight = Math.max(
                      d.plannedHrs > 0 ? 6 : 2,
                      Math.round((d.plannedHrs / maxHrs) * 100)
                    );
                    const fHeight = Math.max(
                      d.focusHrs > 0 ? 6 : 2,
                      Math.round((d.focusHrs / maxHrs) * 100)
                    );
                    const isHovered = hoveredDay === d.day;

                    return (
                      <div
                        key={d.day}
                        onMouseEnter={() => setHoveredDay(d.day)}
                        onMouseLeave={() => setHoveredDay(null)}
                        className="relative flex-1 h-full flex flex-col justify-end items-center group"
                      >
                        {isHovered && (
                          <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-[#131D38] border border-[#D4AF6A]/35 px-2.5 py-1 text-[11px] font-mono-tabular text-[#F4F1EA] z-20 pointer-events-none">
                            {d.plannedHrs.toFixed(1)}h plan · {d.focusHrs.toFixed(1)}h focus
                          </div>
                        )}
                        <div className="w-full max-w-[44px] h-full flex items-end justify-center gap-1.5">
                          <div
                            style={{ height: `${pHeight}%` }}
                            className="w-1/2 rounded-t-sm bg-[#2A3D6B] group-hover:bg-[#3A538E] transition-colors"
                          />
                          <div
                            style={{ height: `${fHeight}%` }}
                            className="w-1/2 rounded-t-sm bg-[#D4AF6A] group-hover:bg-[#E7CCA0] transition-colors"
                          />
                        </div>
                        <span className="mt-2.5 text-xs font-medium text-[#B5B2A8] absolute -bottom-7">
                          {d.day}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Subject Allocation Breakdown */}
            <div className="lg:col-span-5 glass-panel rounded-2xl p-6 md:p-8 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-2xl font-medium text-[#F4F1EA]">
                  Subject Allocation
                </h3>
                <p className="text-xs text-[#9C988E] mt-1 mb-6">
                  Share of scheduled minutes across your current subjects.
                </p>

                {subjectDistribution.length === 0 ? (
                  <p className="text-sm text-[#9C988E] py-8">
                    Add study blocks in the planner to see your subject distribution.
                  </p>
                ) : (
                  <div className="space-y-5">
                    {subjectDistribution.map((subj, idx) => (
                      <div key={subj.name}>
                        <div className="flex items-center justify-between text-sm mb-2">
                          <span className="text-[#EAE6DC] font-medium truncate pr-2">
                            {subj.name}
                          </span>
                          <span className="font-mono-tabular text-xs text-[#B5B2A8] shrink-0">
                            {subj.minutes}m · {subj.pct}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-white/8 overflow-hidden">
                          <div
                            style={{ width: `${subj.pct}%` }}
                            className={`h-full rounded-full transition-all duration-500 ${
                              idx === 0
                                ? "bg-[#D4AF6A]"
                                : idx === 1
                                ? "bg-[#B9934C]"
                                : "bg-[#3C5691]"
                            }`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <p className="mt-8 pt-4 border-t border-white/8 text-xs text-[#9C988E]">
                Tip: Hover any day column on the left to inspect exact scheduled vs. completed focus hours.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
