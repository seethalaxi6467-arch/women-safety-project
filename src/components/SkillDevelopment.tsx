import { useState } from "react";
import { Check, ChevronRight } from "lucide-react";
import { SKILL_TRACKS } from "../data/mindmateData";
import { Reveal } from "./Reveal";

interface SkillDevelopmentProps {
  completedModules: string[];
  onToggleModule: (moduleId: string) => void;
}

export function SkillDevelopment({
  completedModules,
  onToggleModule,
}: SkillDevelopmentProps) {
  const [selectedTrackId, setSelectedTrackId] = useState(SKILL_TRACKS[0].id);
  const activeTrack =
    SKILL_TRACKS.find((t) => t.id === selectedTrackId) ?? SKILL_TRACKS[0];

  const trackCompleted = activeTrack.modules.filter((m) =>
    completedModules.includes(m.id)
  ).length;
  const trackPct = Math.round(
    (trackCompleted / activeTrack.modules.length) * 100
  );

  return (
    <section id="skills" className="scroll-mt-24 py-24 md:py-32">
      <div className="mx-auto max-w-[1240px] px-6 md:px-10">
        <Reveal>
          <div className="max-w-2xl mb-14">
            <p className="text-sm font-medium text-[#D4AF6A] mb-3">
              09. Skill Development
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tight text-[#F4F1EA] leading-[1.08] [text-wrap:balance]">
              Programming mastery, mapped step by step.
            </h2>
            <p className="mt-4 text-base md:text-lg text-[#B5B2A8] leading-relaxed">
              Select a technical discipline to inspect its curated learning roadmap and mark modules complete as you build fluency.
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={80}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
            {SKILL_TRACKS.map((track) => {
              const done = track.modules.filter((m) =>
                completedModules.includes(m.id)
              ).length;
              const pct = Math.round((done / track.modules.length) * 100);
              const isSelected = track.id === selectedTrackId;

              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setSelectedTrackId(track.id)}
                  className={`text-left rounded-2xl p-6 transition-all border ${
                    isSelected
                      ? "bg-[#111B36]/90 border-[#D4AF6A]/65"
                      : "glass-panel border-[#D4AF6A]/14 hover:border-[#D4AF6A]/35"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#9C988E]">
                    <span>{track.category}</span>
                    <span className="font-mono-tabular text-[#D4AF6A]">{pct}%</span>
                  </div>
                  <h3 className="mt-3 font-display text-2xl font-medium text-[#F4F1EA] flex items-center justify-between gap-2">
                    <span>{track.name}</span>
                    <ChevronRight
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        isSelected ? "text-[#D4AF6A] translate-x-0.5" : "text-[#7E7B73]"
                      }`}
                    />
                  </h3>
                  <p className="mt-2 text-sm text-[#B5B2A8] leading-relaxed">
                    {track.summary}
                  </p>
                  <div className="mt-5 h-1 w-full rounded-full bg-white/8 overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-[#D4AF6A] transition-all duration-500"
                    />
                  </div>
                  <div className="mt-2.5 text-xs text-[#9C988E] font-mono-tabular">
                    {done}/{track.modules.length} modules · {track.level}
                  </div>
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Active Learning Roadmap Panel */}
        <Reveal delayMs={140}>
          <div className="glass-panel rounded-2xl p-6 md:p-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/8 mb-6">
              <div>
                <p className="text-xs text-[#D4AF6A] font-medium mb-1">
                  Interactive Roadmap · {activeTrack.category}
                </p>
                <h3 className="font-display text-3xl font-medium text-[#F4F1EA]">
                  {activeTrack.name}
                </h3>
              </div>
              <div className="text-sm font-mono-tabular text-[#E7CCA0]">
                {trackPct}% complete ({trackCompleted}/{activeTrack.modules.length} modules)
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {activeTrack.modules.map((mod, idx) => {
                const isDone = completedModules.includes(mod.id);
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => onToggleModule(mod.id)}
                    className={`text-left rounded-xl p-5 border transition-all flex flex-col justify-between min-h-[144px] ${
                      isDone
                        ? "bg-[#D4AF6A]/10 border-[#D4AF6A]/50"
                        : "bg-[#090E1C]/65 border-white/8 hover:border-[#D4AF6A]/35"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span className="font-mono-tabular text-xs text-[#9C988E]">
                        Stage 0{idx + 1}
                      </span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded border transition-colors ${
                          isDone
                            ? "bg-[#D4AF6A] border-[#D4AF6A] text-[#06080F]"
                            : "border-[#D4AF6A]/35"
                        }`}
                        aria-hidden="true"
                      >
                        {isDone && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                      </span>
                    </div>

                    <div className="mt-4">
                      <div
                        className={`text-sm font-medium leading-snug ${
                          isDone ? "text-[#F4F1EA]" : "text-[#E8E4DA]"
                        }`}
                      >
                        {mod.title}
                      </div>
                      <div className="mt-2 text-xs text-[#9C988E] font-mono-tabular">
                        Est. {mod.hours} hours · {isDone ? "Completed" : "Mark complete"}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
