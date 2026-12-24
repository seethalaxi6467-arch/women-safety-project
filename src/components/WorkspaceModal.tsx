import { useEffect, useState } from "react";
import { X, Plus, Trash2, Check, Award, BookOpen, Target } from "lucide-react";
import type { AcademicGoal, DrawerView, SmartNote } from "../types";
import { SUBJECT_OPTIONS } from "../data/mindmateData";

interface AchievementItem {
  id: string;
  title: string;
  detail: string;
  unlocked: boolean;
}

interface WorkspaceModalProps {
  view: DrawerView;
  onClose: () => void;
  onSwitchView: (view: Exclude<DrawerView, null>) => void;
  notes: SmartNote[];
  onAddNote: (title: string, subject: string, content: string) => void;
  onDeleteNote: (id: string) => void;
  goals: AcademicGoal[];
  onAddGoal: (title: string, target: string) => void;
  onUpdateGoalProgress: (id: string, delta: number) => void;
  onToggleGoal: (id: string) => void;
  onDeleteGoal: (id: string) => void;
  achievements: AchievementItem[];
}

export function WorkspaceModal({
  view,
  onClose,
  onSwitchView,
  notes,
  onAddNote,
  onDeleteNote,
  goals,
  onAddGoal,
  onUpdateGoalProgress,
  onToggleGoal,
  onDeleteGoal,
  achievements,
}: WorkspaceModalProps) {
  const [noteTitle, setNoteTitle] = useState("");
  const [noteSubject, setNoteSubject] = useState(SUBJECT_OPTIONS[0]);
  const [noteContent, setNoteContent] = useState("");

  const [goalTitle, setGoalTitle] = useState("");
  const [goalTarget, setGoalTarget] = useState("");

  useEffect(() => {
    if (!view) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, onClose]);

  if (!view) return null;

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#04060B]/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="MINDMATE workspace drawer"
    >
      <div className="flex-1" onClick={onClose} aria-hidden="true" />
      <div className="w-full max-w-lg bg-[#080C18] border-l border-[#D4AF6A]/22 h-full flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-white/8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#06080F] border border-white/6">
            <button
              type="button"
              onClick={() => onSwitchView("notes")}
              className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                view === "notes"
                  ? "bg-[#D4AF6A] text-[#06080F]"
                  : "text-[#B5B2A8] hover:text-[#F4F1EA]"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Notes
            </button>
            <button
              type="button"
              onClick={() => onSwitchView("goals")}
              className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                view === "goals"
                  ? "bg-[#D4AF6A] text-[#06080F]"
                  : "text-[#B5B2A8] hover:text-[#F4F1EA]"
              }`}
            >
              <Target className="h-3.5 w-3.5" />
              Goals
            </button>
            <button
              type="button"
              onClick={() => onSwitchView("achievements")}
              className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                view === "achievements"
                  ? "bg-[#D4AF6A] text-[#06080F]"
                  : "text-[#B5B2A8] hover:text-[#F4F1EA]"
              }`}
            >
              <Award className="h-3.5 w-3.5" />
              Milestones
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-9 w-9 rounded-md border border-white/10 inline-flex items-center justify-center text-[#B5B2A8] hover:text-[#F4F1EA] hover:border-[#D4AF6A]/40 transition-colors"
            aria-label="Close drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto subtle-scroll p-6 space-y-6">
          {view === "notes" && (
            <>
              <div>
                <h3 className="font-display text-3xl font-medium text-[#F4F1EA]">
                  Smart Notes
                </h3>
                <p className="mt-1 text-sm text-[#9C988E]">
                  Your personal archive and saved AI Learning Studio explanations.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!noteTitle.trim() || !noteContent.trim()) return;
                  onAddNote(noteTitle.trim(), noteSubject, noteContent.trim());
                  setNoteTitle("");
                  setNoteContent("");
                }}
                className="space-y-3 rounded-xl border border-[#D4AF6A]/18 bg-[#0B1224]/60 p-4"
              >
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note title"
                  className="w-full rounded-lg bg-[#06080F] border border-white/10 px-3.5 py-2 text-sm text-[#F4F1EA] placeholder:text-[#7E7B73] focus:outline-none focus:border-[#D4AF6A]"
                />
                <select
                  value={noteSubject}
                  onChange={(e) => setNoteSubject(e.target.value)}
                  className="w-full rounded-lg bg-[#06080F] border border-white/10 px-3.5 py-2 text-sm text-[#F4F1EA] focus:outline-none focus:border-[#D4AF6A]"
                >
                  {SUBJECT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#06080F]">
                      {opt}
                    </option>
                  ))}
                </select>
                <textarea
                  rows={3}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Write key takeaways, formulas, or reading reflections..."
                  className="w-full rounded-lg bg-[#06080F] border border-white/10 px-3.5 py-2 text-sm text-[#F4F1EA] placeholder:text-[#7E7B73] focus:outline-none focus:border-[#D4AF6A] resize-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF6A] px-4 py-2 text-xs font-semibold text-[#06080F] hover:bg-[#E7CCA0] transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Save Note
                </button>
              </form>

              <div className="space-y-4">
                {notes.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl border border-white/8 bg-[#0B1224]/45 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-medium text-[#F4F1EA]">
                          {n.title}
                        </div>
                        <div className="mt-0.5 text-xs text-[#9C988E]">
                          {n.subject} · {n.createdAt}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(n.id)}
                        className="p-1.5 text-[#7E7B73] hover:text-[#F4F1EA] transition-colors"
                        aria-label={`Delete note ${n.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-3 text-sm text-[#CFCBC1] leading-relaxed whitespace-pre-wrap">
                      {n.content}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          {view === "goals" && (
            <>
              <div>
                <h3 className="font-display text-3xl font-medium text-[#F4F1EA]">
                  Goal Tracker
                </h3>
                <p className="mt-1 text-sm text-[#9C988E]">
                  Set clear semester milestones and advance progress incrementally.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!goalTitle.trim()) return;
                  onAddGoal(goalTitle.trim(), goalTarget.trim() || "This semester");
                  setGoalTitle("");
                  setGoalTarget("");
                }}
                className="space-y-3 rounded-xl border border-[#D4AF6A]/18 bg-[#0B1224]/60 p-4"
              >
                <input
                  type="text"
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder="New academic goal"
                  className="w-full rounded-lg bg-[#06080F] border border-white/10 px-3.5 py-2 text-sm text-[#F4F1EA] placeholder:text-[#7E7B73] focus:outline-none focus:border-[#D4AF6A]"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(e.target.value)}
                    placeholder="Target timeframe"
                    className="flex-1 rounded-lg bg-[#06080F] border border-white/10 px-3.5 py-2 text-sm text-[#F4F1EA] placeholder:text-[#7E7B73] focus:outline-none focus:border-[#D4AF6A]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF6A] px-4 py-2 text-xs font-semibold text-[#06080F] hover:bg-[#E7CCA0] transition-colors shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </button>
                </div>
              </form>

              <div className="space-y-4">
                {goals.map((g) => (
                  <div
                    key={g.id}
                    className="rounded-xl border border-white/8 bg-[#0B1224]/45 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onToggleGoal(g.id)}
                        className="flex items-start gap-3 text-left flex-1"
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                            g.completed
                              ? "bg-[#D4AF6A] border-[#D4AF6A] text-[#06080F]"
                              : "border-[#D4AF6A]/45"
                          }`}
                        >
                          {g.completed && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                        </span>
                        <div>
                          <div
                            className={`text-sm font-medium ${
                              g.completed ? "line-through text-[#7E7B73]" : "text-[#F4F1EA]"
                            }`}
                          >
                            {g.title}
                          </div>
                          <div className="text-xs text-[#9C988E] mt-0.5">{g.target}</div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteGoal(g.id)}
                        className="p-1.5 text-[#7E7B73] hover:text-[#F4F1EA]"
                        aria-label={`Delete goal ${g.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-[#B5B2A8] font-mono-tabular">
                        <span>Progress</span>
                        <span>{g.progress}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-white/8 overflow-hidden">
                        <div
                          style={{ width: `${g.progress}%` }}
                          className="h-full rounded-full bg-[#D4AF6A] transition-all duration-300"
                        />
                      </div>
                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onUpdateGoalProgress(g.id, -10)}
                          className="px-2 py-0.5 text-xs rounded border border-white/10 text-[#B5B2A8] hover:text-[#F4F1EA]"
                        >
                          -10%
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateGoalProgress(g.id, 10)}
                          className="px-2 py-0.5 text-xs rounded border border-[#D4AF6A]/35 text-[#E7CCA0] hover:bg-[#D4AF6A]/10"
                        >
                          +10%
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {view === "achievements" && (
            <>
              <div>
                <h3 className="font-display text-3xl font-medium text-[#F4F1EA]">
                  Achievement Center
                </h3>
                <p className="mt-1 text-sm text-[#9C988E]">
                  {unlockedCount} of {achievements.length} milestones earned from your live study actions.
                </p>
              </div>

              <div className="space-y-3">
                {achievements.map((a) => (
                  <div
                    key={a.id}
                    className={`rounded-xl border p-4 flex items-start gap-4 ${
                      a.unlocked
                        ? "border-[#D4AF6A]/50 bg-[#D4AF6A]/10"
                        : "border-white/8 bg-[#0B1224]/40 opacity-70"
                    }`}
                  >
                    <div
                      className={`h-9 w-9 shrink-0 rounded-lg flex items-center justify-center border ${
                        a.unlocked
                          ? "border-[#D4AF6A] bg-[#D4AF6A] text-[#06080F]"
                          : "border-white/15 text-[#7E7B73]"
                      }`}
                    >
                      <Award className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-[#F4F1EA]">
                        {a.title}
                      </div>
                      <div className="mt-0.5 text-xs text-[#B5B2A8]">
                        {a.detail}
                      </div>
                      <div className="mt-1.5 text-[11px] font-medium text-[#D4AF6A]">
                        {a.unlocked ? "Unlocked" : "In progress"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
