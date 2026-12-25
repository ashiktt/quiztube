'use client';

import React, { useMemo } from 'react';
import { TutorMessage, TutorSuggestedAction, TutorStructuredResponse } from '@/types';
import {
  BookOpen,
  Compass,
  Cpu,
  Calculator,
  Atom,
  Dna,
  History,
  Terminal,
  Columns3,
  GitCommit,
  Check,
  Copy,
  Volume2,
  VolumeX,
  RefreshCw,
  Lightbulb,
} from 'lucide-react';
import { parseModelTutorOutput } from '@/lib/tutorResponseParser';
import { SafeMarkdown } from './SafeMarkdown';
import { VisualExplanation } from './VisualExplanation';
import { InteractivePracticeCard } from './InteractivePracticeCard';
import { MistakeAnalysisCard } from './MistakeAnalysisCard';
import { KeyTakeawayCard } from './KeyTakeawayCard';
import { TutorActionButtons } from './TutorActionButtons';

interface TutorAnswerCardProps {
  message: TutorMessage;
  onActionClick: (action: TutorSuggestedAction) => void;
  onFollowUpClick: (question: string) => void;
  isCopied?: boolean;
  onCopy?: () => void;
  isSpeaking?: boolean;
  onSpeak?: () => void;
  onRegenerate?: () => void;
  canRegenerate?: boolean;
}

export function TutorAnswerCard({
  message,
  onActionClick,
  onFollowUpClick,
  isCopied,
  onCopy,
  isSpeaking,
  onSpeak,
  onRegenerate,
  canRegenerate = false,
}: TutorAnswerCardProps) {
  const structuredData: TutorStructuredResponse = useMemo(() => {
    if (message.structured) return message.structured;
    const { structured } = parseModelTutorOutput(message.content || '');
    return structured;
  }, [message.structured, message.content]);

  const getTopicIcon = (type?: string) => {
    const cls = 'w-3.5 h-3.5 text-[var(--accent-text)]';
    switch (type) {
      case 'algorithm':
      case 'computer_science':
        return <Cpu className={cls} />;
      case 'mathematics':
        return <Calculator className={cls} />;
      case 'physics':
        return <Atom className={cls} />;
      case 'biology':
        return <Dna className={cls} />;
      case 'programming':
        return <Terminal className={cls} />;
      case 'history':
        return <History className={cls} />;
      case 'comparison':
        return <Columns3 className={cls} />;
      case 'process':
        return <GitCommit className={cls} />;
      default:
        return <BookOpen className={cls} />;
    }
  };

  const formatTopicLabel = (type?: string) => {
    if (!type) return 'Concept';
    return type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  };

  const takeawaySection = structuredData.sections?.find(s => s.type === 'key_takeaway');
  const mainSections = structuredData.sections?.filter(s => s.type !== 'key_takeaway') || [];

  return (
    <div className="w-full text-[var(--text-primary)]">
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-[var(--border-default)]">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)]">
                {getTopicIcon(structuredData.responseType)}
                <span>{formatTopicLabel(structuredData.responseType)}</span>
              </span>

              {structuredData.difficulty && (
                <span className="px-2 py-0.5 rounded-md text-[11px] font-medium capitalize bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                  {structuredData.difficulty}
                </span>
              )}

              {message.isSocratic && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                  <Compass className="w-3 h-3" />
                  Socratic
                </span>
              )}
            </div>

            {structuredData.title && (
              <h3 className="text-sm sm:text-base font-semibold text-[var(--text-primary)] leading-snug">
                {structuredData.title}
              </h3>
            )}
          </div>

          {/* Controls: Copy, Regenerate, Listen */}
          <div className="flex items-center gap-1 shrink-0 text-[var(--text-muted)]">
            {onCopy && (
              <button
                type="button"
                onClick={onCopy}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium hover:text-[var(--text-primary)] rounded-md hover:bg-[var(--bg-subtle)] transition-colors"
                title="Copy response"
              >
                {isCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[var(--success)]" />
                    <span className="hidden sm:inline text-[var(--success)]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Copy</span>
                  </>
                )}
              </button>
            )}

            {canRegenerate && onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium hover:text-[var(--text-primary)] rounded-md hover:bg-[var(--bg-subtle)] transition-colors"
                title="Regenerate response"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Regenerate</span>
              </button>
            )}

            {onSpeak && (
              <button
                type="button"
                onClick={onSpeak}
                className="p-1.5 hover:text-[var(--text-primary)] rounded-md hover:bg-[var(--bg-subtle)] transition-colors"
                title={isSpeaking ? 'Stop reading' : 'Read aloud'}
                aria-label={isSpeaking ? 'Stop reading' : 'Read aloud'}
              >
                {isSpeaking ? (
                  <VolumeX className="w-3.5 h-3.5 text-[var(--danger)]" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Summary callout */}
        {structuredData.summary && (
          <div className="px-3.5 py-3 rounded-lg bg-[var(--accent-soft)]/70 border-l-2 border-[var(--accent)]">
            <SafeMarkdown content={structuredData.summary} />
          </div>
        )}

        {/* Visual explanation */}
        {structuredData.visual && structuredData.visual.type !== 'none' && (
          <VisualExplanation visual={structuredData.visual} />
        )}

        {/* Structured sections */}
        {mainSections.length > 0 && (
          <div className="space-y-4">
            {mainSections.map((sec, idx) => (
              <div key={idx} className="space-y-2">
                {sec.title && (
                  <h4 className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                    {sec.title}
                  </h4>
                )}

                {sec.content && <SafeMarkdown content={sec.content} />}

                {sec.items && sec.items.length > 0 && (
                  <div className="space-y-2">
                    {sec.items.map((item, itemIdx) => (
                      <div
                        key={itemIdx}
                        className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-default)] flex items-start gap-2.5 text-xs"
                      >
                        <span className="w-5 h-5 rounded-md bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--accent-text)] font-mono font-semibold text-[11px] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                          {item.stepNumber || itemIdx + 1}
                        </span>
                        <div className="space-y-0.5">
                          <strong className="font-semibold text-[var(--text-primary)] block">
                            {item.title}
                          </strong>
                          <span className="text-[var(--text-secondary)] leading-relaxed">
                            {item.detail}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Worked example */}
        {structuredData.example && (
          <div className="p-4 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-default)] space-y-2.5">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
              <h5 className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                {structuredData.example.title || 'Worked example'}
              </h5>
            </div>

            {structuredData.example.scenario && (
              <p className="text-xs font-medium text-[var(--text-secondary)]">
                {structuredData.example.scenario}
              </p>
            )}

            <SafeMarkdown content={structuredData.example.walkthrough} />

            {structuredData.example.codeOrFormula && (
              <pre className="p-3 rounded-lg bg-[#0f1716] text-[#e6eeec] font-mono text-xs overflow-x-auto leading-relaxed">
                <code>{structuredData.example.codeOrFormula}</code>
              </pre>
            )}
          </div>
        )}

        {/* Mistake analysis */}
        {structuredData.mistakeAnalysis && (
          <MistakeAnalysisCard data={structuredData.mistakeAnalysis} />
        )}

        {/* Key takeaway */}
        {takeawaySection?.content && (
          <KeyTakeawayCard content={takeawaySection.content} />
        )}

        {/* Practice question */}
        {structuredData.practiceQuestion && (
          <InteractivePracticeCard question={structuredData.practiceQuestion} />
        )}

        {/* Contextual actions */}
        <TutorActionButtons
          actions={structuredData.actions}
          suggestedActions={message.suggestedActions}
          onActionClick={onActionClick}
        />

        {/* Follow-up prompts */}
        {structuredData.followUpQuestions && structuredData.followUpQuestions.length > 0 && (
          <div className="pt-3 border-t border-[var(--border-default)] space-y-2">
            <span className="text-[11px] font-medium text-[var(--text-muted)] block">
              Follow-up questions
            </span>
            <div className="flex flex-wrap gap-2">
              {structuredData.followUpQuestions.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onFollowUpClick(q)}
                  className="px-2.5 py-1 rounded-md bg-[var(--bg-subtle)] hover:border-[var(--accent-border)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--accent-text)] text-xs transition-colors text-left"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
