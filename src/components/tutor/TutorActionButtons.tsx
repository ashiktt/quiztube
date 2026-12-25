'use client';

import React from 'react';
import {
  HelpCircle,
  Compass,
  Repeat,
  CheckCircle2,
  FileQuestion,
  Layers,
  BookOpen,
  Lightbulb,
} from 'lucide-react';
import { TutorSuggestedAction } from '@/types';

interface TutorActionButtonsProps {
  actions?: string[];
  suggestedActions?: TutorSuggestedAction[];
  onActionClick: (action: TutorSuggestedAction) => void;
}

export function TutorActionButtons({
  actions,
  suggestedActions,
  onActionClick,
}: TutorActionButtonsProps) {
  const actionList: TutorSuggestedAction[] = [];

  if (suggestedActions && suggestedActions.length > 0) {
    actionList.push(...suggestedActions);
  } else if (actions && actions.length > 0) {
    actions.forEach(act => {
      switch (act) {
        case 'explain_simpler':
          actionList.push({ label: 'Explain simpler', action: 'simplify' });
          break;
        case 'show_example':
          actionList.push({ label: 'Show example', action: 'example' });
          break;
        case 'test_me':
          actionList.push({ label: 'Test understanding', action: 'practice' });
          break;
        case 'guide_me':
          actionList.push({ label: 'Guide me (Socratic)', action: 'socratic' });
          break;
        case 'show_solution':
          actionList.push({ label: 'Full solution', action: 'solution' });
          break;
        case 'try_similar':
          actionList.push({ label: 'Try similar problem', action: 'similar' });
          break;
        case 'generate_quiz':
          actionList.push({ label: 'Generate quiz', action: 'practice' });
          break;
        case 'create_flashcards':
          actionList.push({ label: 'Create flashcards', action: 'flashcards' });
          break;
        default:
          actionList.push({ label: act.replace(/_/g, ' '), action: 'practice' });
      }
    });
  }

  if (actionList.length === 0) return null;

  const getActionIcon = (actionType: string) => {
    const cls = 'w-3.5 h-3.5 text-[var(--accent-text)] shrink-0';
    switch (actionType) {
      case 'simplify':
        return <Lightbulb className={cls} />;
      case 'example':
        return <BookOpen className={cls} />;
      case 'practice':
        return <HelpCircle className={cls} />;
      case 'socratic':
        return <Compass className={cls} />;
      case 'solution':
        return <CheckCircle2 className={cls} />;
      case 'similar':
        return <Repeat className={cls} />;
      case 'flashcards':
        return <Layers className={cls} />;
      default:
        return <FileQuestion className={cls} />;
    }
  };

  return (
    <div className="pt-2 space-y-2">
      <span className="text-[11px] font-medium text-[var(--text-muted)] block">
        Next steps
      </span>
      <div className="flex flex-wrap gap-2">
        {actionList.map((item, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onActionClick(item)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] text-[var(--text-primary)] text-xs font-medium transition-colors"
          >
            {getActionIcon(item.action)}
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
