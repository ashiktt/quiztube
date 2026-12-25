'use client';

import React, { useRef, useState } from 'react';
import {
  X,
  Trash2,
  BookOpen,
  ArrowRight,
  FolderOpen,
  Cloud,
  HardDrive,
  Download,
  Upload,
  Lock,
  FileQuestion,
  MessageSquareText,
  PlaySquare,
} from 'lucide-react';
import { LectureStudySet, StudentUser, UniversitySolvedExam, TutorConversation } from '@/types';
import { exportStudyLibraryBackup, importStudyLibraryBackup } from '@/lib/storage';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  savedSets: LectureStudySet[];
  savedExams?: UniversitySolvedExam[];
  savedTutorConversations?: TutorConversation[];
  currentSetId?: string;
  isCloudConnected?: boolean;
  currentUser?: StudentUser | null;
  onOpenAuthModal?: () => void;
  onSelectSet: (set: LectureStudySet) => void;
  onDeleteSet: (id: string) => void;
  onSelectExam?: (exam: UniversitySolvedExam) => void;
  onDeleteExam?: (id: string) => void;
  onSelectTutorConversation?: (conv: TutorConversation) => void;
  onDeleteTutorConversation?: (id: string) => void;
  onRefreshSets?: () => void;
}

export function HistoryDrawer({
  isOpen,
  onClose,
  savedSets,
  savedExams = [],
  savedTutorConversations = [],
  currentSetId,
  isCloudConnected = false,
  currentUser = null,
  onOpenAuthModal,
  onSelectSet,
  onDeleteSet,
  onSelectExam,
  onDeleteExam,
  onSelectTutorConversation,
  onDeleteTutorConversation,
  onRefreshSets,
}: HistoryDrawerProps) {
  const [tab, setTab] = useState<'lectures' | 'exams' | 'tutor'>('lectures');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = event => {
      const content = event.target?.result as string;
      if (content) {
        const res = importStudyLibraryBackup(content);
        if (res.success) {
          alert(`Imported ${res.count} study set(s).`);
          if (onRefreshSets) onRefreshSets();
        } else {
          alert('Invalid backup file format.');
        }
      }
    };
    reader.readAsText(file);
  };

  const totalSaved = savedSets.length + savedExams.length + savedTutorConversations.length;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50" onClick={onClose}>
      <div className="absolute inset-y-0 right-0 max-w-full flex w-full sm:w-auto">
        <div
          role="dialog"
          aria-modal="true"
          onClick={e => e.stopPropagation()}
          className="w-full sm:w-screen sm:max-w-md bg-[var(--bg-surface)] border-l border-[var(--border-default)] shadow-xl flex flex-col pt-safe"
        >
          {/* Header */}
          <div className="px-5 py-4 border-b border-[var(--border-default)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <FolderOpen className="w-5 h-5 text-[var(--accent-text)] shrink-0" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">Study Library</h2>
                  {currentUser && isCloudConnected ? (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium bg-[var(--success-soft)] text-[var(--success)] border border-[var(--success-border)] rounded-md">
                      <Cloud className="w-3 h-3" /> Synced
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium bg-[var(--bg-subtle)] text-[var(--text-muted)] rounded-md">
                      <HardDrive className="w-3 h-3" /> Local
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[var(--text-muted)] truncate tabular-nums">
                  {currentUser ? currentUser.email : `${totalSaved} saved items`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-subtle)] transition-colors"
              aria-label="Close library"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Underline tabs */}
          <div className="px-5 border-b border-[var(--border-default)] flex items-center gap-1 bg-[var(--bg-subtle)]">
            <button
              type="button"
              onClick={() => setTab('lectures')}
              className={`inline-flex items-center gap-1.5 py-2.5 px-3 text-xs font-medium border-b-2 -mb-px tabular-nums transition-colors ${
                tab === 'lectures'
                  ? 'border-[var(--accent)] text-[var(--accent-text)]'
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <PlaySquare className="w-3.5 h-3.5" />
              <span>Quizzes ({savedSets.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('exams')}
              className={`inline-flex items-center gap-1.5 py-2.5 px-3 text-xs font-medium border-b-2 -mb-px tabular-nums transition-colors ${
                tab === 'exams'
                  ? 'border-[var(--accent)] text-[var(--accent-text)]'
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <FileQuestion className="w-3.5 h-3.5" />
              <span>Exams ({savedExams.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('tutor')}
              className={`inline-flex items-center gap-1.5 py-2.5 px-3 text-xs font-medium border-b-2 -mb-px tabular-nums transition-colors ${
                tab === 'tutor'
                  ? 'border-[var(--accent)] text-[var(--accent-text)]'
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <MessageSquareText className="w-3.5 h-3.5" />
              <span>Tutor ({savedTutorConversations.length})</span>
            </button>
          </div>

          {!currentUser && (
            <div className="px-5 py-3 bg-[var(--accent-soft)] border-b border-[var(--accent-border)] flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 min-w-0 text-[var(--text-primary)]">
                <Lock className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
                <span className="truncate">Sign in to sync your library to the cloud.</span>
              </div>
              {onOpenAuthModal && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAuthModal();
                  }}
                  className="px-2.5 py-1 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium rounded-md shrink-0"
                >
                  Sign in
                </button>
              )}
            </div>
          )}

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3 scrollbar-thin">
            {tab === 'lectures' ? (
              savedSets.length === 0 ? (
                <div className="text-center py-14 space-y-2 text-[var(--text-muted)]">
                  <BookOpen className="w-7 h-7 mx-auto opacity-50" />
                  <p className="text-sm font-medium text-[var(--text-primary)]">No saved study sets</p>
                  <p className="text-xs">Generate a quiz from a lecture or notes to save it here.</p>
                </div>
              ) : (
                savedSets.map(set => {
                  const isCurrent = set.id === currentSetId;
                  const latestAttempt = set.attempts?.[0];
                  return (
                    <div
                      key={set.id}
                      className={`p-3.5 rounded-xl border space-y-2.5 ${
                        isCurrent
                          ? 'bg-[var(--accent-soft)] border-[var(--accent-border)]'
                          : 'bg-[var(--bg-inset)] border-[var(--border-default)]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {set.thumbnailUrl ? (
                          <img
                            src={set.thumbnailUrl}
                            alt=""
                            className="w-16 h-11 object-cover rounded-md shrink-0 border border-[var(--border-default)]"
                          />
                        ) : (
                          <div className="w-16 h-11 bg-[var(--bg-subtle)] rounded-md flex items-center justify-center text-[var(--text-muted)] shrink-0">
                            <BookOpen className="w-4 h-4" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0 space-y-0.5">
                          <h4 className="text-xs font-semibold text-[var(--text-primary)] line-clamp-2">
                            {set.videoTitle}
                          </h4>
                          <p className="text-[11px] text-[var(--text-muted)] truncate tabular-nums">
                            {set.difficulty} · {set.questions.length} questions
                            {latestAttempt ? ` · Last ${latestAttempt.percentage}%` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[var(--border-default)] flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectSet(set);
                            onClose();
                          }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)] hover:underline"
                        >
                          <span>{isCurrent ? 'Active' : 'Open study set'}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteSet(set.id)}
                          className="p-1 text-[var(--text-muted)] hover:text-[var(--danger)] rounded-md hover:bg-[var(--danger-soft)] transition-colors"
                          aria-label="Delete study set"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )
            ) : tab === 'exams' ? (
              savedExams.length === 0 ? (
                <div className="text-center py-14 space-y-2 text-[var(--text-muted)]">
                  <FileQuestion className="w-7 h-7 mx-auto opacity-50" />
                  <p className="text-sm font-medium text-[var(--text-primary)]">No solved exams</p>
                  <p className="text-xs">Solve a question paper in Question Solver to store it here.</p>
                </div>
              ) : (
                savedExams.map(exam => (
                  <div
                    key={exam.id}
                    className="p-3.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-inset)] space-y-2.5"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px]">
                        <span className="px-1.5 py-0.5 font-medium bg-[var(--accent-soft)] text-[var(--accent-text)] rounded-md tabular-nums">
                          {exam.totalMarks}M
                        </span>
                        <span className="text-[var(--text-muted)] truncate">{exam.academicLevel}</span>
                      </div>
                      <h4 className="text-xs font-semibold text-[var(--text-primary)] line-clamp-2">
                        {exam.subject}
                      </h4>
                      <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                        {exam.solutions.length} questions · {new Date(exam.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-[var(--border-default)] flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectExam?.(exam);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)] hover:underline"
                      >
                        <span>Open solutions</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteExam?.(exam.id)}
                        className="p-1 text-[var(--text-muted)] hover:text-[var(--danger)] rounded-md hover:bg-[var(--danger-soft)] transition-colors"
                        aria-label="Delete solved exam"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )
            ) : savedTutorConversations.length === 0 ? (
              <div className="text-center py-14 space-y-2 text-[var(--text-muted)]">
                <MessageSquareText className="w-7 h-7 mx-auto opacity-50" />
                <p className="text-sm font-medium text-[var(--text-primary)]">No tutor chats</p>
                <p className="text-xs">Start a conversation in AI Tutor to resume it anytime.</p>
              </div>
            ) : (
              savedTutorConversations.map(conv => (
                <div
                  key={conv.id}
                  className="p-3.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-inset)] space-y-2.5"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)]">
                      <span className="px-1.5 py-0.5 bg-[var(--bg-subtle)] rounded-md capitalize font-medium text-[var(--text-secondary)]">
                        {conv.learningMode || 'socratic'}
                      </span>
                      <span className="tabular-nums">{conv.messages.length} msgs</span>
                    </div>
                    <h4 className="text-xs font-semibold text-[var(--text-primary)] line-clamp-2">
                      {conv.title}
                    </h4>
                  </div>
                  <div className="pt-2 border-t border-[var(--border-default)] flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectTutorConversation?.(conv);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)] hover:underline"
                    >
                      <span>Resume chat</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTutorConversation?.(conv.id)}
                      className="p-1 text-[var(--text-muted)] hover:text-[var(--danger)] rounded-md hover:bg-[var(--danger-soft)] transition-colors"
                      aria-label="Delete tutor chat"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Backup Footer */}
          <div className="px-5 py-3.5 border-t border-[var(--border-default)] bg-[var(--bg-subtle)] flex items-center gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".json"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg hover:bg-[var(--bg-muted)] transition-colors"
            >
              <Upload className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              <span>Import JSON</span>
            </button>
            <button
              type="button"
              onClick={exportStudyLibraryBackup}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg hover:bg-[var(--bg-muted)] transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              <span>Export backup</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
