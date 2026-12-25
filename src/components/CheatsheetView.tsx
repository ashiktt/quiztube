'use client';

import React, { useState } from 'react';
import {
  FileDown,
  Printer,
  Copy,
  Check,
  Play,
  Table as TableIcon,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  BookOpen,
  MessageSquareText,
  Sigma,
  GitBranch,
} from 'lucide-react';
import { LectureStudySet, TutorContext } from '@/types';
import { MermaidRenderer } from './MermaidRenderer';

interface CheatsheetViewProps {
  studySet: LectureStudySet;
  onSeekVideo: (seconds: number) => void;
  onOpenExport?: () => void;
  onAskTutor?: (context: TutorContext) => void;
}

export function CheatsheetView({
  studySet,
  onSeekVideo,
  onOpenExport,
  onAskTutor,
}: CheatsheetViewProps) {
  const [copiedFormulaIdx, setCopiedFormulaIdx] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const cheatsheet = studySet.cheatsheet;

  const handleCopyFormula = (formula: string, idx: number) => {
    navigator.clipboard.writeText(formula);
    setCopiedFormulaIdx(idx);
    setTimeout(() => setCopiedFormulaIdx(null), 2000);
  };

  const handleCopyAllFormulas = () => {
    if (!cheatsheet?.coreFormulas) return;
    const text = cheatsheet.coreFormulas
      .map(f => `${f.label}:\n${f.formula}\n(${f.explanation})`)
      .join('\n\n');
    navigator.clipboard.writeText(text);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleAskTutorAboutCheatsheet = () => {
    if (!onAskTutor) return;
    onAskTutor({
      type: 'lecture',
      lectureTitle: studySet.videoTitle,
      videoId: studySet.videoId,
      videoUrl: studySet.videoUrl,
      notesOrCheatsheetSnippet: studySet.overallSummary || 'Lecture cheatsheet and visual notes',
      topicTag: studySet.difficulty,
    });
  };

  return (
    <div className="space-y-6 print:p-0 print:m-0">
      {/* Header & actions bar */}
      <div className="p-4 sm:p-5 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            {cheatsheet?.title || 'Study Cheatsheet'}
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {cheatsheet?.subtitle || 'Formulas, diagrams, comparison tables, and exam pitfalls'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onAskTutor && (
            <button
              type="button"
              onClick={handleAskTutorAboutCheatsheet}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--accent-text)] bg-[var(--accent-soft)] hover:bg-[var(--accent-border)]/40 border border-[var(--accent-border)] rounded-lg transition-colors"
            >
              <MessageSquareText className="w-3.5 h-3.5" />
              <span>Ask Tutor</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-default)] rounded-lg transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>

          {onOpenExport && (
            <button
              type="button"
              onClick={onOpenExport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)] rounded-lg transition-colors"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>
          )}
        </div>
      </div>

      {/* Core formulas */}
      {cheatsheet?.coreFormulas && cheatsheet.coreFormulas.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] flex items-center gap-1.5">
              <Sigma className="w-3.5 h-3.5" />
              <span>Core formulas &amp; equations</span>
            </h3>
            <button
              type="button"
              onClick={handleCopyAllFormulas}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)] hover:underline"
            >
              {copiedAll ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied all</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy all</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {cheatsheet.coreFormulas.map((item, idx) => (
              <div
                key={idx}
                className="p-4 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {item.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyFormula(item.formula, idx)}
                    className="p-1 text-[var(--text-muted)] hover:text-[var(--accent-text)] rounded-md hover:bg-[var(--bg-subtle)] transition-colors"
                    title="Copy formula"
                  >
                    {copiedFormulaIdx === idx ? (
                      <Check className="w-3.5 h-3.5 text-[var(--success)]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <div className="p-3 bg-[var(--bg-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] font-mono text-xs sm:text-sm rounded-lg overflow-x-auto">
                  {item.formula}
                </div>

                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {item.explanation}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Flowchart */}
      {cheatsheet?.flowchart?.mermaidCode && (
        <section className="space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] flex items-center gap-1.5">
            <GitBranch className="w-3.5 h-3.5" />
            <span>Concept flowchart</span>
          </h3>
          <MermaidRenderer
            title={cheatsheet.flowchart.title}
            code={cheatsheet.flowchart.mermaidCode}
          />
          {cheatsheet.flowchart.description && (
            <p className="text-xs text-[var(--text-muted)] px-1">
              {cheatsheet.flowchart.description}
            </p>
          )}
        </section>
      )}

      {/* Comparison matrix */}
      {cheatsheet?.comparisonTable && cheatsheet.comparisonTable.headers?.length > 0 && (
        <section className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border-default)] flex items-center gap-2">
            <TableIcon className="w-4 h-4 text-[var(--text-muted)]" />
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {cheatsheet.comparisonTable.title || 'Comparison matrix'}
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-b border-[var(--border-default)]">
                  {cheatsheet.comparisonTable.headers.map((h, hIdx) => (
                    <th key={hIdx} className="px-4 py-2.5 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-default)]">
                {cheatsheet.comparisonTable.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-[var(--bg-subtle)]/50 transition-colors">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-4 py-3 ${
                          cIdx === 0
                            ? 'font-medium text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Key concept sections */}
      {cheatsheet?.sections && cheatsheet.sections.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Key sections</span>
          </h3>

          <div className="space-y-3">
            {cheatsheet.sections.map((sec, idx) => (
              <div
                key={idx}
                className="p-4 sm:p-5 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-[var(--text-primary)]">{sec.title}</h4>
                  {sec.timestampFormatted && (
                    <button
                      type="button"
                      onClick={() => onSeekVideo(sec.timestampSeconds || 0)}
                      className="inline-flex items-center gap-1 text-[11px] font-mono font-medium text-[var(--accent-text)] bg-[var(--accent-soft)] border border-[var(--accent-border)] px-2 py-0.5 rounded-md transition-colors shrink-0"
                    >
                      <Play className="w-3 h-3" />
                      <span>{sec.timestampFormatted}</span>
                    </button>
                  )}
                </div>

                <ul className="space-y-1.5 text-xs sm:text-[13px] text-[var(--text-secondary)]">
                  {sec.keyPoints.map((pt, pIdx) => (
                    <li key={pIdx} className="flex items-start gap-2.5 leading-relaxed">
                      <span className="w-1 h-1 rounded-full bg-[var(--accent)] mt-2 shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                {sec.formulaOrCode && (
                  <pre className="p-3 bg-[var(--bg-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] text-xs font-mono rounded-lg overflow-x-auto">
                    {sec.formulaOrCode}
                  </pre>
                )}

                {sec.mermaidCode && (
                  <MermaidRenderer
                    title={sec.diagramTitle || sec.title}
                    code={sec.mermaidCode}
                  />
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Common exam pitfalls */}
      {cheatsheet?.pitfalls && cheatsheet.pitfalls.length > 0 && (
        <section className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border-default)] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[var(--warning)]" />
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Common exam pitfalls
            </h3>
          </div>

          <div className="divide-y divide-[var(--border-default)]">
            {cheatsheet.pitfalls.map((pitfall, idx) => (
              <div key={idx} className="p-4 space-y-2 text-xs">
                <div className="flex items-start gap-2 text-[var(--danger)] font-medium">
                  <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{pitfall.misconception}</span>
                </div>
                <div className="flex items-start gap-2 text-[var(--success)] font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{pitfall.correctFact}</span>
                </div>
                <p className="text-[var(--text-muted)] pl-6 leading-relaxed">
                  {pitfall.whyItMatters}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
