'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { SafeMarkdown } from './SafeMarkdown';

interface MistakeAnalysisCardProps {
  data?: {
    studentAnswer?: string;
    correctAnswer?: string;
    whatWentWrong?: string;
    why?: string;
    howToRemember?: string;
  };
}

export function MistakeAnalysisCard({ data }: MistakeAnalysisCardProps) {
  if (!data) return null;

  return (
    <div className="p-4 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-default)] space-y-4">
      <div className="flex items-center gap-2 pb-2.5 border-b border-[var(--border-default)]">
        <AlertTriangle className="w-4 h-4 text-[var(--warning)] shrink-0" />
        <h4 className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
          Mistake diagnosis
        </h4>
      </div>

      {(data.studentAnswer || data.correctAnswer) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          {data.studentAnswer && (
            <div className="p-3 rounded-lg bg-[var(--danger-soft)] border border-[var(--danger-border)] space-y-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--danger)]">
                Your answer
              </span>
              <p className="font-medium text-[var(--text-primary)]">{data.studentAnswer}</p>
            </div>
          )}

          {data.correctAnswer && (
            <div className="p-3 rounded-lg bg-[var(--success-soft)] border border-[var(--success-border)] space-y-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--success)]">
                Correct answer
              </span>
              <p className="font-medium text-[var(--text-primary)]">{data.correctAnswer}</p>
            </div>
          )}
        </div>
      )}

      {data.whatWentWrong && (
        <div className="space-y-1">
          <span className="text-[11px] font-medium text-[var(--text-muted)]">What went wrong</span>
          <SafeMarkdown content={data.whatWentWrong} />
        </div>
      )}

      {data.why && (
        <div className="space-y-1">
          <span className="text-[11px] font-medium text-[var(--text-muted)]">Underlying concept</span>
          <SafeMarkdown content={data.why} />
        </div>
      )}

      {data.howToRemember && (
        <div className="p-3 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-xs space-y-0.5">
          <strong className="font-semibold text-[var(--accent-text)] block">How to remember</strong>
          <p className="text-[var(--text-primary)] leading-relaxed">{data.howToRemember}</p>
        </div>
      )}
    </div>
  );
}
