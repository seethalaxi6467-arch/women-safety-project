import { useEffect, useState } from "react";
import { Play, Pause, Check } from "lucide-react";
import type { MoodEntry } from "../types";
import { ASSETS } from "../data/mindmateData";
import { Reveal } from "./Reveal";

interface WellnessSectionProps {
  moodEntries: MoodEntry[];
  onLogMood: (mood: MoodEntry["mood"], note: string) => void;
}

const MOODS: { label: MoodEntry["mood"]; cue: string }[] = [
  { label: "Calm", cue: "Steady and grounded" },
  { label: "Focused", cue: "Ready for deep study" },
  { label: "Energized", cue: "High mental clarity" },
  { label: "Tired", cue: "Pace gently today" },
  { label: "Overwhelmed", cue: "Start with one breath" },
];

const BREATH_PHASES = [
  { label: "Inhale slowly", seconds: 4, scale: "scale-110" },
  { label: "Hold gently", seconds: 4, scale: "scale-110" },
  { label: "Exhale softly", seconds: 4, scale: "scale-90" },
  { label: "Rest empty", seconds: 4, scale: "scale-90" },
];

export function WellnessSection({ moodEntries, onLogMood }: WellnessSectionProps) {
  const [selectedMood, setSelectedMood] = useState<MoodEntry["mood"]>("Calm");
  const [note, setNote] = useState("");
  const [savedFeedback, setSavedFeedback] = useState(false);

  const [breathingActive, setBreathingActive] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [phaseTick, setPhaseTick] = useState(4);

  useEffect(() => {
    if (!breathingActive) return;
    const id = window.setInterval(() => {
      setPhaseTick((prev) => {
        if (prev <= 1) {
          setPhaseIdx((p) => (p + 1) % BREATH_PHASES.length);
          return 4;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [breathingActive]);

  const handleSubmitMood = (e: React.FormEvent) => {
    e.preventDefault();
    onLogMood(selectedMood, note.trim());
    setNote("");
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 2600);
  };

  const currentPhase = BREATH_PHASES[phaseIdx];

  return (
    <section id="wellness" className="scroll-mt-24 py-24 md:py-32">
      <div className="mx-auto max-w-[1240px] px-6 md:px-10">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left sculpture & philosophy */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-sm font-medium text-[#D4AF6A] mb-3">
                  10. Student Wellness
                </p>
                <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tight text-[#F4F1EA] leading-[1.08] [text-wrap:balance]">
                  Sustainable ambition protects the mind.
                </h2>
                <p className="mt-4 text-base text-[#B5B2A8] leading-relaxed">
                  High performance never comes from exhaustion. Check in on your state each day, log quick reflections, and reset tension with guided box breathing between demanding classes.
                </p>
              </div>

              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#D4AF6A]/18 bg-[#090E1C]">
                <img
                  src={ASSETS.wellnessSculpture}
                  alt="Balanced slate stones and smoked glass forms framed by champagne gold arcs"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06080F]/70 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs text-[#E8E4DA]">
                  <span>Daily Equilibrium</span>
                  <span className="font-mono-tabular text-[#D4AF6A]">
                    {moodEntries.length} check-ins logged
                  </span>
                </div>
              </div>
            </div>

            {/* Right interactive wellness tools */}
            <div className="lg:col-span-7 space-y-6">
              {/* Daily Mood Check-in */}
              <form
                onSubmit={handleSubmitMood}
                className="glass-panel rounded-2xl p-6 md:p-8"
              >
                <h3 className="font-display text-2xl font-medium text-[#F4F1EA] mb-1">
                  Daily Mood Check-In
                </h3>
                <p className="text-sm text-[#9C988E] mb-5">
                  Select how you feel right now to tailor your pace for the next block.
                </p>

                <div className="flex flex-wrap gap-2 mb-5">
                  {MOODS.map((m) => (
                    <button
                      key={m.label}
                      type="button"
                      onClick={() => setSelectedMood(m.label)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors whitespace-nowrap shrink-0 ${
                        selectedMood === m.label
                          ? "bg-[#D4AF6A] text-[#06080F] border-[#D4AF6A]"
                          : "bg-[#090E1C]/65 text-[#B5B2A8] border-white/10 hover:border-[#D4AF6A]/40 hover:text-[#F4F1EA]"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <p className="text-xs text-[#D4AF6A] mb-3">
                  {MOODS.find((m) => m.label === selectedMood)?.cue}
                </p>

                <div className="flex flex-col sm:flex-row gap-3">
                  <label htmlFor="mood-note" className="sr-only">
                    Optional reflection note
                  </label>
                  <input
                    id="mood-note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Optional note: what is shaping your energy today?"
                    className="flex-1 rounded-lg bg-[#090E1C] border border-[#D4AF6A]/20 px-4 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#7E7B73] focus:outline-none focus:border-[#D4AF6A]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-5 py-2.5 text-sm font-semibold text-[#06080F] hover:bg-[#E7CCA0] transition-colors whitespace-nowrap shrink-0"
                  >
                    {savedFeedback ? (
                      <>
                        <Check className="h-4 w-4" />
                        Logged
                      </>
                    ) : (
                      "Log Check-In"
                    )}
                  </button>
                </div>

                {moodEntries.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-white/8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#9C988E]">
                    <span>Recent:</span>
                    {moodEntries.slice(0, 3).map((entry) => (
                      <span key={entry.id} className="text-[#D9D5CA]">
                        {entry.mood}
                        <span className="text-[#7E7B73]"> · {entry.dateLabel}</span>
                      </span>
                    ))}
                  </div>
                )}
              </form>

              {/* Guided 4-4-4-4 Box Breathing */}
              <div className="glass-panel rounded-2xl p-6 md:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                  <div className="relative h-24 w-24 shrink-0 flex items-center justify-center">
                    <div
                      className={`h-20 w-20 rounded-full border border-[#D4AF6A]/55 bg-[#D4AF6A]/10 transition-transform duration-[3800ms] ease-in-out flex items-center justify-center ${
                        breathingActive ? currentPhase.scale : "scale-95"
                      }`}
                    >
                      <span className="font-mono-tabular text-2xl font-medium text-[#E7CCA0]">
                        {breathingActive ? phaseTick : "4"}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display text-2xl font-medium text-[#F4F1EA]">
                      Box Breathing Reset
                    </h3>
                    <p className="mt-1 text-sm text-[#B5B2A8]">
                      {breathingActive
                        ? `${currentPhase.label} (${phaseTick}s)`
                        : "A calm 4-4-4-4 breathing cadence to settle pre-exam tension."}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setBreathingActive((active) => {
                      if (!active) {
                        setPhaseIdx(0);
                        setPhaseTick(4);
                      }
                      return !active;
                    });
                  }}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#D4AF6A]/45 px-5 py-2.5 text-sm font-medium text-[#E7CCA0] hover:bg-[#D4AF6A]/12 transition-colors whitespace-nowrap shrink-0"
                >
                  {breathingActive ? (
                    <>
                      <Pause className="h-4 w-4" />
                      Stop
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      Begin Exercise
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
