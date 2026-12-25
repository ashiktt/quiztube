'use client';

import React from 'react';
import {
  ArrowRight,
  PlaySquare,
  GraduationCap,
  MessageSquareText,
  CalendarClock,
  FolderOpen,
  Clock,
  CheckCircle2,
  FileDown,
  BookOpen,
  Check,
  Minus,
} from 'lucide-react';
import {
  LectureStudySet,
  StudentUser,
  UniversitySolvedExam,
  TutorConversation,
  UserUsageSummary,
} from '@/types';
import { SUBSCRIPTION_ENABLED } from '@/config/subscription';

interface WorkspaceOverviewProps {
  currentUser: StudentUser | null;
  savedSets: LectureStudySet[];
  savedExams: UniversitySolvedExam[];
  savedTutorConversations: TutorConversation[];
  usageSummary: UserUsageSummary | null;
  isPro: boolean;
  onSwitchMode: (mode: 'youtube' | 'examSolver' | 'tutor' | 'copilot') => void;
  onOpenLibrary: () => void;
  onOpenAuthModal: () => void;
  onOpenUpgradeModal: () => void;
  onSelectStudySet: (set: LectureStudySet) => void;
  onSelectExam: (exam: UniversitySolvedExam) => void;
  onSelectTutorConversation: (conv: TutorConversation) => void;
  onLoadSample: () => void;
  children?: React.ReactNode; // Quiz Maker input module sits cleanly in the workspace
}

const TOOL_ROWS: {
  id: 'examSolver' | 'tutor' | 'copilot';
  label: string;
  description: string;
  meta: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'examSolver',
    label: 'Question Solver',
    description:
      'Upload exam PDFs or images and generate mark-scaled model answers (2, 5, 10, 15 M) with diagrams and exportable booklets.',
    meta: 'PDF & Image input',
    icon: GraduationCap,
  },
  {
    id: 'tutor',
    label: 'AI Tutor',
    description:
      'Step-by-step academic tutoring grounded in your missed quiz questions, lecture notes, and solved exam papers.',
    meta: 'Socratic & Direct modes',
    icon: MessageSquareText,
  },
  {
    id: 'copilot',
    label: 'Study Planner',
    description:
      'Parse notices, timetables, and syllabi into structured events, study tasks, and scheduled reminders.',
    meta: 'Structured scheduling',
    icon: CalendarClock,
  },
];

export function WorkspaceOverview({
  currentUser,
  savedSets,
  savedExams,
  savedTutorConversations,
  usageSummary,
  isPro,
  onSwitchMode,
  onOpenLibrary,
  onOpenAuthModal,
  onOpenUpgradeModal,
  onSelectStudySet,
  onSelectExam,
  onSelectTutorConversation,
  onLoadSample,
  children,
}: WorkspaceOverviewProps) {
  const isAdmin = Boolean(currentUser?.isAdmin || usageSummary?.isAdmin);
  const quizUsed = usageSummary?.quizAiUsed ?? 0;
  const quizLimit = usageSummary?.quizAiLimit ?? (isAdmin ? 1000 : isPro ? 100 : 2);
  const solverUsed = usageSummary?.questionSolverUsed ?? 0;
  const solverLimit = usageSummary?.questionSolverLimit ?? (isAdmin ? 1000 : isPro ? 100 : 2);

  // Merge real recent activity from user's saved study sets, exams, and tutor conversations
  type ActivityItem = {
    id: string;
    kind: 'Quiz' | 'Exam' | 'Tutor';
    title: string;
    subtitle: string;
    date: Date;
    onOpen: () => void;
  };

  const recentActivity: ActivityItem[] = [
    ...savedSets.map(set => ({
      id: `set_${set.id}`,
      kind: 'Quiz' as const,
      title: set.videoTitle,
      subtitle: `${set.questions.length} questions · ${set.difficulty}`,
      date: set.createdAt ? new Date(set.createdAt) : new Date(0),
      onOpen: () => onSelectStudySet(set),
    })),
    ...savedExams.map(exam => ({
      id: `exam_${exam.id}`,
      kind: 'Exam' as const,
      title: exam.subject,
      subtitle: `${exam.solutions.length} solved · ${exam.totalMarks} marks`,
      date: exam.createdAt ? new Date(exam.createdAt) : new Date(0),
      onOpen: () => onSelectExam(exam),
    })),
    ...savedTutorConversations.map(conv => ({
      id: `tutor_${conv.id}`,
      kind: 'Tutor' as const,
      title: conv.title,
      subtitle: `${conv.messages.length} messages · ${conv.learningMode === 'socratic' ? 'Socratic' : 'Direct'}`,
      date: conv.updatedAt
        ? new Date(conv.updatedAt)
        : conv.createdAt
        ? new Date(conv.createdAt)
        : new Date(0),
      onOpen: () => onSelectTutorConversation(conv),
    })),
  ]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 5);

  const quizPct = Math.min(100, Math.round((quizUsed / Math.max(1, quizLimit)) * 100));
  const solverPct = Math.min(100, Math.round((solverUsed / Math.max(1, solverLimit)) * 100));

  const formatShortDate = (date: Date) => {
    if (Number.isNaN(date.getTime()) || date.getTime() === 0) return '';
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  return (
    <div className="space-y-12">
      {/* ================================================================= */}
      {/* 1. HERO — Product-focused, restrained, asymmetrical split         */}
      {/* ================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start pt-2 lg:pt-6">
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
              Academic Study Platform
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] leading-[1.15] text-[var(--text-primary)]">
              Turn lectures and past papers into structured exam prep.
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-xl">
              Generate timestamp-linked quizzes and formula cheatsheets from YouTube lectures, solve mark-scaled university questions from PDFs, and review concepts with a grounded AI tutor.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#quiz-maker"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)] rounded-lg transition-colors"
            >
              <span>Create a study set</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-default)] rounded-lg transition-colors"
            >
              <PlaySquare className="w-4 h-4 text-[var(--text-muted)]" />
              <span>Open sample lecture</span>
            </button>
          </div>

          {/* Concise capability list — no decorative icon boxes */}
          <dl className="grid grid-cols-3 gap-4 pt-4 border-t border-[var(--border-default)] text-xs">
            <div>
              <dt className="text-[var(--text-muted)]">Quiz sync</dt>
              <dd className="font-medium text-[var(--text-primary)] mt-0.5">Exact timestamps</dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">Exam depth</dt>
              <dd className="font-medium text-[var(--text-primary)] mt-0.5">2, 5, 10, 15 marks</dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">Export formats</dt>
              <dd className="font-medium text-[var(--text-primary)] mt-0.5">PDF, Anki, Markdown</dd>
            </div>
          </dl>
        </div>

        {/* Right: Realistic Product Interface Preview */}
        <div className="lg:col-span-6">
          <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl overflow-hidden">
            {/* Mock workspace chrome */}
            <div className="px-4 py-2.5 bg-[var(--bg-subtle)] border-b border-[var(--border-default)] flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-medium text-[var(--text-primary)] truncate">
                  MIT 6.S191 · Deep Learning
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-medium bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)] rounded-md shrink-0">
                  Medium
                </span>
              </div>
              <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums shrink-0">
                Q 04 / 10
              </span>
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[var(--text-muted)] font-medium uppercase tracking-wide">
                    Backpropagation
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[var(--accent-text)]">
                    <Clock className="w-3 h-3" />
                    18:42
                  </span>
                </div>
                <p className="text-sm font-medium text-[var(--text-primary)] leading-snug">
                  Why does applying the chain rule from output to input layers prevent redundant gradient computation?
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="px-3 py-2.5 rounded-lg border border-[var(--border-default)] text-[var(--text-secondary)] flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-[var(--bg-subtle)] text-[var(--text-muted)] font-mono text-[11px] flex items-center justify-center shrink-0">
                    A
                  </span>
                  <span>It removes the need for activation functions.</span>
                </div>
                <div className="px-3 py-2.5 rounded-lg border border-[var(--success-border)] bg-[var(--success-soft)] text-[var(--text-primary)] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-md bg-[var(--success)] text-white font-mono text-[11px] flex items-center justify-center shrink-0">
                      B
                    </span>
                    <span className="font-medium">
                      Intermediate upstream derivatives are cached and reused across weights.
                    </span>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />
                </div>
                <div className="px-3 py-2.5 rounded-lg border border-[var(--border-default)] text-[var(--text-secondary)] flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-[var(--bg-subtle)] text-[var(--text-muted)] font-mono text-[11px] flex items-center justify-center shrink-0">
                    C
                  </span>
                  <span>It converts non-convex loss surfaces into convex objectives.</span>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--border-default)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                <span className="font-mono">∇L = (∂L/∂y) · (∂y/∂z) · (∂z/∂w)</span>
                <span className="inline-flex items-center gap-1 text-[var(--accent-text)] font-medium">
                  <FileDown className="w-3.5 h-3.5" />
                  Export PDF
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. QUIZ MAKER INPUT WORKSPACE                                     */}
      {/* ================================================================= */}
      <section id="quiz-maker" className="scroll-mt-20">
        {children}
      </section>

      {/* ================================================================= */}
      {/* 3. STUDY DASHBOARD OVERVIEW — Usage, Activity & Tool Directory    */}
      {/* ================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-[var(--border-default)]">
        {/* Left: Workspace stats + recent activity */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                {currentUser ? 'Study overview' : 'Your workspace'}
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {currentUser
                  ? 'Recent sessions and daily generation usage (resets 12:00 AM IST).'
                  : 'Sign in to sync quizzes, solved exams, and tutor history across devices.'}
              </p>
            </div>
            <button
              type="button"
              onClick={currentUser ? onOpenLibrary : onOpenAuthModal}
              className="text-xs font-medium text-[var(--accent-text)] hover:underline shrink-0"
            >
              {currentUser ? 'Open library' : 'Sign in'}
            </button>
          </div>

          {/* Usage & Library summary strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl">
              <span className="text-xs text-[var(--text-muted)]">Study sets</span>
              <p className="text-2xl font-semibold tabular-nums text-[var(--text-primary)] mt-1">
                {savedSets.length}
              </p>
            </div>
            <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl">
              <span className="text-xs text-[var(--text-muted)]">Solved exams</span>
              <p className="text-2xl font-semibold tabular-nums text-[var(--text-primary)] mt-1">
                {savedExams.length}
              </p>
            </div>
            <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl">
              <span className="text-xs text-[var(--text-muted)]">Quiz quota</span>
              <p className="text-lg font-semibold tabular-nums text-[var(--text-primary)] mt-1.5">
                {isAdmin ? 'Admin' : `${quizUsed} / ${quizLimit}`}
              </p>
              <div className="w-full h-1 bg-[var(--bg-subtle)] rounded-full overflow-hidden mt-2">
                <div
                  className="h-full bg-[var(--accent)] transition-all"
                  style={{ width: `${isAdmin ? 12 : quizPct}%` }}
                />
              </div>
            </div>
            <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl">
              <span className="text-xs text-[var(--text-muted)]">Solver quota</span>
              <p className="text-lg font-semibold tabular-nums text-[var(--text-primary)] mt-1.5">
                {isAdmin ? 'Admin' : `${solverUsed} / ${solverLimit}`}
              </p>
              <div className="w-full h-1 bg-[var(--bg-subtle)] rounded-full overflow-hidden mt-2">
                <div
                  className="h-full bg-[var(--accent)] transition-all"
                  style={{ width: `${isAdmin ? 12 : solverPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Recent Activity Table / Empty State */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-default)] flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Recent activity
              </h3>
              <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                {savedSets.length + savedExams.length + savedTutorConversations.length} total saved
              </span>
            </div>

            {recentActivity.length === 0 ? (
              <div className="px-4 py-8 text-center space-y-2">
                <BookOpen className="w-5 h-5 text-[var(--text-muted)] mx-auto" />
                <p className="text-sm font-medium text-[var(--text-primary)]">No activity yet</p>
                <p className="text-xs text-[var(--text-muted)]">
                  Generate a quiz above or open the sample lecture to populate your workspace.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[var(--border-default)]">
                {recentActivity.map(item => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={item.onOpen}
                      className="w-full px-4 py-3 flex items-center justify-between gap-4 hover:bg-[var(--bg-subtle)] transition-colors text-left"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="px-1.5 py-0.5 text-[10px] font-medium bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-default)] rounded-md shrink-0">
                            {item.kind}
                          </span>
                          <span className="text-sm font-medium text-[var(--text-primary)] truncate">
                            {item.title}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-muted)] truncate pl-0.5">
                          {item.subtitle}
                        </p>
                      </div>
                      <span className="text-xs text-[var(--text-muted)] tabular-nums shrink-0">
                        {formatShortDate(item.date)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Right: Stacked Academic Tool Directory (replaces repetitive 3-col rainbow grid) */}
        <div className="lg:col-span-5 space-y-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
              Academic tools
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Switch between modules with your study context preserved.
            </p>
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl divide-y divide-[var(--border-default)]">
            {TOOL_ROWS.map(({ id, label, description, meta, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => onSwitchMode(id)}
                className="w-full p-4 flex items-start justify-between gap-4 hover:bg-[var(--bg-subtle)] transition-colors text-left group"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="p-2 rounded-lg bg-[var(--bg-subtle)] text-[var(--text-secondary)] group-hover:bg-[var(--accent-soft)] group-hover:text-[var(--accent-text)] transition-colors shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">{label}</h3>
                      <span className="text-[11px] text-[var(--text-muted)]">{meta}</span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {description}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-text)] shrink-0 mt-1 transition-colors" />
              </button>
            ))}

            <button
              type="button"
              onClick={onOpenLibrary}
              className="w-full p-4 flex items-center justify-between gap-4 hover:bg-[var(--bg-subtle)] transition-colors text-left group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-[var(--bg-subtle)] text-[var(--text-secondary)] group-hover:bg-[var(--accent-soft)] group-hover:text-[var(--accent-text)] transition-colors shrink-0">
                  <FolderOpen className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">Study Library</h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Browse saved quizzes, exams, chats &amp; JSON backups
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-text)] shrink-0 transition-colors" />
            </button>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. PLANS & LIMITS — Exact existing quotas, zero fake features     */}
      {/* ================================================================= */}
      <section className="pt-8 border-t border-[var(--border-default)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
              Plans &amp; daily limits
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Accurate limits enforced server-side in Asia/Kolkata timezone (resets daily at 12:00 AM IST).
            </p>
          </div>
          {!SUBSCRIPTION_ENABLED && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)] rounded-md w-fit">
              <Check className="w-3.5 h-3.5" />
              Billing paused — AI Tutor open to all students
            </span>
          )}
        </div>

        <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[520px]">
            <thead>
              <tr className="border-b border-[var(--border-default)] bg-[var(--bg-subtle)]">
                <th className="py-3.5 px-5 font-medium text-[var(--text-muted)] w-1/2">Capability</th>
                <th className="py-3.5 px-5 font-semibold text-[var(--text-primary)]">
                  Free
                  <span className="block text-xs font-normal text-[var(--text-muted)] tabular-nums">
                    ₹0 / month
                  </span>
                </th>
                <th className="py-3.5 px-5 font-semibold text-[var(--text-primary)]">
                  Pro
                  <span className="block text-xs font-normal text-[var(--accent-text)] tabular-nums">
                    ₹149 / 30 days
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)] text-xs sm:text-[13px]">
              <tr>
                <td className="py-3 px-5 text-[var(--text-secondary)]">
                  YouTube Quiz Maker generations
                </td>
                <td className="py-3 px-5 text-[var(--text-primary)] tabular-nums">2 / day</td>
                <td className="py-3 px-5 font-medium text-[var(--text-primary)] tabular-nums">
                  100 / day
                </td>
              </tr>
              <tr>
                <td className="py-3 px-5 text-[var(--text-secondary)]">
                  University Question Solver generations
                </td>
                <td className="py-3 px-5 text-[var(--text-primary)] tabular-nums">2 / day</td>
                <td className="py-3 px-5 font-medium text-[var(--text-primary)] tabular-nums">
                  100 / day
                </td>
              </tr>
              <tr>
                <td className="py-3 px-5 text-[var(--text-secondary)]">
                  Interactive AI Tutor (Socratic &amp; Direct)
                </td>
                <td className="py-3 px-5 text-[var(--text-muted)]">
                  {SUBSCRIPTION_ENABLED ? (
                    <span className="inline-flex items-center gap-1">
                      <Minus className="w-3.5 h-3.5" />
                      Pro only
                    </span>
                  ) : (
                    <span className="text-[var(--accent-text)] font-medium">Open during pause</span>
                  )}
                </td>
                <td className="py-3 px-5 font-medium text-[var(--text-primary)]">
                  <span className="inline-flex items-center gap-1.5 text-[var(--success)]">
                    <Check className="w-3.5 h-3.5" />
                    Included
                  </span>
                </td>
              </tr>
              <tr>
                <td className="py-3 px-5 text-[var(--text-secondary)]">
                  Cheatsheets, Mermaid diagrams &amp; PDF / Anki export
                </td>
                <td className="py-3 px-5 text-[var(--text-primary)]">
                  <span className="inline-flex items-center gap-1.5 text-[var(--success)]">
                    <Check className="w-3.5 h-3.5" />
                    Included
                  </span>
                </td>
                <td className="py-3 px-5 font-medium text-[var(--text-primary)]">
                  <span className="inline-flex items-center gap-1.5 text-[var(--success)]">
                    <Check className="w-3.5 h-3.5" />
                    Included
                  </span>
                </td>
              </tr>
              <tr>
                <td className="py-3 px-5 text-[var(--text-secondary)]">
                  Cross-device library sync &amp; JSON backup
                </td>
                <td className="py-3 px-5 text-[var(--text-primary)]">
                  <span className="inline-flex items-center gap-1.5 text-[var(--success)]">
                    <Check className="w-3.5 h-3.5" />
                    Included
                  </span>
                </td>
                <td className="py-3 px-5 font-medium text-[var(--text-primary)]">
                  <span className="inline-flex items-center gap-1.5 text-[var(--success)]">
                    <Check className="w-3.5 h-3.5" />
                    Included
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {SUBSCRIPTION_ENABLED && !isPro && (
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={onOpenUpgradeModal}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)] rounded-lg transition-colors"
            >
              <span>Upgrade to Pro · ₹149 / 30 days</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
