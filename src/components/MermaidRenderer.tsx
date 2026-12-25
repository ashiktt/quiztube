'use client';

import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { Check, Copy, AlertCircle, GitBranch } from 'lucide-react';

interface MermaidRendererProps {
  code: string;
  title?: string;
  className?: string;
}

export function MermaidRenderer({ code, title, className = '' }: MermaidRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgContent, setSvgContent] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showRaw, setShowRaw] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const renderDiagram = async () => {
      if (!code || !code.trim()) return;

      try {
        setError(null);
        mermaid.initialize({
          startOnLoad: false,
          theme: 'neutral',
          securityLevel: 'loose',
          flowchart: {
            useMaxWidth: true,
            htmlLabels: true,
            curve: 'basis',
          },
          themeVariables: {
            primaryColor: '#eff8f7',
            primaryTextColor: '#101917',
            primaryBorderColor: '#0f766e',
            lineColor: '#42514e',
            secondaryColor: '#f2f5f4',
            tertiaryColor: '#fafbfb',
          },
        });

        const id = `mermaid-${Math.random().toString(36).substring(2, 9)}`;
        const cleanCode = code
          .trim()
          .replace(/```mermaid/gi, '')
          .replace(/```/g, '')
          .trim();

        const { svg } = await mermaid.render(id, cleanCode);
        if (isMounted) setSvgContent(svg);
      } catch (err) {
        console.warn('Mermaid rendering warning:', err);
        if (isMounted) {
          setError('Could not render diagram layout. Showing Mermaid source instead.');
        }
      }
    };

    renderDiagram();
    return () => {
      isMounted = false;
    };
  }, [code]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className={`p-4 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl space-y-3 ${className}`}
    >
      <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border-default)]">
        <div className="flex items-center gap-2 min-w-0">
          <GitBranch className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          <h4 className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] truncate">
            {title || 'Concept flowchart'}
          </h4>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowRaw(!showRaw)}
            className="px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] rounded-md transition-colors"
          >
            {showRaw ? 'Diagram' : 'Source'}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-md hover:bg-[var(--bg-subtle)] transition-colors"
            title="Copy Mermaid source"
            aria-label="Copy Mermaid source"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[var(--success)]" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {showRaw ? (
        <pre className="p-3 bg-[#0f1716] text-[#e6eeec] rounded-lg text-xs overflow-x-auto font-mono">
          {code}
        </pre>
      ) : error ? (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-[var(--warning)] bg-[var(--warning-soft)] p-2.5 rounded-lg border border-[var(--warning-border)]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <pre className="p-3 bg-[var(--bg-subtle)] border border-[var(--border-default)] rounded-lg text-xs overflow-x-auto font-mono text-[var(--text-secondary)]">
            {code}
          </pre>
        </div>
      ) : svgContent ? (
        <div
          ref={containerRef}
          className="w-full overflow-x-auto flex justify-center p-3 bg-white rounded-lg border border-[var(--border-default)]"
          dangerouslySetInnerHTML={{ __html: svgContent }}
        />
      ) : (
        <div className="h-28 flex items-center justify-center text-xs text-[var(--text-muted)]">
          Rendering diagram…
        </div>
      )}
    </div>
  );
}
