'use client';

import React from 'react';
import { BookmarkCheck } from 'lucide-react';
import { SafeMarkdown } from './SafeMarkdown';

interface KeyTakeawayCardProps {
  content: string;
}

export function KeyTakeawayCard({ content }: KeyTakeawayCardProps) {
  if (!content) return null;

  return (
    <div className="p-3.5 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-start gap-2.5">
      <BookmarkCheck className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" />
      <div className="space-y-0.5 min-w-0">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--accent-text)]">
          Key takeaway
        </span>
        <SafeMarkdown content={content} />
      </div>
    </div>
  );
}
