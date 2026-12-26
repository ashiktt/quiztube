'use client';

import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface SafeMarkdownProps {
  content: string;
  className?: string;
}

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-3 rounded-lg overflow-hidden border border-[var(--border-default)] bg-[#0f1716] text-[#e6eeec] text-xs font-mono">
      <div className="px-3 py-1.5 bg-[#16211f] border-b border-[#22302d] flex items-center justify-between">
        <span className="text-[11px] font-medium text-[#8ba09b] uppercase tracking-wide">
          {lang || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-[11px] text-[#9fb2ae] hover:text-white transition-colors"
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-[#34d399]" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function SafeMarkdown({ content, className = '' }: SafeMarkdownProps) {
  if (!content) return null;

  // Sanitize malformed asterisks and stray artifacts without altering math/code intent
  const sanitized = content
    .replace(/\(\*{2,}\)/g, '')
    .replace(/(^|\n)\*+([^*:\n]+):?\*+/g, '$1**$2:**')
    .replace(/\*{3,}/g, '**');

  // Split preserving fenced code blocks so blank lines inside code don't break them
  const segments: { kind: 'code' | 'math' | 'text'; raw: string; lang?: string }[] = [];
  const blockRegex = /(```[\s\S]*?```|\$\$[\s\S]*?\$\$)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = blockRegex.exec(sanitized)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ kind: 'text', raw: sanitized.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('```')) {
      const lines = token.split('\n');
      const lang = lines[0].replace(/^```/, '').trim();
      const code = lines.slice(1, -1).join('\n');
      segments.push({ kind: 'code', raw: code, lang });
    } else {
      segments.push({ kind: 'math', raw: token.slice(2, -2).trim() });
    }
    lastIndex = match.index + token.length;
  }
  if (lastIndex < sanitized.length) {
    segments.push({ kind: 'text', raw: sanitized.slice(lastIndex) });
  }

  return (
    <div className={`space-y-3 leading-relaxed text-[var(--text-secondary)] ${className}`}>
      {segments.map((seg, segIdx) => {
        if (seg.kind === 'code') {
          return <CodeBlock key={segIdx} lang={seg.lang || 'code'} code={seg.raw} />;
        }

        if (seg.kind === 'math') {
          return (
            <div
              key={segIdx}
              className="my-3 px-4 py-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] font-mono text-xs sm:text-[13px] overflow-x-auto text-center tracking-wide"
            >
              {seg.raw}
            </div>
          );
        }

        const blocks = seg.raw.split(/\n{2,}/);
        return (
          <React.Fragment key={segIdx}>
            {blocks.map((block, idx) => {
              const trimmed = block.trim();
              if (!trimmed) return null;

              // Markdown table
              const tableLines = trimmed.split('\n').map(l => l.trim());
              if (
                tableLines.length >= 2 &&
                tableLines[0].includes('|') &&
                /^\|?[\s:-]+\|[\s|:-]+\|?$/.test(tableLines[1])
              ) {
                const parseRow = (line: string) =>
                  line
                    .replace(/^\|/, '')
                    .replace(/\|$/, '')
                    .split('|')
                    .map(c => c.trim());
                const headers = parseRow(tableLines[0]);
                const rows = tableLines.slice(2).map(parseRow);
                return (
                  <div
                    key={`${segIdx}-${idx}`}
                    className="my-3 overflow-x-auto rounded-lg border border-[var(--border-default)]"
                  >
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border-default)] text-[var(--text-primary)]">
                          {headers.map((h, hIdx) => (
                            <th key={hIdx} className="px-3 py-2 font-semibold">
                              {renderInlineTokens(h)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-default)]">
                        {rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="px-3 py-2 text-[var(--text-secondary)]">
                                {renderInlineTokens(cell)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              }

              // Heading
              if (/^#{1,4}\s+/.test(trimmed)) {
                const text = trimmed.replace(/^#{1,4}\s+/, '');
                return (
                  <h4
                    key={`${segIdx}-${idx}`}
                    className="text-sm font-semibold text-[var(--text-primary)] pt-1"
                  >
                    {renderInlineTokens(text)}
                  </h4>
                );
              }

              // Blockquote
              if (/^>\s*/.test(trimmed)) {
                const text = trimmed.replace(/^>\s*/gm, '');
                return (
                  <blockquote
                    key={`${segIdx}-${idx}`}
                    className="border-l-2 border-[var(--accent)] pl-3.5 py-1 text-[var(--text-secondary)] bg-[var(--accent-soft)]/50 rounded-r-md my-2 text-xs sm:text-[13px]"
                  >
                    {renderInlineTokens(text)}
                  </blockquote>
                );
              }

              // Unordered List
              if (/^[-*+]\s+/m.test(trimmed)) {
                const items = trimmed.split('\n').filter(l => /^[-*+]\s+/.test(l.trim()));
                if (items.length > 0) {
                  return (
                    <ul
                      key={`${segIdx}-${idx}`}
                      className="space-y-1.5 list-disc pl-5 text-xs sm:text-[13px] marker:text-[var(--text-muted)]"
                    >
                      {items.map((item, itemIdx) => (
                        <li key={itemIdx} className="leading-relaxed">
                          {renderInlineTokens(item.trim().replace(/^[-*+]\s+/, ''))}
                        </li>
                      ))}
                    </ul>
                  );
                }
              }

              // Ordered List
              if (/^\d+\.\s+/m.test(trimmed)) {
                const items = trimmed.split('\n').filter(l => /^\d+\.\s+/.test(l.trim()));
                if (items.length > 0) {
                  return (
                    <ol
                      key={`${segIdx}-${idx}`}
                      className="space-y-1.5 list-decimal pl-5 text-xs sm:text-[13px] marker:text-[var(--text-muted)] marker:font-mono"
                    >
                      {items.map((item, itemIdx) => (
                        <li key={itemIdx} className="leading-relaxed">
                          {renderInlineTokens(item.trim().replace(/^\d+\.\s+/, ''))}
                        </li>
                      ))}
                    </ol>
                  );
                }
              }

              return (
                <p key={`${segIdx}-${idx}`} className="text-xs sm:text-[13.5px] leading-relaxed">
                  {renderInlineTokens(trimmed)}
                </p>
              );
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
}

/**
 * Parses inline code `...`, inline math $...$, bold **...**, and italic *...* safely.
 */
function renderInlineTokens(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`|\$[^$\n]+\$|\*\*[^*]+\*\*|\*[^*]+\*)/g);

  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-default)] text-[var(--accent-text)] font-mono text-[11.5px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
      return (
        <span
          key={i}
          className="px-1 py-0.5 mx-0.5 rounded bg-[var(--bg-subtle)] font-mono text-[12px] text-[var(--text-primary)]"
        >
          {part.slice(1, -1)}
        </span>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-[var(--text-primary)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={i} className="italic text-[var(--text-primary)]">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
}
