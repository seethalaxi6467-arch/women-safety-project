import { useState, useRef, useEffect } from "react";
import { ArrowUp, BookmarkPlus, Check, RotateCcw, Loader2, AlertCircle } from "lucide-react";
import type { AIMessage, StudioMode } from "../types";
import { SUBJECT_OPTIONS, SUGGESTED_PROMPTS } from "../data/mindmateData";
import { Reveal } from "./Reveal";

interface LearningStudioProps {
  messages: AIMessage[];
  setMessages: (value: AIMessage[] | ((prev: AIMessage[]) => AIMessage[])) => void;
  onSaveNote: (title: string, subject: string, content: string) => void;
  onQuestionAsked: () => void;
}

const MODES: { id: StudioMode; label: string }[] = [
  { id: "explain", label: "Explain" },
  { id: "steps", label: "Step-by-Step" },
  { id: "quiz", label: "Quiz Me" },
  { id: "summarize", label: "Summarize" },
];

export function LearningStudio({
  messages,
  setMessages,
  onSaveNote,
  onQuestionAsked,
}: LearningStudioProps) {
  const [prompt, setPrompt] = useState("");
  const [mode, setMode] = useState<StudioMode>("explain");
  const [subject, setSubject] = useState(SUBJECT_OPTIONS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current && messages.length > 0) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const submitQuestion = async (override?: {
    text: string;
    mode: StudioMode;
    subject: string;
  }) => {
    const questionText = (override ? override.text : prompt).trim();
    const activeMode = override ? override.mode : mode;
    const activeSubject = override ? override.subject : subject;

    if (!questionText || loading) return;

    setError(null);
    if (!override) setPrompt("");
    setMode(activeMode);
    setSubject(activeSubject);

    const userMsg: AIMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: questionText,
      mode: activeMode,
      subject: activeSubject,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setLoading(true);
    onQuestionAsked();

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: questionText,
          mode: activeMode,
          subject: activeSubject,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = (await response.json()) as { answer?: string; error?: string };

      if (!response.ok || !data.answer) {
        setError(data.error || "Unable to generate a response right now. Please try again.");
        return;
      }

      const assistantMsg: AIMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: data.answer,
        mode: activeMode,
        subject: activeSubject,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setError("Could not reach the learning studio server. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = (msg: AIMessage, index: number) => {
    const prevUser = messages[index - 1];
    const title = prevUser?.text
      ? prevUser.text.slice(0, 56) + (prevUser.text.length > 56 ? "..." : "")
      : `${msg.subject || "Study"} Note`;
    onSaveNote(title, msg.subject || subject, msg.text);
    setSavedId(msg.id);
    window.setTimeout(() => setSavedId((curr) => (curr === msg.id ? null : curr)), 2200);
  };

  const handleReset = () => {
    setMessages([]);
    setError(null);
    setPrompt("");
  };

  return (
    <section id="studio" className="scroll-mt-24 py-24 md:py-32">
      <div className="mx-auto max-w-[1240px] px-6 md:px-10">
        <Reveal>
          <div className="max-w-2xl mb-14">
            <p className="text-sm font-medium text-[#D4AF6A] mb-3">
              05. AI Learning Studio
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tight text-[#F4F1EA] leading-[1.08] [text-wrap:balance]">
              Ask deeply. Reason step by step.
            </h2>
            <p className="mt-4 text-base md:text-lg text-[#B5B2A8] leading-relaxed">
              Work through difficult coursework with structured explanations, active-recall quizzes, or concise study summaries—then save any insight directly to Smart Notes.
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={100}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left guidance panel */}
            <div className="lg:col-span-4 glass-panel rounded-2xl p-6 md:p-8 flex flex-col justify-between gap-8">
              <div className="space-y-6">
                <div>
                  <label
                    htmlFor="studio-subject"
                    className="block text-sm font-medium text-[#E8E4DA] mb-2.5"
                  >
                    Academic Subject
                  </label>
                  <select
                    id="studio-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full rounded-lg bg-[#090E1C] border border-[#D4AF6A]/20 px-4 py-2.5 text-sm text-[#F4F1EA] focus:outline-none focus:border-[#D4AF6A] transition-colors"
                  >
                    {SUBJECT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt} className="bg-[#090E1C] text-[#F4F1EA]">
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <p className="text-sm font-medium text-[#E8E4DA] mb-2.5">
                    Try a Study Prompt
                  </p>
                  <div className="space-y-2.5">
                    {SUGGESTED_PROMPTS.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        disabled={loading}
                        onClick={() =>
                          submitQuestion({
                            text: item.prompt,
                            mode: item.mode,
                            subject: item.subject,
                          })
                        }
                        className="w-full text-left rounded-xl border border-white/8 bg-[#090E1C]/60 px-4 py-3 hover:border-[#D4AF6A]/40 hover:bg-[#101933]/70 transition-all disabled:opacity-50"
                      >
                        <div className="text-sm font-medium text-[#F4F1EA]">
                          {item.label}
                        </div>
                        <div className="mt-1 text-xs text-[#9C988E]">
                          {item.subject} · {MODES.find((m) => m.id === item.mode)?.label}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/8 flex items-center justify-between text-xs text-[#9C988E]">
                <span>Responses save straight to your archive</span>
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 text-[#D4AF6A] hover:text-[#E7CCA0] transition-colors whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Right interactive studio console */}
            <div className="lg:col-span-8 glass-panel rounded-2xl p-6 md:p-8 flex flex-col min-h-[520px]">
              {/* Mode selector toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/8">
                <div
                  className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#060912]/80 border border-white/6"
                  role="tablist"
                  aria-label="Response mode"
                >
                  {MODES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={mode === item.id}
                      onClick={() => setMode(item.id)}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        mode === item.id
                          ? "bg-[#D4AF6A] text-[#06080F]"
                          : "text-[#B5B2A8] hover:text-[#F4F1EA]"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <span className="text-xs text-[#9C988E] whitespace-nowrap">
                  {subject} · {messages.filter((m) => m.role === "assistant").length} answers
                </span>
              </div>

              {/* Conversation viewport */}
              <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto subtle-scroll py-6 space-y-6 max-h-[380px] pr-1"
              >
                {messages.length === 0 && !loading && !error && (
                  <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center px-4">
                    <p className="font-display text-2xl md:text-3xl text-[#F4F1EA] mb-2">
                      Ready when you are.
                    </p>
                    <p className="max-w-md text-sm text-[#9C988E] leading-relaxed">
                      Enter any concept, equation, coding question, or essay topic below, or select a prompt from the left to begin a live study session.
                    </p>
                  </div>
                )}

                {messages.map((msg, idx) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    <div className="text-xs text-[#9C988E] mb-1.5 px-1">
                      {msg.role === "user"
                        ? `You · ${msg.subject || subject}`
                        : `MINDMATE · ${MODES.find((m) => m.id === msg.mode)?.label || "Mentor"}`}
                    </div>
                    <div
                      className={`max-w-[92%] rounded-xl px-5 py-4 text-sm leading-relaxed whitespace-pre-wrap ${
                        msg.role === "user"
                          ? "bg-[#152242] text-[#F4F1EA] border border-[#D4AF6A]/20"
                          : "bg-[#090E1C]/85 text-[#EAE6DC] border border-white/8"
                      }`}
                    >
                      {msg.text}
                    </div>
                    {msg.role === "assistant" && (
                      <button
                        type="button"
                        onClick={() => handleSave(msg, idx)}
                        className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#D4AF6A] hover:text-[#E7CCA0] transition-colors px-1"
                      >
                        {savedId === msg.id ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Saved to Smart Notes
                          </>
                        ) : (
                          <>
                            <BookmarkPlus className="h-3.5 w-3.5" />
                            Save to Smart Notes
                          </>
                        )}
                      </button>
                    )}
                  </div>
                ))}

                {loading && (
                  <div className="flex items-center gap-3 text-sm text-[#D4AF6A] py-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Drafting a structured explanation...</span>
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-950/25 px-4 py-3.5 text-sm text-[#F4D9A3]"
                  >
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-amber-400" />
                    <span>{error}</span>
                  </div>
                )}
              </div>

              {/* Input form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitQuestion();
                }}
                className="pt-4 border-t border-white/8 flex items-end gap-3"
              >
                <div className="flex-1">
                  <label htmlFor="studio-input" className="sr-only">
                    Ask an academic question
                  </label>
                  <textarea
                    id="studio-input"
                    rows={2}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        submitQuestion();
                      }
                    }}
                    placeholder="Ask a question about calculus, algorithms, macroeconomics, biology, or writing..."
                    className="w-full resize-none rounded-xl bg-[#090E1C] border border-[#D4AF6A]/20 px-4 py-3 text-sm text-[#F4F1EA] placeholder:text-[#7E7B73] focus:outline-none focus:border-[#D4AF6A] transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || !prompt.trim()}
                  className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#D4AF6A] text-[#06080F] hover:bg-[#E7CCA0] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  aria-label="Send question"
                >
                  <ArrowUp className="h-5 w-5" />
                </button>
              </form>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
