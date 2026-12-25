'use client';

import React, { useState } from 'react';
import { HelpCircle, CheckCircle2, XCircle, Lightbulb, ChevronRight } from 'lucide-react';
import { SafeMarkdown } from './SafeMarkdown';

interface InteractivePracticeCardProps {
  question?: {
    question: string;
    options?: string[];
    correctOptionIndex?: number;
    explanation: string;
    hint?: string;
  };
}

export function InteractivePracticeCard({ question }: InteractivePracticeCardProps) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);

  if (!question || !question.question) return null;

  const hasOptions = Array.isArray(question.options) && question.options.length > 0;
  const correctIdx = question.correctOptionIndex ?? 0;
  const isCorrect = selectedOption === correctIdx;

  return (
    <div className="p-4 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-default)] space-y-3">
      <div className="flex items-center justify-between pb-2 border-b border-[var(--border-default)]">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
          <h4 className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
            Check your understanding
          </h4>
        </div>

        {question.hint && (
          <button
            type="button"
            onClick={() => setShowHint(!showHint)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <Lightbulb className="w-3.5 h-3.5 text-[var(--warning)]" />
            <span>{showHint ? 'Hide hint' : 'Hint'}</span>
          </button>
        )}
      </div>

      {showHint && question.hint && (
        <div className="p-2.5 rounded-md bg-[var(--warning-soft)] border border-[var(--warning-border)] text-xs text-[var(--text-primary)]">
          {question.hint}
        </div>
      )}

      <SafeMarkdown content={question.question} className="font-medium text-[var(--text-primary)]" />

      {hasOptions ? (
        <div className="space-y-2">
          {question.options!.map((opt, idx) => {
            const isSelected = selectedOption === idx;
            let optionStyles =
              'border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]';
            if (isSubmitted) {
              if (idx === correctIdx) {
                optionStyles = 'border-[var(--success-border)] bg-[var(--success-soft)] font-medium';
              } else if (isSelected && !isCorrect) {
                optionStyles = 'border-[var(--danger-border)] bg-[var(--danger-soft)]';
              } else {
                optionStyles = 'border-[var(--border-default)] bg-[var(--bg-surface)] opacity-60';
              }
            } else if (isSelected) {
              optionStyles = 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium';
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => !isSubmitted && setSelectedOption(idx)}
                disabled={isSubmitted}
                className={`w-full px-3 py-2.5 rounded-lg border text-left text-xs transition-colors flex items-center justify-between gap-3 ${optionStyles}`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-5 h-5 rounded font-mono text-[10px] font-semibold flex items-center justify-center shrink-0 ${
                      isSelected && !isSubmitted
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-[var(--text-primary)]">{opt}</span>
                </div>
                {isSubmitted && idx === correctIdx && (
                  <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />
                )}
                {isSubmitted && isSelected && !isCorrect && (
                  <XCircle className="w-4 h-4 text-[var(--danger)] shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      ) : (
        !isSubmitted && (
          <button
            type="button"
            onClick={() => setIsSubmitted(true)}
            className="px-3 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-medium"
          >
            Reveal answer
          </button>
        )
      )}

      {hasOptions && !isSubmitted && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={selectedOption === null}
            onClick={() => selectedOption !== null && setIsSubmitted(true)}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-medium disabled:opacity-40"
          >
            <span>Check answer</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {isSubmitted && (
        <div className="space-y-2 pt-1">
          {question.explanation && (
            <div className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs space-y-1">
              <span className="text-[11px] font-medium text-[var(--text-muted)] block">
                Explanation
              </span>
              <SafeMarkdown content={question.explanation} />
            </div>
          )}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setSelectedOption(null);
                setIsSubmitted(false);
              }}
              className="text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--accent-text)]"
            >
              Try again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
