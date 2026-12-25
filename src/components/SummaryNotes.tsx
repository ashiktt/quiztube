'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Clock,
  Play,
  ListChecks,
} from 'lucide-react';
import { LectureStudySet } from '@/types';

interface SummaryNotesProps {
  studySet: LectureStudySet;
  onSeekVideo: (seconds: number) => void;
}

export function SummaryNotes({ studySet, onSeekVideo }: SummaryNotesProps) {
  const [copiedTakeaways, setCopiedTakeaways] = useState(false);

  const handleCopyTakeaways = () => {
    const text = studySet.keyTakeaways.map((t, i) => `${i + 1}. ${t}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopiedTakeaways(true);
    setTimeout(() => setCopiedTakeaways(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Synthesis */}
      <section className="p-5 sm:p-6 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[var(--text-muted)]" />
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Lecture summary
          </h2>
        </div>

        <div className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
          {studySet.overallSummary}
        </div>
      </section>

      {/* Key Takeaways */}
      {studySet.keyTakeaways && studySet.keyTakeaways.length > 0 && (
        <section className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[var(--border-default)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ListChecks className="w-4 h-4 text-[var(--text-muted)]" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Key takeaways
              </h3>
            </div>

            <button
              type="button"
              onClick={handleCopyTakeaways}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-subtle)] border border-[var(--border-default)] rounded-md transition-colors"
            >
              {copiedTakeaways ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[var(--success)]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy list</span>
                </>
              )}
            </button>
          </div>

          <ol className="divide-y divide-[var(--border-default)]">
            {studySet.keyTakeaways.map((takeaway, idx) => (
              <li key={idx} className="px-5 py-3.5 flex items-start gap-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                <span className="font-mono text-xs text-[var(--accent-text)] font-medium tabular-nums mt-0.5 shrink-0 w-5">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{takeaway}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Chapters */}
      {studySet.chapters && studySet.chapters.length > 0 && (
        <section className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[var(--border-default)] flex items-center gap-2">
            <Clock className="w-4 h-4 text-[var(--text-muted)]" />
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Synced chapter outline
            </h3>
          </div>

          <div className="divide-y divide-[var(--border-default)]">
            {studySet.chapters.map((chapter, idx) => (
              <div
                key={idx}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[var(--bg-subtle)]/50 transition-colors"
              >
                <div className="space-y-1 flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-[var(--text-primary)]">
                    <span className="font-mono text-xs text-[var(--text-muted)] mr-2 tabular-nums">
                      {idx + 1}.
                    </span>
                    {chapter.title}
                  </h4>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {chapter.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSeekVideo(chapter.timestampSeconds)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-medium text-[var(--accent-text)] bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-md transition-colors shrink-0 self-start sm:self-center"
                >
                  <Play className="w-3 h-3" />
                  <span>{chapter.timestampFormatted}</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
