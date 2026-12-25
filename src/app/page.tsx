'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  BookOpen,
  Clock,
  FileDown,
  ArrowLeft,
  PlusCircle,
  LayoutGrid,
  Award,
} from 'lucide-react';
import {
  LectureStudySet,
  QuizGenerationRequest,
  UserQuizAttempt,
  StudentUser,
  UniversitySolvedExam,
  TutorConversation,
  TutorContext,
  QuizQuestion,
  UserUsageSummary,
} from '@/types';
import { Navbar } from '@/components/Navbar';
import { WorkspaceOverview } from '@/components/WorkspaceOverview';
import { LectureInput } from '@/components/LectureInput';
import { VideoPlayer } from '@/components/VideoPlayer';
import { QuizInterface } from '@/components/QuizInterface';
import { SummaryNotes } from '@/components/SummaryNotes';
import { CheatsheetView } from '@/components/CheatsheetView';
import { ExportModal } from '@/components/ExportModal';
import { HistoryDrawer } from '@/components/HistoryDrawer';
import { ApiKeyModal } from '@/components/ApiKeyModal';
import { AuthModal } from '@/components/AuthModal';
import { UniversityQuestionSolver } from '@/components/UniversityQuestionSolver';
import { AITutorView } from '@/components/AITutorView';
import { StudentCopilotView } from '@/components/copilot/StudentCopilotView';
import { ProUpgradeModal } from '@/components/ProUpgradeModal';
import { ApkDownloadSection } from '@/components/ApkDownloadSection';
import { AccountSubscriptionView } from '@/components/AccountSubscriptionView';
import { LegalModals, LegalModalType } from '@/components/LegalModals';
import { Footer } from '@/components/Footer';
import { SUBSCRIPTION_ENABLED } from '@/config/subscription';
import {
  getSavedStudySets,
  saveStudySet,
  deleteStudySet,
  saveQuizAttempt,
  getStoredApiKey,
  fetchAndMergeCloudStudySets,
  clearLocalStorageStudySets,
  getSavedSolvedExams,
  saveSolvedExam,
  deleteSolvedExam,
  fetchAndMergeCloudSolvedExams,
  getSavedTutorConversations,
  deleteTutorConversation,
  fetchAndMergeCloudTutorConversations,
} from '@/lib/storage';
import { getCurrentStudent, signOutStudent, onAuthStateChange, getAuthHeaders } from '@/lib/auth';
import { SAMPLE_STUDY_SET } from '@/lib/sampleData';

export default function Home() {
  const [studySet, setStudySet] = useState<LectureStudySet | null>(null);
  const [savedSets, setSavedSets] = useState<LectureStudySet[]>([]);
  const [savedExams, setSavedExams] = useState<UniversitySolvedExam[]>([]);
  const [activeSolvedExam, setActiveSolvedExam] = useState<UniversitySolvedExam | null>(null);
  const [savedTutorConversations, setSavedTutorConversations] = useState<TutorConversation[]>([]);
  const [activeTutorConversation, setActiveTutorConversation] = useState<TutorConversation | null>(null);
  const [tutorContext, setTutorContext] = useState<TutorContext | null>(null);
  const [activeTab, setActiveTab] = useState<'cheatsheet' | 'quiz' | 'summary'>('cheatsheet');
  const [appMode, setAppMode] = useState<'youtube' | 'examSolver' | 'tutor' | 'copilot'>('youtube');
  const [currentVideoTimestamp, setCurrentVideoTimestamp] = useState<number | undefined>(undefined);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCloudConnected, setIsCloudConnected] = useState(false);
  const [currentUser, setCurrentUser] = useState<StudentUser | null>(null);

  // Subscription & Daily AI Quota State
  const [userUsage, setUserUsage] = useState<UserUsageSummary | null>(null);
  const [isPro, setIsPro] = useState(false);

  // Modals & Drawers
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState(false);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalInitialMode, setAuthModalInitialMode] = useState<'signin' | 'signup' | 'forgot' | 'new_password'>('signin');
  const [proModalOpen, setProModalOpen] = useState(false);
  const [apkModalOpen, setApkModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [legalModalType, setLegalModalType] = useState<LegalModalType>(null);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [hasServerKey, setHasServerKey] = useState(false);

  const refreshUserUsage = useCallback(async (userId?: string, userEmail?: string) => {
    try {
      const targetUserId = userId ?? currentUser?.id;
      const targetEmail = userEmail ?? currentUser?.email;
      const params = new URLSearchParams();
      if (targetUserId) params.set('userId', targetUserId);
      if (targetEmail) params.set('email', targetEmail);

      const url = `/api/user/usage${params.toString() ? `?${params.toString()}` : ''}`;
      const authHeaders = await getAuthHeaders();
      const res = await fetch(url, { headers: authHeaders });
      const data = await res.json();
      if (data.success) {
        setUserUsage(data);
        setIsPro(Boolean(data.isPro));
      }
    } catch (err) {
      console.warn('Failed to fetch user usage/quota summary:', err);
    }
  }, [currentUser?.id, currentUser?.email]);

  useEffect(() => {
    const initialSets = getSavedStudySets();
    setSavedSets(initialSets);
    const initialExams = getSavedSolvedExams();
    setSavedExams(initialExams);
    const initialTutorConvs = getSavedTutorConversations();
    setSavedTutorConversations(initialTutorConvs);
    const localKey = getStoredApiKey();

    fetch('/api/status')
      .then(res => res.json())
      .then(data => {
        const serverActive = Boolean(data?.hasServerKey);
        setHasServerKey(serverActive);
        setHasApiKey(Boolean(localKey || serverActive));
      })
      .catch(() => {
        setHasApiKey(Boolean(localKey));
      });

    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const authErr = urlParams.get('auth_error');
      const passwordReset = urlParams.get('password_reset');
      if (authErr) {
        alert(decodeURIComponent(authErr));
        window.history.replaceState({}, '', window.location.pathname);
      } else if (passwordReset) {
        setAuthModalInitialMode('new_password');
        setAuthModalOpen(true);
        window.history.replaceState({}, '', window.location.pathname);
      }
    }

    getCurrentStudent().then(student => {
      setCurrentUser(student);
      if (student) {
        refreshUserUsage(student.id, student.email);
        fetchAndMergeCloudStudySets(student.id).then(({ sets, isCloudConnected }) => {
          setSavedSets(sets);
          setIsCloudConnected(isCloudConnected);
        });
        fetchAndMergeCloudSolvedExams(student.id).then(({ exams }) => {
          setSavedExams(exams);
        });
        fetchAndMergeCloudTutorConversations(student.id).then(({ conversations }) => {
          setSavedTutorConversations(conversations);
        });
      } else {
        refreshUserUsage();
      }
    });

    const unsubscribe = onAuthStateChange(student => {
      setCurrentUser(student);
      if (student) {
        refreshUserUsage(student.id, student.email);
        fetchAndMergeCloudStudySets(student.id).then(({ sets, isCloudConnected }) => {
          setSavedSets(sets);
          setIsCloudConnected(isCloudConnected);
        });
        fetchAndMergeCloudSolvedExams(student.id).then(({ exams }) => {
          setSavedExams(exams);
        });
        fetchAndMergeCloudTutorConversations(student.id).then(({ conversations }) => {
          setSavedTutorConversations(conversations);
        });
      } else {
        refreshUserUsage();
        clearLocalStorageStudySets();
        setSavedSets([SAMPLE_STUDY_SET]);
        setSavedExams([]);
        setSavedTutorConversations([]);
        setActiveSolvedExam(null);
        setActiveTutorConversation(null);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [refreshUserUsage]);

  const handleSignOut = async () => {
    await signOutStudent();
    setCurrentUser(null);
    setIsPro(false);
    setUserUsage(null);
    clearLocalStorageStudySets();
    setSavedSets([SAMPLE_STUDY_SET]);
    setSavedExams([]);
    setSavedTutorConversations([]);
    setActiveSolvedExam(null);
    setActiveTutorConversation(null);
    refreshUserUsage();
  };

  const handleAskTutorFromQuiz = (question: QuizQuestion, selectedOptionIndex?: number) => {
    const context: TutorContext = {
      type: 'mistake',
      lectureTitle: studySet?.videoTitle || 'Lecture Quiz',
      videoId: studySet?.videoId,
      videoUrl: studySet?.videoUrl,
      timestampSeconds: question.timestampSeconds,
      timestampFormatted: question.timestampFormatted,
      questionText: question.question,
      options: question.options,
      correctAnswer: question.options[question.correctIndex],
      studentSelectedAnswer: selectedOptionIndex !== undefined ? question.options[selectedOptionIndex] : undefined,
      explanation: question.explanation,
      topicTag: question.topicTag || 'Quiz Question',
    };
    setTutorContext(context);
    setActiveTutorConversation(null);
    setAppMode('tutor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAskTutorFromCheatsheet = (context: TutorContext) => {
    setTutorContext(context);
    setActiveTutorConversation(null);
    setAppMode('tutor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerateQuiz = async (request: QuizGenerationRequest) => {
    setIsGenerating(true);
    try {
      const storedKey = getStoredApiKey();
      const payload: QuizGenerationRequest = {
        ...request,
        apiKey: storedKey || undefined,
        userId: currentUser?.id,
        userEmail: currentUser?.email,
      };

      const authHeaders = await getAuthHeaders();
      const res = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        if (SUBSCRIPTION_ENABLED && (data?.limitReached || data?.proRequired)) {
          setProModalOpen(true);
        }
        if (data?.error?.includes('Gemini API key is required')) {
          setApiKeyModalOpen(true);
        }
        throw new Error(data?.error || 'Failed to generate quiz.');
      }

      const newStudySet: LectureStudySet = {
        ...data.studySet,
        userId: currentUser?.id,
      };
      setStudySet(newStudySet);
      saveStudySet(newStudySet);
      setSavedSets(getSavedStudySets());
      setActiveTab('cheatsheet');
      refreshUserUsage(currentUser?.id, currentUser?.email);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleLoadSample = () => {
    setStudySet(SAMPLE_STUDY_SET);
    saveStudySet(SAMPLE_STUDY_SET);
    setSavedSets(getSavedStudySets());
    setActiveTab('cheatsheet');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSeekVideo = (seconds: number) => {
    setCurrentVideoTimestamp(seconds);
  };

  const handleQuizComplete = (attempt: UserQuizAttempt) => {
    if (!studySet) return;
    const updated = saveQuizAttempt(studySet.id, attempt);
    if (updated) {
      setStudySet(updated);
      setSavedSets(getSavedStudySets());
    }
  };

  const handleDeleteSavedSet = (id: string) => {
    deleteStudySet(id);
    const updated = getSavedStudySets();
    setSavedSets(updated);
    if (studySet?.id === id) {
      setStudySet(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[var(--accent)] selection:text-white">
      <Navbar
        onOpenApiKeyModal={() => setApiKeyModalOpen(true)}
        onOpenHistory={() => setHistoryDrawerOpen(true)}
        onNewQuiz={() => {
          setStudySet(null);
          setActiveSolvedExam(null);
          setActiveTutorConversation(null);
          setTutorContext(null);
          setAppMode('youtube');
        }}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        onSignOut={handleSignOut}
        onOpenUpgradeModal={() => setProModalOpen(true)}
        onOpenApkModal={() => setApkModalOpen(true)}
        onOpenAccountModal={() => setAccountModalOpen(true)}
        currentUser={currentUser}
        savedCount={savedSets.length + savedExams.length + savedTutorConversations.length}
        hasApiKey={hasApiKey}
        isPro={isPro}
        appMode={appMode}
        onSwitchMode={mode => {
          if (mode === 'youtube') {
            setActiveSolvedExam(null);
          }
          setAppMode(mode);
        }}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-20 sm:pb-12">
        {appMode === 'copilot' ? (
          <StudentCopilotView
            userId={currentUser?.id}
            userEmail={currentUser?.email}
            hasServerKey={hasServerKey}
            onOpenApiKeyModal={() => setApiKeyModalOpen(true)}
            onOpenAuthModal={() => setAuthModalOpen(true)}
          />
        ) : appMode === 'tutor' ? (
          <AITutorView
            initialContext={tutorContext}
            onClearContext={() => setTutorContext(null)}
            onBackToStudy={() => {
              if (studySet) {
                setAppMode('youtube');
              } else if (activeSolvedExam) {
                setAppMode('examSolver');
              } else {
                setAppMode('youtube');
              }
            }}
            userId={currentUser?.id}
            userEmail={currentUser?.email}
            hasServerKey={hasServerKey}
            onOpenApiKeyModal={() => setApiKeyModalOpen(true)}
            activeConversation={activeTutorConversation}
            onConversationUpdated={() => setSavedTutorConversations(getSavedTutorConversations())}
            isPro={isPro}
            onOpenUpgradeModal={() => setProModalOpen(true)}
            onPracticeTopic={() => {
              setAppMode('youtube');
              setStudySet(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : appMode === 'examSolver' ? (
          <UniversityQuestionSolver
            onBackToYouTube={() => {
              setActiveSolvedExam(null);
              setAppMode('youtube');
            }}
            apiKey={getStoredApiKey()}
            hasServerKey={hasServerKey}
            onOpenApiKeyModal={() => setApiKeyModalOpen(true)}
            userId={currentUser?.id}
            userEmail={currentUser?.email}
            activeSolvedExam={activeSolvedExam}
            onExamSolved={exam => {
              saveSolvedExam(exam);
              setSavedExams(getSavedSolvedExams());
            }}
            usageSummary={userUsage}
            isPro={isPro}
            onOpenUpgradeModal={() => setProModalOpen(true)}
            onQuotaUsed={() => refreshUserUsage(currentUser?.id, currentUser?.email)}
          />
        ) : !studySet ? (
          <WorkspaceOverview
            currentUser={currentUser}
            savedSets={savedSets}
            savedExams={savedExams}
            savedTutorConversations={savedTutorConversations}
            usageSummary={userUsage}
            isPro={isPro}
            onSwitchMode={mode => {
              if (mode === 'youtube') setActiveSolvedExam(null);
              setAppMode(mode);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenLibrary={() => setHistoryDrawerOpen(true)}
            onOpenAuthModal={() => setAuthModalOpen(true)}
            onOpenUpgradeModal={() => setProModalOpen(true)}
            onSelectStudySet={set => {
              setStudySet(set);
              setActiveTab('cheatsheet');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectExam={exam => {
              setActiveSolvedExam(exam);
              setAppMode('examSolver');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectTutorConversation={conv => {
              setActiveTutorConversation(conv);
              setTutorContext(conv.context || null);
              setAppMode('tutor');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onLoadSample={handleLoadSample}
          >
            <LectureInput
              onGenerate={handleGenerateQuiz}
              isLoading={isGenerating}
              onLoadSample={handleLoadSample}
              usageSummary={userUsage}
              isPro={isPro}
              onOpenUpgradeModal={() => setProModalOpen(true)}
            />
          </WorkspaceOverview>
        ) : (
          /* Active Study Set Workspace */
          <div className="space-y-6">
            {/* Workspace Header */}
            <div className="p-5 sm:p-6 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setStudySet(null)}
                    className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] mr-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                  <span className="text-[var(--border-strong)]" aria-hidden="true">/</span>
                  <span className="px-2 py-0.5 text-[11px] font-medium capitalize bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)] rounded-md">
                    {studySet.difficulty}
                  </span>
                  <span className="text-[var(--text-muted)] tabular-nums">
                    {studySet.questions.length} questions
                  </span>
                </div>

                <h1 className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)] tracking-tight line-clamp-2">
                  {studySet.videoTitle}
                </h1>
                <p className="text-xs text-[var(--text-muted)]">{studySet.channelTitle}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setExportModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-default)] rounded-lg transition-colors"
                >
                  <FileDown className="w-4 h-4 text-[var(--text-muted)]" />
                  <span>Export</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStudySet(null)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)] rounded-lg transition-colors"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>New lecture</span>
                </button>
              </div>
            </div>

            {/* Study Workspace Split View */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Embedded Video & Chapter Timeline */}
              <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-20">
                <VideoPlayer
                  videoId={studySet.videoId}
                  currentTimestamp={currentVideoTimestamp}
                />

                {studySet.chapters && studySet.chapters.length > 0 && (
                  <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        <span>Chapters</span>
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)]">Click to seek</span>
                    </div>

                    <div className="space-y-1 max-h-56 overflow-y-auto pr-1 scrollbar-thin">
                      {studySet.chapters.map((ch, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSeekVideo(ch.timestampSeconds)}
                          className="w-full px-2.5 py-2 rounded-lg text-left text-xs hover:bg-[var(--bg-subtle)] transition-colors flex items-center justify-between gap-2 group"
                        >
                          <span className="font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] line-clamp-1">
                            {ch.title}
                          </span>
                          <span className="font-mono text-[11px] text-[var(--accent-text)] tabular-nums shrink-0">
                            {ch.timestampFormatted}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Clean Underline Tabs + Active Panel */}
              <div className="lg:col-span-7 space-y-6">
                <div
                  role="tablist"
                  aria-label="Study material view"
                  className="flex items-center gap-1 border-b border-[var(--border-default)]"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'cheatsheet'}
                    onClick={() => setActiveTab('cheatsheet')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
                      activeTab === 'cheatsheet'
                        ? 'border-[var(--accent)] text-[var(--accent-text)]'
                        : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                    <span>Cheatsheet</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'quiz'}
                    onClick={() => setActiveTab('quiz')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors tabular-nums ${
                      activeTab === 'quiz'
                        ? 'border-[var(--accent)] text-[var(--accent-text)]'
                        : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Award className="w-4 h-4" />
                    <span>Quiz ({studySet.questions.length})</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'summary'}
                    onClick={() => setActiveTab('summary')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
                      activeTab === 'summary'
                        ? 'border-[var(--accent)] text-[var(--accent-text)]'
                        : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Summary</span>
                  </button>
                </div>

                {activeTab === 'cheatsheet' && (
                  <CheatsheetView
                    studySet={studySet}
                    onSeekVideo={handleSeekVideo}
                    onOpenExport={() => setExportModalOpen(true)}
                    onAskTutor={handleAskTutorFromCheatsheet}
                  />
                )}

                {activeTab === 'quiz' && (
                  <QuizInterface
                    questions={studySet.questions}
                    onSeekVideo={handleSeekVideo}
                    onQuizComplete={handleQuizComplete}
                    onSwitchToCheatsheet={() => setActiveTab('cheatsheet')}
                    onOpenExport={() => setExportModalOpen(true)}
                    onAskTutor={handleAskTutorFromQuiz}
                  />
                )}

                {activeTab === 'summary' && (
                  <SummaryNotes
                    studySet={studySet}
                    onSeekVideo={handleSeekVideo}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <ApiKeyModal
        isOpen={apiKeyModalOpen}
        onClose={() => setApiKeyModalOpen(false)}
        onKeySaved={() => setHasApiKey(Boolean(getStoredApiKey() || hasServerKey))}
        hasServerKey={hasServerKey}
      />

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalInitialMode}
        onClose={() => {
          setAuthModalOpen(false);
          setAuthModalInitialMode('signin');
        }}
        onAuthSuccess={user => {
          setCurrentUser(user);
          refreshUserUsage(user.id, user.email);
          fetchAndMergeCloudStudySets(user.id).then(({ sets, isCloudConnected }) => {
            setSavedSets(sets);
            setIsCloudConnected(isCloudConnected);
          });
          fetchAndMergeCloudSolvedExams(user.id).then(({ exams }) => {
            setSavedExams(exams);
          });
          fetchAndMergeCloudTutorConversations(user.id).then(({ conversations }) => {
            setSavedTutorConversations(conversations);
          });
        }}
      />

      <HistoryDrawer
        isOpen={historyDrawerOpen}
        onClose={() => setHistoryDrawerOpen(false)}
        savedSets={savedSets}
        savedExams={savedExams}
        savedTutorConversations={savedTutorConversations}
        currentSetId={studySet?.id}
        isCloudConnected={isCloudConnected}
        currentUser={currentUser}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        onRefreshSets={() => {
          setSavedSets(getSavedStudySets());
          setSavedExams(getSavedSolvedExams());
          setSavedTutorConversations(getSavedTutorConversations());
        }}
        onSelectSet={set => {
          setStudySet(set);
          setActiveSolvedExam(null);
          setActiveTutorConversation(null);
          setAppMode('youtube');
          setActiveTab('cheatsheet');
        }}
        onDeleteSet={handleDeleteSavedSet}
        onSelectExam={exam => {
          setActiveSolvedExam(exam);
          setActiveTutorConversation(null);
          setAppMode('examSolver');
        }}
        onDeleteExam={id => {
          deleteSolvedExam(id);
          setSavedExams(getSavedSolvedExams());
          if (activeSolvedExam?.id === id) {
            setActiveSolvedExam(null);
          }
        }}
        onSelectTutorConversation={conv => {
          setActiveTutorConversation(conv);
          setTutorContext(conv.context || null);
          setAppMode('tutor');
        }}
        onDeleteTutorConversation={id => {
          deleteTutorConversation(id);
          setSavedTutorConversations(getSavedTutorConversations());
          if (activeTutorConversation?.id === id) {
            setActiveTutorConversation(null);
          }
        }}
      />

      <ProUpgradeModal
        isOpen={proModalOpen}
        onClose={() => setProModalOpen(false)}
        user={currentUser}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        onUpgradeSuccess={() => {
          refreshUserUsage();
        }}
      />

      <ApkDownloadSection
        isOpen={apkModalOpen}
        onClose={() => setApkModalOpen(false)}
      />

      {accountModalOpen && (
        <AccountSubscriptionView
          user={currentUser}
          usageSummary={userUsage}
          isPro={isPro}
          onOpenUpgradeModal={() => setProModalOpen(true)}
          onOpenApkModal={() => setApkModalOpen(true)}
          onOpenLegalModal={type => setLegalModalType(type)}
          onLogout={handleSignOut}
          onClose={() => setAccountModalOpen(false)}
        />
      )}

      <LegalModals
        type={legalModalType}
        onClose={() => setLegalModalType(null)}
      />

      {studySet && (
        <ExportModal
          isOpen={exportModalOpen}
          onClose={() => setExportModalOpen(false)}
          studySet={studySet}
        />
      )}

      <Footer
        onSwitchMode={mode => {
          if (mode === 'youtube') {
            setActiveSolvedExam(null);
          }
          setAppMode(mode);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenHistory={() => setHistoryDrawerOpen(true)}
        onOpenApkModal={() => setApkModalOpen(true)}
        onOpenLegalModal={type => setLegalModalType(type)}
      />
    </div>
  );
}
