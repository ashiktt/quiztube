'use client';

import React, { useState } from 'react';
import {
  FileText,
  SlidersHorizontal,
  AlertCircle,
  ArrowRight,
  Clock,
  Link2,
  Loader2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { DifficultyLevel, QuestionType, QuizGenerationRequest, UserUsageSummary } from '@/types';
import { SUBSCRIPTION_ENABLED } from '@/config/subscription';
import { extractVideoId } from '@/lib/youtube';

interface LectureInputProps {
  onGenerate: (request: QuizGenerationRequest) => Promise<void>;
  isLoading: boolean;
  onLoadSample: () => void;
  usageSummary?: UserUsageSummary | null;
  isPro?: boolean;
  onOpenUpgradeModal?: () => void;
}

const SAMPLE_LECTURES = [
  {
    title: 'MIT 6.S191: Intro to Deep Learning',
    url: 'https://www.youtube.com/watch?v=7sB052Pz0sU',
    tag: 'CS',
    difficulty: 'medium' as DifficultyLevel,
  },
  {
    title: 'Harvard CS50: Data Structures & Algorithms',
    url: 'https://www.youtube.com/watch?v=2T-A_3avFbU',
    tag: 'Algorithms',
    difficulty: 'medium' as DifficultyLevel,
  },
  {
    title: 'CrashCourse: Photosynthesis & Cellular Respiration',
    url: 'https://www.youtube.com/watch?v=sQK3Yr4Sc_k',
    tag: 'Biology',
    difficulty: 'easy' as DifficultyLevel,
  },
];

export function LectureInput({
  onGenerate,
  isLoading,
  onLoadSample,
  usageSummary,
  isPro = false,
  onOpenUpgradeModal,
}: LectureInputProps) {
  const [activeTab, setActiveTab] = useState<'url' | 'text'>('url');
  const [url, setUrl] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [customTranscript, setCustomTranscript] = useState('');
  const [numQuestions, setNumQuestions] = useState<number>(10);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('medium');
  const [questionType, setQuestionType] = useState<QuestionType>('mcq');
  const [topicFocus, setTopicFocus] = useState('');
  const [preferredModel, setPreferredModel] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const videoId = extractVideoId(url);

  const quizRemaining = usageSummary?.quizAiRemaining ?? (isPro ? 100 : 2);
  const quizLimit = usageSummary?.quizAiLimit ?? (isPro ? 100 : 2);
  const isQuotaExhausted = SUBSCRIPTION_ENABLED && !isPro && quizRemaining <= 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (isQuotaExhausted) {
      setErrorMessage(
        'Daily limit of 2 free Quiz Maker generations reached. Quota resets at 12:00 AM IST (Asia/Kolkata).'
      );
      if (onOpenUpgradeModal) onOpenUpgradeModal();
      return;
    }

    if (activeTab === 'url') {
      if (!url.trim()) {
        setErrorMessage('Enter a YouTube lecture URL.');
        return;
      }
      if (!videoId) {
        setErrorMessage('Enter a valid YouTube link (e.g. https://www.youtube.com/watch?v=...).');
        return;
      }
    } else if (!customTranscript.trim() || customTranscript.trim().length < 50) {
      setErrorMessage('Provide lecture notes or a transcript of at least 50 characters.');
      return;
    }

    try {
      await onGenerate({
        url: activeTab === 'url' ? url.trim() : undefined,
        customTranscript: activeTab === 'text' ? customTranscript.trim() : undefined,
        title: customTitle.trim() || undefined,
        numQuestions,
        difficulty,
        questionType,
        topicFocus: topicFocus.trim() || undefined,
        preferredModel: preferredModel || undefined,
      });
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to generate quiz. Check your input and try again.');
    }
  };

  const handleSelectSample = (sampleUrl: string) => {
    setUrl(sampleUrl);
    setActiveTab('url');
    setErrorMessage(null);
  };

  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl overflow-hidden">
      {/* Header strip */}
      <div className="px-5 sm:px-6 py-4 border-b border-[var(--border-default)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
            Quiz Maker
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Build an active-recall quiz, cheatsheet, and summary from a lecture link or notes.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {SUBSCRIPTION_ENABLED && (
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] tabular-nums">
              <Clock className="w-3.5 h-3.5" />
              {isPro ? 'Pro quota active' : `${quizRemaining}/${quizLimit} left today`}
            </span>
          )}

          {/* Source segmented control */}
          <div
            role="tablist"
            aria-label="Lecture input source"
            className="inline-flex p-0.5 bg-[var(--bg-subtle)] border border-[var(--border-default)] rounded-lg"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'url'}
              onClick={() => setActiveTab('url')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeTab === 'url'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>YouTube URL</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'text'}
              onClick={() => setActiveTab('text')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeTab === 'text'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Notes / Transcript</span>
            </button>
          </div>
        </div>
      </div>

      {/* Form body */}
      <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
        {isQuotaExhausted && (
          <div className="p-3.5 bg-[var(--warning-soft)] border border-[var(--warning-border)] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <p className="font-semibold text-[var(--warning)]">Daily free quota reached</p>
              <p className="text-[var(--text-secondary)]">
                You have used 2/2 Quiz Maker generations today (resets 12:00 AM IST).
              </p>
            </div>
            {onOpenUpgradeModal && (
              <button
                type="button"
                onClick={onOpenUpgradeModal}
                className="px-3 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium rounded-lg shrink-0 transition-colors"
              >
                Upgrade · ₹149/30d
              </button>
            )}
          </div>
        )}

        {activeTab === 'url' ? (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label
                htmlFor="lecture-url-input"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                YouTube lecture URL
              </label>
              <div className="relative">
                <Link2 className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="lecture-url-input"
                  type="url"
                  value={url}
                  onChange={e => {
                    setUrl(e.target.value);
                    setErrorMessage(null);
                  }}
                  placeholder="https://www.youtube.com/watch?v=..."
                  disabled={isLoading}
                  className="w-full pl-10 pr-4 py-2.5 bg-[var(--bg-inset)] border border-[var(--border-default)] rounded-lg text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent disabled:opacity-60"
                />
              </div>
            </div>

            {videoId && (
              <div className="flex items-center gap-3 p-2.5 bg-[var(--bg-subtle)] border border-[var(--border-default)] rounded-lg">
                <img
                  src={`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`}
                  alt="Detected YouTube lecture thumbnail"
                  className="w-20 h-12 object-cover rounded-md shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[var(--accent-text)]">Lecture detected</p>
                  <p className="text-xs text-[var(--text-muted)] font-mono truncate">ID: {videoId}</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="lecture-title-input"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Title or topic <span className="text-[var(--text-muted)] font-normal">(optional)</span>
              </label>
              <input
                id="lecture-title-input"
                type="text"
                value={customTitle}
                onChange={e => setCustomTitle(e.target.value)}
                placeholder="e.g. Organic Chemistry: Carbonyl Reactions"
                disabled={isLoading}
                className="w-full px-3.5 py-2.5 bg-[var(--bg-inset)] border border-[var(--border-default)] rounded-lg text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent disabled:opacity-60"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="lecture-notes-input"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Lecture transcript or study notes
              </label>
              <textarea
                id="lecture-notes-input"
                rows={5}
                value={customTranscript}
                onChange={e => {
                  setCustomTranscript(e.target.value);
                  setErrorMessage(null);
                }}
                placeholder="Paste transcript text, slide outlines, or textbook excerpts (min 50 characters)..."
                disabled={isLoading}
                className="w-full px-3.5 py-2.5 bg-[var(--bg-inset)] border border-[var(--border-default)] rounded-lg text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent resize-y disabled:opacity-60"
              />
            </div>
          </div>
        )}

        {/* Configuration controls */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
          <div className="space-y-1.5">
            <label
              htmlFor="quiz-count"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Questions
            </label>
            <select
              id="quiz-count"
              value={numQuestions}
              onChange={e => setNumQuestions(Number(e.target.value))}
              disabled={isLoading}
              className="w-full px-3 py-2 bg-[var(--bg-inset)] border border-[var(--border-default)] rounded-lg text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] tabular-nums"
            >
              <option value={5}>5 questions</option>
              <option value={10}>10 questions</option>
              <option value={15}>15 questions</option>
              <option value={20}>20 questions</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="quiz-difficulty"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Difficulty
            </label>
            <select
              id="quiz-difficulty"
              value={difficulty}
              onChange={e => setDifficulty(e.target.value as DifficultyLevel)}
              disabled={isLoading}
              className="w-full px-3 py-2 bg-[var(--bg-inset)] border border-[var(--border-default)] rounded-lg text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            >
              <option value="easy">Easy (Foundations)</option>
              <option value="medium">Medium (Standard)</option>
              <option value="hard">Hard (Advanced)</option>
              <option value="adaptive">Adaptive</option>
            </select>
          </div>

          <div className="space-y-1.5 col-span-2 sm:col-span-1">
            <label
              htmlFor="quiz-format"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Format
            </label>
            <select
              id="quiz-format"
              value={questionType}
              onChange={e => setQuestionType(e.target.value as QuestionType)}
              disabled={isLoading}
              className="w-full px-3 py-2 bg-[var(--bg-inset)] border border-[var(--border-default)] rounded-lg text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            >
              <option value="mcq">Multiple choice</option>
              <option value="flashcards">Flashcards</option>
              <option value="mixed">Mixed assessment</option>
            </select>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2 px-4 rounded-lg text-xs sm:text-sm font-medium text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-60 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2 min-h-[38px]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating…</span>
                </>
              ) : (
                <>
                  <span>Generate</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Advanced options toggle */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            aria-expanded={showAdvanced}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Advanced options</span>
            {showAdvanced ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          {showAdvanced && (
            <div className="p-4 bg-[var(--bg-subtle)] border border-[var(--border-default)] rounded-lg grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="topic-focus"
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Topic focus
                </label>
                <input
                  id="topic-focus"
                  type="text"
                  value={topicFocus}
                  onChange={e => setTopicFocus(e.target.value)}
                  placeholder="e.g. Gradient descent and backpropagation"
                  className="w-full px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="model-select"
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Gemini model
                </label>
                <select
                  id="model-select"
                  value={preferredModel}
                  onChange={e => setPreferredModel(e.target.value)}
                  className="w-full px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                >
                  <option value="">Auto-select with fallback (Recommended)</option>
                  <option value="gemini-3.8-flash">Gemini 3.8 Flash</option>
                  <option value="gemini-3.7-flash">Gemini 3.7 Flash</option>
                  <option value="gemini-3.5-flash-lite">Gemini 3.5 Flash Lite</option>
                  <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro Preview</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Error feedback */}
        {errorMessage && (
          <div
            role="alert"
            className="p-3.5 bg-[var(--danger-soft)] border border-[var(--danger-border)] rounded-lg flex items-start gap-2.5 text-xs text-[var(--danger)]"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Unable to generate study set</p>
              <p className="mt-0.5 opacity-90">{errorMessage}</p>
            </div>
          </div>
        )}
      </form>

      {/* Sample lectures footer bar */}
      <div className="px-5 sm:px-6 py-3.5 bg-[var(--bg-subtle)] border-t border-[var(--border-default)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-medium text-[var(--text-muted)] shrink-0">Try:</span>
          {SAMPLE_LECTURES.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelectSample(sample.url)}
              className="px-2.5 py-1 bg-[var(--bg-surface)] hover:border-[var(--accent-border)] border border-[var(--border-default)] rounded-md text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition-colors whitespace-nowrap shrink-0"
            >
              {sample.tag}: {sample.title.split(':')[1]?.trim() || sample.title}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onLoadSample}
          className="text-xs font-medium text-[var(--accent-text)] hover:underline shrink-0 text-left sm:text-right"
        >
          Load full demo set
        </button>
      </div>
    </div>
  );
}
