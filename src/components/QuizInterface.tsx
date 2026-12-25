'use client';

import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Play,
  RotateCcw,
  Lightbulb,
  ArrowRight,
  ArrowLeft,
  Check,
  MessageSquareText,
  FileDown,
  LayoutGrid,
} from 'lucide-react';
import { QuizQuestion, UserQuizAttempt } from '@/types';

interface QuizInterfaceProps {
  questions: QuizQuestion[];
  onSeekVideo: (seconds: number) => void;
  onQuizComplete?: (attempt: UserQuizAttempt) => void;
  onSwitchToCheatsheet?: () => void;
  onOpenExport?: () => void;
  onAskTutor?: (question: QuizQuestion, selectedOptionIndex?: number) => void;
}

export function QuizInterface({
  questions,
  onSeekVideo,
  onQuizComplete,
  onSwitchToCheatsheet,
  onOpenExport,
  onAskTutor,
}: QuizInterfaceProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isExamMode, setIsExamMode] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [showHint, setShowHint] = useState<Record<string, boolean>>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [filterIncorrectOnly, setFilterIncorrectOnly] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    if (isCompleted) return;
    const interval = setInterval(() => {
      setTimerSeconds(s => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isCompleted]);

  const displayQuestions = filterIncorrectOnly
    ? questions.filter(q => selectedAnswers[q.id] !== undefined && selectedAnswers[q.id] !== q.correctIndex)
    : questions;

  const currentQuestion = displayQuestions[currentIndex] || questions[0];

  const handleSelectOption = (optionIndex: number) => {
    if (isCompleted && !isExamMode) return;
    if (!isExamMode && selectedAnswers[currentQuestion.id] !== undefined) return;

    setSelectedAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));

    if (!isExamMode) {
      const isCorrect = optionIndex === currentQuestion.correctIndex;
      setStreak(s => (isCorrect ? s + 1 : 0));
    }
  };

  const buildTopicMastery = () => {
    const topicMap: Record<string, { correct: number; total: number }> = {};
    questions.forEach(q => {
      const tag = q.topicTag || 'General';
      if (!topicMap[tag]) topicMap[tag] = { correct: 0, total: 0 };
      topicMap[tag].total += 1;
      if (selectedAnswers[q.id] === q.correctIndex) {
        topicMap[tag].correct += 1;
      }
    });
    return topicMap;
  };

  const handleCompleteQuiz = () => {
    setIsCompleted(true);
    const correctCount = questions.filter(q => selectedAnswers[q.id] === q.correctIndex).length;
    const percentage = Math.round((correctCount / questions.length) * 100);

    const attempt: UserQuizAttempt = {
      score: correctCount,
      total: questions.length,
      percentage,
      completedAt: new Date().toISOString(),
      timeSpentSeconds: timerSeconds,
      selectedAnswers,
      topicMastery: buildTopicMastery(),
    };

    if (onQuizComplete) onQuizComplete(attempt);
  };

  const handleRestart = () => {
    setSelectedAnswers({});
    setShowHint({});
    setIsCompleted(false);
    setFilterIncorrectOnly(false);
    setCurrentIndex(0);
    setTimerSeconds(0);
    setStreak(0);
  };

  const answeredCount = Object.keys(selectedAnswers).length;
  const currentAnswer = selectedAnswers[currentQuestion?.id];
  const isCurrentAnswered = currentAnswer !== undefined;
  const isCurrentCorrect = isCurrentAnswered && currentAnswer === currentQuestion.correctIndex;

  const correctCount = questions.filter(q => selectedAnswers[q.id] === q.correctIndex).length;
  const scorePercentage = Math.round((correctCount / questions.length) * 100);
  const topicEntries = Object.entries(buildTopicMastery());

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const optLetters = ['A', 'B', 'C', 'D', 'E'];

  return (
    <div className="space-y-4">
      {/* Control bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl">
        <div
          role="group"
          aria-label="Quiz mode"
          className="inline-flex p-0.5 bg-[var(--bg-subtle)] border border-[var(--border-default)] rounded-lg"
        >
          <button
            type="button"
            disabled={isCompleted || answeredCount > 0}
            onClick={() => setIsExamMode(false)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              !isExamMode
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            } ${answeredCount > 0 ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            Practice
          </button>
          <button
            type="button"
            disabled={isCompleted || answeredCount > 0}
            onClick={() => setIsExamMode(true)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              isExamMode
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            } ${answeredCount > 0 ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            Exam simulation
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)] tabular-nums">
          <span className="inline-flex items-center gap-1.5 font-mono">
            <Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            {formatTime(timerSeconds)}
          </span>
          {!isExamMode && streak >= 2 && (
            <span className="px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)] font-medium">
              {streak} in a row
            </span>
          )}
          <span className="font-medium text-[var(--text-primary)]">
            {answeredCount} / {questions.length} answered
          </span>
        </div>
      </div>

      {isCompleted ? (
        /* Results presentation */
        <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl overflow-hidden">
          <div className="p-6 sm:p-8 border-b border-[var(--border-default)] flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-2 max-w-md">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-text)]">
                Assessment complete
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                {scorePercentage >= 80
                  ? 'Strong mastery of this lecture'
                  : scorePercentage >= 60
                  ? 'Solid foundation with a few gaps'
                  : 'Review recommended before testing again'}
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                {correctCount} of {questions.length} questions answered correctly. Use topic breakdown below to target revision.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 sm:gap-6 shrink-0 tabular-nums">
              <div>
                <span className="text-xs text-[var(--text-muted)]">Score</span>
                <p className="text-3xl font-semibold text-[var(--accent-text)] mt-0.5">
                  {scorePercentage}%
                </p>
              </div>
              <div>
                <span className="text-xs text-[var(--text-muted)]">Correct</span>
                <p className="text-3xl font-semibold text-[var(--text-primary)] mt-0.5">
                  {correctCount}/{questions.length}
                </p>
              </div>
              <div>
                <span className="text-xs text-[var(--text-muted)]">Time</span>
                <p className="text-3xl font-semibold font-mono text-[var(--text-primary)] mt-0.5">
                  {formatTime(timerSeconds)}
                </p>
              </div>
            </div>
          </div>

          {/* Topic mastery breakdown */}
          {topicEntries.length > 0 && (
            <div className="p-6 sm:p-8 border-b border-[var(--border-default)] space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Topic breakdown
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {topicEntries.map(([topic, stats]) => {
                  const pct = Math.round((stats.correct / stats.total) * 100);
                  return (
                    <div key={topic} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[var(--text-primary)] truncate pr-2">
                          {topic}
                        </span>
                        <span className="text-[var(--text-muted)] tabular-nums shrink-0">
                          {stats.correct}/{stats.total} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            pct >= 70 ? 'bg-[var(--success)]' : pct >= 40 ? 'bg-[var(--warning)]' : 'bg-[var(--danger)]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Result actions */}
          <div className="px-6 py-4 bg-[var(--bg-subtle)] flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[var(--bg-surface)] hover:bg-[var(--bg-muted)] border border-[var(--border-default)] text-[var(--text-primary)] font-medium text-xs rounded-lg transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry all</span>
            </button>

            {correctCount < questions.length && (
              <button
                type="button"
                onClick={() => {
                  setFilterIncorrectOnly(true);
                  setIsCompleted(false);
                  setCurrentIndex(0);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[var(--danger-soft)] border border-[var(--danger-border)] text-[var(--danger)] font-medium text-xs rounded-lg transition-colors"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Review missed ({questions.length - correctCount})</span>
              </button>
            )}

            {correctCount < questions.length && onAskTutor && (
              <button
                type="button"
                onClick={() => {
                  const firstMissed = questions.find(
                    q => selectedAnswers[q.id] !== undefined && selectedAnswers[q.id] !== q.correctIndex
                  );
                  if (firstMissed) onAskTutor(firstMissed, selectedAnswers[firstMissed.id]);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium text-xs rounded-lg transition-colors"
              >
                <MessageSquareText className="w-3.5 h-3.5" />
                <span>Diagnose mistakes with Tutor</span>
              </button>
            )}

            {onSwitchToCheatsheet && (
              <button
                type="button"
                onClick={onSwitchToCheatsheet}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[var(--bg-surface)] hover:bg-[var(--bg-muted)] border border-[var(--border-default)] text-[var(--text-secondary)] font-medium text-xs rounded-lg transition-colors"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Cheatsheet</span>
              </button>
            )}

            {onOpenExport && (
              <button
                type="button"
                onClick={onOpenExport}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[var(--bg-surface)] hover:bg-[var(--bg-muted)] border border-[var(--border-default)] text-[var(--text-secondary)] font-medium text-xs rounded-lg transition-colors ml-auto"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Export PDF</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Active question card */
        <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl overflow-hidden">
          {/* Question navigator strip */}
          <div className="px-4 sm:px-6 py-3 bg-[var(--bg-subtle)] border-b border-[var(--border-default)] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {displayQuestions.map((q, idx) => {
              const isAnswered = selectedAnswers[q.id] !== undefined;
              const isCurrent = idx === currentIndex;
              const isCorrect = isAnswered && selectedAnswers[q.id] === q.correctIndex;

              let pillStyle =
                'bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]';

              if (isAnswered) {
                if (!isExamMode) {
                  pillStyle = isCorrect
                    ? 'bg-[var(--success-soft)] border border-[var(--success-border)] text-[var(--success)] font-semibold'
                    : 'bg-[var(--danger-soft)] border border-[var(--danger-border)] text-[var(--danger)] font-semibold';
                } else {
                  pillStyle = 'bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-text)] font-semibold';
                }
              }

              if (isCurrent) {
                pillStyle += ' ring-2 ring-[var(--accent)] ring-offset-1 ring-offset-[var(--bg-subtle)]';
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Question ${idx + 1}`}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`w-7 h-7 rounded-md flex items-center justify-center text-xs tabular-nums transition-colors shrink-0 ${pillStyle}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {/* Metadata row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="px-2 py-0.5 font-medium bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)] rounded-md">
                  {currentQuestion.topicTag || 'Core concept'}
                </span>
                <span className="px-2 py-0.5 font-medium capitalize bg-[var(--bg-subtle)] text-[var(--text-secondary)] rounded-md">
                  {currentQuestion.difficulty}
                </span>
                {currentQuestion.bloomsLevel && (
                  <span className="px-2 py-0.5 font-medium bg-[var(--bg-subtle)] text-[var(--text-muted)] rounded-md">
                    {currentQuestion.bloomsLevel}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => onSeekVideo(currentQuestion.timestampSeconds)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-medium text-[var(--accent-text)] bg-[var(--accent-soft)] hover:border-[var(--accent)] border border-[var(--accent-border)] rounded-md transition-colors"
              >
                <Play className="w-3 h-3" />
                <span>{currentQuestion.timestampFormatted}</span>
              </button>
            </div>

            {/* Question stem */}
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
                Question {currentIndex + 1} of {displayQuestions.length}
              </p>
              <h3 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] leading-snug">
                {currentQuestion.question}
              </h3>
            </div>

            {/* Options */}
            <div className="space-y-2.5">
              {currentQuestion.options.map((optionText, optIdx) => {
                const isSelected = currentAnswer === optIdx;
                const isCorrectOpt = optIdx === currentQuestion.correctIndex;
                const showResult = !isExamMode && isCurrentAnswered;

                let cardStyle =
                  'bg-[var(--bg-inset)] border-[var(--border-default)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]';

                let badgeStyle = 'bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-secondary)]';

                if (showResult) {
                  if (isCorrectOpt) {
                    cardStyle = 'bg-[var(--success-soft)] border-[var(--success-border)] text-[var(--text-primary)]';
                    badgeStyle = 'bg-[var(--success)] border-[var(--success)] text-white';
                  } else if (isSelected) {
                    cardStyle = 'bg-[var(--danger-soft)] border-[var(--danger-border)] text-[var(--text-primary)]';
                    badgeStyle = 'bg-[var(--danger)] border-[var(--danger)] text-white';
                  } else {
                    cardStyle = 'bg-[var(--bg-surface)] border-[var(--border-default)] text-[var(--text-muted)] opacity-70';
                  }
                } else if (isSelected) {
                  cardStyle = 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--text-primary)]';
                  badgeStyle = 'bg-[var(--accent)] border-[var(--accent)] text-white';
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleSelectOption(optIdx)}
                    disabled={showResult}
                    className={`w-full px-4 py-3.5 rounded-lg border text-left transition-colors flex items-start gap-3 ${cardStyle}`}
                  >
                    <span
                      className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-mono font-semibold shrink-0 transition-colors ${badgeStyle}`}
                    >
                      {showResult && isCorrectOpt ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : showResult && isSelected ? (
                        <XCircle className="w-3.5 h-3.5" />
                      ) : (
                        optLetters[optIdx] || optIdx + 1
                      )}
                    </span>

                    <div className="flex-1 min-w-0 pt-0.5">
                      <p className="text-sm leading-relaxed">{optionText}</p>
                      {showResult && currentQuestion.optionExplanations?.[optIdx] && (
                        <p className="text-xs mt-1.5 text-[var(--text-secondary)] leading-relaxed">
                          {currentQuestion.optionExplanations[optIdx]}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Hint */}
            {currentQuestion.hint && !isCurrentAnswered && (
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setShowHint(h => ({ ...h, [currentQuestion.id]: !h[currentQuestion.id] }))
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-[var(--warning)]" />
                  <span>{showHint[currentQuestion.id] ? 'Hide hint' : 'Show hint'}</span>
                </button>
                {showHint[currentQuestion.id] && (
                  <div className="mt-2 p-3 bg-[var(--warning-soft)] border border-[var(--warning-border)] rounded-lg text-xs text-[var(--text-primary)] leading-relaxed">
                    {currentQuestion.hint}
                  </div>
                )}
              </div>
            )}

            {/* Explanation panel */}
            {!isExamMode && isCurrentAnswered && (
              <div
                className={`p-4 rounded-lg border text-xs sm:text-sm space-y-3 ${
                  isCurrentCorrect
                    ? 'bg-[var(--success-soft)] border-[var(--success-border)]'
                    : 'bg-[var(--danger-soft)] border-[var(--danger-border)]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 font-semibold ${
                      isCurrentCorrect ? 'text-[var(--success)]' : 'text-[var(--danger)]'
                    }`}
                  >
                    {isCurrentCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Correct</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        <span>Incorrect</span>
                      </>
                    )}
                  </span>

                  <button
                    type="button"
                    onClick={() => onSeekVideo(currentQuestion.timestampSeconds)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-2"
                  >
                    <Play className="w-3 h-3" />
                    <span>Watch at {currentQuestion.timestampFormatted}</span>
                  </button>
                </div>

                <p className="text-[var(--text-primary)] leading-relaxed">
                  {currentQuestion.explanation}
                </p>

                {onAskTutor && (
                  <div className="pt-2 border-t border-[var(--border-default)]/50 flex justify-end">
                    <button
                      type="button"
                      onClick={() => onAskTutor(currentQuestion, currentAnswer)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors"
                    >
                      <MessageSquareText className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                      <span>{isCurrentCorrect ? 'Explore deeper with Tutor' : 'Explain mistake with Tutor'}</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bottom navigation */}
          <div className="px-5 sm:px-6 py-3.5 bg-[var(--bg-subtle)] border-t border-[var(--border-default)] flex items-center justify-between">
            <button
              type="button"
              onClick={() => setCurrentIndex(i => Math.max(0, i - 1))}
              disabled={currentIndex === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)] rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            {currentIndex < displayQuestions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex(i => Math.min(displayQuestions.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium text-xs rounded-lg transition-colors"
              >
                <span>Next question</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCompleteQuiz}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium text-xs rounded-lg transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>Submit &amp; view results</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
