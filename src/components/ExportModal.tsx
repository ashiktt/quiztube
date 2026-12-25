'use client';

import React, { useState } from 'react';
import {
  X,
  FileText,
  Layers,
  Code2,
  Check,
  Download,
  FileCode2,
} from 'lucide-react';
import { LectureStudySet } from '@/types';
import {
  exportQuizToPdf,
  exportFlashcardsToAnki,
  exportStudyGuideToMarkdown,
} from '@/lib/export';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  studySet: LectureStudySet;
}

export function ExportModal({ isOpen, onClose, studySet }: ExportModalProps) {
  const [copiedJson, setCopiedJson] = useState(false);

  if (!isOpen) return null;

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(studySet, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={e => e.stopPropagation()}
        className="relative w-full max-w-md p-5 sm:p-6 bg-[var(--bg-surface)] border-t sm:border border-[var(--border-default)] rounded-t-2xl sm:rounded-2xl shadow-xl space-y-5 pb-safe"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Export study materials
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Choose a format for printing, spaced repetition, or notes.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-subtle)] transition-colors"
            aria-label="Close export modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="divide-y divide-[var(--border-default)] border border-[var(--border-default)] rounded-xl overflow-hidden">
          <button
            type="button"
            onClick={() => exportQuizToPdf(studySet)}
            className="w-full px-4 py-3.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] flex items-center justify-between gap-3 text-left transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <FileText className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
              <div>
                <h4 className="text-xs sm:text-sm font-medium text-[var(--text-primary)]">
                  Printable assessment (PDF)
                </h4>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Questions with separate answer key and explanations
                </p>
              </div>
            </div>
            <Download className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => exportFlashcardsToAnki(studySet)}
            className="w-full px-4 py-3.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] flex items-center justify-between gap-3 text-left transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Layers className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
              <div>
                <h4 className="text-xs sm:text-sm font-medium text-[var(--text-primary)]">
                  Anki / Quizlet deck (.txt)
                </h4>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Tab-separated flashcards with terms and timestamps
                </p>
              </div>
            </div>
            <Download className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => exportStudyGuideToMarkdown(studySet)}
            className="w-full px-4 py-3.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] flex items-center justify-between gap-3 text-left transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <FileCode2 className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
              <div>
                <h4 className="text-xs sm:text-sm font-medium text-[var(--text-primary)]">
                  Study cheatsheet (.md)
                </h4>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Clean Markdown notes with formulas and Mermaid blocks
                </p>
              </div>
            </div>
            <Download className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          </button>

          <button
            type="button"
            onClick={handleCopyJson}
            className="w-full px-4 py-3.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] flex items-center justify-between gap-3 text-left transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Code2 className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
              <div>
                <h4 className="text-xs sm:text-sm font-medium text-[var(--text-primary)]">
                  Copy raw JSON
                </h4>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Structured study set data for external tools
                </p>
              </div>
            </div>
            {copiedJson ? (
              <Check className="w-4 h-4 text-[var(--success)] shrink-0" />
            ) : (
              <span className="text-[11px] font-medium text-[var(--accent-text)]">Copy</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
