import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2, VolumeX, CheckCircle2 } from "lucide-react";
import type { DayKey, FocusSessionRecord } from "../types";
import { ASSETS } from "../data/mindmateData";
import { Reveal } from "./Reveal";

interface FocusZoneProps {
  sessions: FocusSessionRecord[];
  onLogSession: (label: string, minutes: number, day: DayKey) => void;
}

const PRESETS = [
  { id: "pomodoro", label: "Focus 25m", minutes: 25 },
  { id: "deep", label: "Deep Work 50m", minutes: 50 },
  { id: "short", label: "Short Break 5m", minutes: 5 },
  { id: "reset", label: "Recovery 15m", minutes: 15 },
];

const JS_DAY_TO_KEY: DayKey[] = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function playCompletionChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.35);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.25);
  } catch {
    // Web Audio not available
  }
}

export function FocusZone({ sessions, onLogSession }: FocusZoneProps) {
  const [presetId, setPresetId] = useState("pomodoro");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessionLabel, setSessionLabel] = useState("Deep Study Session");
  const [soundOn, setSoundOn] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const audioRef = useRef<{ ctx: AudioContext; gain: GainNode } | null>(null);

  const activePreset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
  const totalSeconds = activePreset.minutes * 60;
  const progress = Math.max(0, Math.min(1, 1 - secondsLeft / totalSeconds));

  // Timer tick
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setRunning(false);
          playCompletionChime();
          const dayKey = JS_DAY_TO_KEY[new Date().getDay()];
          onLogSession(sessionLabel.trim() || activePreset.label, activePreset.minutes, dayKey);
          setNotice(`Logged ${activePreset.minutes} focused minutes to your progress.`);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, activePreset, sessionLabel, onLogSession]);

  // Ambient soft brown noise via Web Audio API
  useEffect(() => {
    if (soundOn) {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          data[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = data[i];
          data[i] *= 1.8;
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 360;

        const gain = ctx.createGain();
        gain.gain.value = 0.06;

        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        source.start();
        audioRef.current = { ctx, gain };
      } catch {
        setSoundOn(false);
      }
    } else if (audioRef.current) {
      audioRef.current.ctx.close().catch(() => {});
      audioRef.current = null;
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.ctx.close().catch(() => {});
        audioRef.current = null;
      }
    };
  }, [soundOn]);

  const selectPreset = (id: string) => {
    const found = PRESETS.find((p) => p.id === id);
    if (!found) return;
    setRunning(false);
    setPresetId(id);
    setSecondsLeft(found.minutes * 60);
    setNotice(null);
  };

  const handleLogNow = () => {
    const elapsedMin = Math.max(1, Math.round((totalSeconds - secondsLeft) / 60)) || activePreset.minutes;
    const dayKey = JS_DAY_TO_KEY[new Date().getDay()];
    onLogSession(sessionLabel.trim() || activePreset.label, elapsedMin, dayKey);
    setRunning(false);
    setSecondsLeft(totalSeconds);
    setNotice(`Session saved: ${elapsedMin} minutes added to your focus analytics.`);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const radius = 112;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - progress);
  const totalLoggedMin = sessions.reduce((acc, s) => acc + s.minutes, 0);

  return (
    <section id="focus" className="scroll-mt-24 py-24 md:py-32">
      <div className="mx-auto max-w-[1240px] px-6 md:px-10">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left visual sanctuary column */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-sm font-medium text-[#D4AF6A] mb-3">
                  07. Focus Zone
                </p>
                <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tight text-[#F4F1EA] leading-[1.08] [text-wrap:balance]">
                  Uninterrupted stillness for demanding work.
                </h2>
                <p className="mt-4 text-base text-[#B5B2A8] leading-relaxed">
                  Replace fragmented notifications with calibrated focus intervals, optional warm brown-noise acoustics, and automatic session logging.
                </p>
              </div>

              <div className="relative aspect-square max-w-[380px] rounded-2xl overflow-hidden border border-[#D4AF6A]/18 bg-[#090E1C]">
                <img
                  src={ASSETS.focusSphere}
                  alt="Sculptural obsidian sphere with brushed champagne gold rings inside a calm study room"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover scale-[1.18]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06080F]/75 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-xs text-[#E8E4DA]">
                  <span>Acoustic Brown Noise</span>
                  <span className="font-mono-tabular text-[#D4AF6A]">
                    {totalLoggedMin} total min logged
                  </span>
                </div>
              </div>
            </div>

            {/* Right interactive timer console */}
            <div className="lg:col-span-7 glass-panel rounded-2xl p-6 md:p-10">
              {/* Presets */}
              <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => selectPreset(p.id)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 border ${
                      presetId === p.id
                        ? "bg-[#D4AF6A] text-[#06080F] border-[#D4AF6A]"
                        : "bg-[#090E1C]/65 text-[#B5B2A8] border-white/8 hover:border-[#D4AF6A]/35 hover:text-[#F4F1EA]"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* Circular SVG timer */}
              <div className="flex flex-col items-center justify-center my-4">
                <div className="relative h-[260px] w-[260px] flex items-center justify-center">
                  <svg className="h-full w-full -rotate-90" viewBox="0 0 260 260" aria-hidden="true">
                    <circle
                      cx="130"
                      cy="130"
                      r={radius}
                      fill="none"
                      stroke="rgba(212, 175, 106, 0.14)"
                      strokeWidth="3"
                    />
                    <circle
                      cx="130"
                      cy="130"
                      r={radius}
                      fill="none"
                      stroke="#D4AF6A"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeOffset}
                      className="transition-[stroke-dashoffset] duration-700 ease-linear"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-mono-tabular text-5xl md:text-6xl font-medium tracking-tight text-[#F4F1EA]">
                      {mm}:{ss}
                    </span>
                    <span className="mt-2 text-xs text-[#B5B2A8]">
                      {running ? "Session in progress" : activePreset.label}
                    </span>
                  </div>
                </div>
              </div>

              {/* Session intent input */}
              <div className="max-w-sm mx-auto mt-4 mb-6">
                <label htmlFor="focus-label" className="sr-only">
                  Current focus objective
                </label>
                <input
                  id="focus-label"
                  type="text"
                  value={sessionLabel}
                  onChange={(e) => setSessionLabel(e.target.value)}
                  placeholder="What are you focusing on?"
                  className="w-full text-center rounded-lg bg-[#090E1C]/80 border border-white/10 px-4 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#7E7B73] focus:outline-none focus:border-[#D4AF6A]"
                />
              </div>

              {/* Controls */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setNotice(null);
                    setRunning((r) => !r);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF6A] px-7 py-3 text-sm font-semibold text-[#06080F] hover:bg-[#E7CCA0] transition-colors whitespace-nowrap shrink-0"
                >
                  {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {running ? "Pause" : "Start Focus"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    setSecondsLeft(totalSeconds);
                    setNotice(null);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-[#090E1C]/70 px-4 py-3 text-sm font-medium text-[#E8E4DA] hover:border-[#D4AF6A]/45 transition-colors whitespace-nowrap shrink-0"
                  aria-label="Reset timer"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </button>

                <button
                  type="button"
                  onClick={() => setSoundOn((s) => !s)}
                  className={`inline-flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    soundOn
                      ? "border-[#D4AF6A] bg-[#D4AF6A]/15 text-[#E7CCA0]"
                      : "border-white/12 bg-[#090E1C]/70 text-[#B5B2A8] hover:text-[#F4F1EA]"
                  }`}
                >
                  {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                  {soundOn ? "Audio On" : "Ambient Sound"}
                </button>

                <button
                  type="button"
                  onClick={handleLogNow}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#D4AF6A]/25 px-4 py-3 text-sm font-medium text-[#D4AF6A] hover:bg-[#D4AF6A]/10 transition-colors whitespace-nowrap shrink-0"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Log Session
                </button>
              </div>

              {notice && (
                <p className="mt-5 text-center text-xs text-[#E7CCA0]">{notice}</p>
              )}

              {/* Recent sessions summary */}
              <div className="mt-8 pt-6 border-t border-white/8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#9C988E]">
                <span>
                  Completed sessions:{" "}
                  <strong className="text-[#F4F1EA] font-mono-tabular">
                    {sessions.length}
                  </strong>
                </span>
                {sessions[0] && (
                  <span>
                    Latest: {sessions[0].label} ({sessions[0].minutes}m · {sessions[0].day})
                  </span>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
