'use client';

import React, { useState, useRef } from 'react';
import {
  FileDown,
  BookOpen,
  CheckCircle2,
  Copy,
  Check,
  AlertCircle,
  Clock,
  ArrowRight,
  RotateCcw,
  FileText,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  Code,
  Upload,
  File,
  X,
  Loader2,
  GitBranch,
  ListChecks,
  MessageSquare,
  Send,
} from 'lucide-react';
import { SolvedQuestionItem, UniversitySolvedExam, UserUsageSummary } from '@/types';
import { SUBSCRIPTION_ENABLED } from '@/config/subscription';
import { exportUniversityExamPdf } from '@/lib/examPdfExport';
import { MermaidRenderer } from '@/components/MermaidRenderer';
import { SafeMarkdown } from '@/components/tutor/SafeMarkdown';
import { getAuthHeaders } from '@/lib/auth';
import { saveSolvedExam } from '@/lib/storage';

const SAMPLE_EXAMS = [
  {
    title: 'DSA & Algorithms',
    subject: 'Data Structures & Algorithms (CS201)',
    level: 'Undergraduate / B.Tech / BSC / BA',
    text: `Q1. Define Big-O notation and state the time complexity of binary search. [2 Marks]

Q2. Explain the working principle of a Hash Table with collision resolution using Chaining. [5 Marks]

Q3. Compare Depth First Search (DFS) and Breadth First Search (BFS) in detail. Discuss their time/space complexity, data structures used, and practical applications in shortest-path finding and cycle detection. [10 Marks]

Q4. Design and analyze Dijkstra's Shortest Path Algorithm for weighted graphs with non-negative edge weights. Provide step-by-step execution, prove optimality, discuss edge cases, and analyze complexity with an adjacency list and Min-Heap. [15 Marks]`,
  },
  {
    title: 'Operating Systems',
    subject: 'Operating Systems (CS302)',
    level: 'Undergraduate / B.Tech / BSC / BA',
    text: `Q1. What is the difference between a Process and a Thread? [2 Marks]

Q2. What are the four Coffman conditions necessary for a Deadlock to occur? Explain briefly. [5 Marks]

Q3. Explain Virtual Memory management using Paging. Describe the translation of logical address to physical address with Translation Lookaside Buffer (TLB), page faults, and LRU page replacement. [10 Marks]`,
  },
  {
    title: 'Machine Learning',
    subject: 'Machine Learning & Deep Learning (CS450)',
    level: 'Masters / MS / M.Tech / MBA',
    text: `Q1. What is the Vanishing Gradient problem in Deep Neural Networks? [2 Marks]

Q2. Explain the purpose and mathematical formulation of the Softmax Activation Function in multi-class classification. [5 Marks]

Q3. Describe the architecture and forward/backward propagation mechanisms of Convolutional Neural Networks (CNNs). Explain Convolution, Pooling, and Fully-Connected layers with industrial applications in computer vision. [10 Marks]`,
  },
];

interface UniversityQuestionSolverProps {
  onBackToYouTube?: () => void;
  apiKey?: string;
  hasServerKey?: boolean;
  onOpenApiKeyModal?: () => void;
  userId?: string;
  userEmail?: string;
  activeSolvedExam?: UniversitySolvedExam | null;
  onExamSolved?: (exam: UniversitySolvedExam) => void;
  usageSummary?: UserUsageSummary | null;
  isPro?: boolean;
  onOpenUpgradeModal?: () => void;
  onQuotaUsed?: () => void;
}

export function UniversityQuestionSolver({
  apiKey,
  onOpenApiKeyModal,
  userId,
  userEmail,
  activeSolvedExam,
  onExamSolved,
  usageSummary,
  isPro = false,
  onOpenUpgradeModal,
  onQuotaUsed,
}: UniversityQuestionSolverProps) {
  const [subject, setSubject] = useState('Computer Science & Engineering');
  const [academicLevel, setAcademicLevel] = useState('Undergraduate / B.Tech / BSC / BA');
  const [questionsText, setQuestionsText] = useState('');
  const [preferredModel] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [solvedExam, setSolvedExam] = useState<UniversitySolvedExam | null>(activeSolvedExam || null);
  const [copiedQuestionId, setCopiedQuestionId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});

  interface FollowUpChatTurn {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    suggestedFollowUps?: string[];
    diagramMermaid?: string;
    timestamp: string;
  }
  const [followUpsByQuestion, setFollowUpsByQuestion] = useState<Record<number, FollowUpChatTurn[]>>({});
  const [followUpInputByQuestion, setFollowUpInputByQuestion] = useState<Record<number, string>>({});
  const [followUpLoadingByQuestion, setFollowUpLoadingByQuestion] = useState<Record<number, boolean>>({});

  const handleSendFollowUp = async (qIdx: number, promptText?: string) => {
    const currentSol = solvedExam?.solutions?.[qIdx];
    if (!currentSol) return;
    const textToSend = promptText || followUpInputByQuestion[qIdx]?.trim();
    if (!textToSend || followUpLoadingByQuestion[qIdx]) return;

    const currentHistory = followUpsByQuestion[qIdx] || [];
    const userTurn: FollowUpChatTurn = {
      id: `fu-user-${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toISOString(),
    };

    setFollowUpsByQuestion(prev => ({
      ...prev,
      [qIdx]: [...(prev[qIdx] || []), userTurn],
    }));
    setFollowUpInputByQuestion(prev => ({ ...prev, [qIdx]: '' }));
    setFollowUpLoadingByQuestion(prev => ({ ...prev, [qIdx]: true }));

    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch('/api/solve-exam/follow-up', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify({
          questionNumber: currentSol.questionNumber,
          originalQuestion: currentSol.questionText,
          originalAnswer: currentSol.detailedAnswer,
          followUpPrompt: textToSend,
          subject,
          academicLevel,
          apiKey,
          preferredModel,
          history: currentHistory.map(h => ({ role: h.role, text: h.content })),
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await res.json().catch(() => null) : null;
      if (!res.ok || !data) {
        throw new Error(data?.error || 'Failed to process follow-up question.');
      }

      const assistantTurn: FollowUpChatTurn = {
        id: `fu-asst-${Date.now()}`,
        role: 'assistant',
        content: data.answer,
        suggestedFollowUps: data.suggestedFollowUps,
        diagramMermaid: data.diagramMermaid,
        timestamp: new Date().toISOString(),
      };

      setFollowUpsByQuestion(prev => ({
        ...prev,
        [qIdx]: [...(prev[qIdx] || []), assistantTurn],
      }));
      if (onQuotaUsed) onQuotaUsed();
    } catch (err: any) {
      const errorTurn: FollowUpChatTurn = {
        id: `fu-err-${Date.now()}`,
        role: 'assistant',
        content: `**Error:** ${err?.message || 'Failed to generate follow-up response. Check your connection and try again.'}`,
        timestamp: new Date().toISOString(),
      };
      setFollowUpsByQuestion(prev => ({
        ...prev,
        [qIdx]: [...(prev[qIdx] || []), errorTurn],
      }));
    } finally {
      setFollowUpLoadingByQuestion(prev => ({ ...prev, [qIdx]: false }));
    }
  };

  const solverRemaining = usageSummary?.questionSolverRemaining ?? (isPro ? 100 : 2);
  const solverLimit = usageSummary?.questionSolverLimit ?? (isPro ? 100 : 2);
  const isQuotaExhausted = SUBSCRIPTION_ENABLED && !isPro && solverRemaining <= 0;

  React.useEffect(() => {
    if (activeSolvedExam) {
      setSolvedExam(activeSolvedExam);
      const initialExpanded: Record<string, boolean> = {};
      (activeSolvedExam.solutions || []).forEach((_, idx) => {
        initialExpanded[idx] = true;
      });
      setExpandedSolutions(initialExpanded);
    }
  }, [activeSolvedExam]);

  const [uploadedFile, setUploadedFile] = useState<{
    file: File;
    base64: string;
    mimeType: string;
    previewUrl?: string;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileProcess = (file: File) => {
    const validMimes = [
      'application/pdf',
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/webp',
    ];
    if (!validMimes.includes(file.type)) {
      setErrorMessage('Upload a valid PDF document or image (.png, .jpg, .jpeg, .webp).');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setErrorMessage('File exceeds the 15 MB limit. Upload a smaller PDF or image.');
      return;
    }
    setErrorMessage(null);
    const reader = new FileReader();
    reader.onload = e => {
      const base64 = e.target?.result as string;
      const previewUrl = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined;
      setUploadedFile({ file, base64, mimeType: file.type, previewUrl });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveFile = () => {
    if (uploadedFile?.previewUrl) URL.revokeObjectURL(uploadedFile.previewUrl);
    setUploadedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSelectPreset = (preset: (typeof SAMPLE_EXAMS)[0]) => {
    setSubject(preset.subject);
    setAcademicLevel(preset.level);
    setQuestionsText(preset.text);
    handleRemoveFile();
    setErrorMessage(null);
  };

  const handleSolve = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isQuotaExhausted) {
      setErrorMessage(
        'Daily limit of 2 free Question Solver generations reached. Quota resets at 12:00 AM IST (Asia/Kolkata).'
      );
      if (onOpenUpgradeModal) onOpenUpgradeModal();
      return;
    }

    if (questionsText.trim().length < 5 && !uploadedFile) {
      setErrorMessage('Enter exam questions or upload a question paper PDF/image.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch('/api/solve-exam', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify({
          questionsText: questionsText.trim() || undefined,
          subject: subject.trim() || 'University Examination',
          academicLevel,
          apiKey,
          preferredModel: preferredModel || undefined,
          fileBase64: uploadedFile?.base64,
          fileMimeType: uploadedFile?.mimeType,
          fileName: uploadedFile?.file.name,
          userId,
          userEmail,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      let data: any = null;
      if (contentType.includes('application/json')) {
        data = await res.json().catch(() => null);
      } else {
        const textError = await res.text().catch(() => '');
        throw new Error(
          textError.includes('An error occurred') || res.status === 504 || res.status === 500
            ? 'The server took too long to process this question paper. Try again or upload a smaller image.'
            : textError || `Server communication error (${res.status}). Please try again.`
        );
      }

      if (!res.ok || !data?.success) {
        if (data?.isQuotaExceeded && onOpenUpgradeModal) onOpenUpgradeModal();
        if (data?.error?.includes('API key is required') && onOpenApiKeyModal) onOpenApiKeyModal();
        throw new Error(data?.error || 'Failed to solve university exam questions.');
      }

      const newSolvedExam: UniversitySolvedExam = {
        ...data.solvedExam,
        userId: userId || undefined,
      };
      setSolvedExam(newSolvedExam);
      saveSolvedExam(newSolvedExam);
      if (onExamSolved) onExamSolved(newSolvedExam);
      if (onQuotaUsed) onQuotaUsed();

      const initialExpanded: Record<string, boolean> = {};
      (newSolvedExam.solutions || []).forEach((_: any, idx: number) => {
        initialExpanded[idx] = true;
      });
      setExpandedSolutions(initialExpanded);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setErrorMessage(err?.message || 'Error generating exam model answers.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopySingleAnswer = (sol: SolvedQuestionItem, idx: number) => {
    let md = `### ${sol.questionNumber} [${sol.marksAllocated} Marks]: ${sol.questionText}\n\n`;
    md += `**Summary:** ${sol.answerSummary}\n\n`;
    md += `**Model Answer:**\n${sol.detailedAnswer}\n\n`;
    if (sol.keyPoints?.length) {
      md += `**Key Criteria:**\n${sol.keyPoints.map(kp => `- ${kp}`).join('\n')}\n\n`;
    }
    if (sol.formulasOrCode) md += `\`\`\`\n${sol.formulasOrCode}\n\`\`\`\n\n`;
    if (sol.examTips) md += `*Examiner Tip: ${sol.examTips}*\n\n`;
    navigator.clipboard.writeText(md);
    setCopiedQuestionId(`${idx}`);
    setTimeout(() => setCopiedQuestionId(null), 1800);
  };

  const handleCopyAll = () => {
    if (!solvedExam) return;
    let md = `# Model Solutions: ${solvedExam.subject}\n`;
    md += `**Level:** ${solvedExam.academicLevel} | **Total Marks:** ${solvedExam.totalMarks}M\n\n`;
    md += `## Overview\n${solvedExam.overallExamSummary}\n\n---\n\n`;

    solvedExam.solutions.forEach(sol => {
      md += `## ${sol.questionNumber} [${sol.marksAllocated} Marks]\n`;
      md += `> **${sol.questionText}**\n\n`;
      md += `### Summary\n${sol.answerSummary}\n\n`;
      md += `### Model Answer\n${sol.detailedAnswer}\n\n`;
      if (sol.keyPoints?.length) {
        md += `### Marking Criteria\n${sol.keyPoints.map(kp => `- ${kp}`).join('\n')}\n\n`;
      }
      if (sol.formulasOrCode) md += `\`\`\`\n${sol.formulasOrCode}\n\`\`\`\n\n`;
      if (sol.diagramMermaid) md += `\`\`\`mermaid\n${sol.diagramMermaid}\n\`\`\`\n\n`;
      if (sol.examTips) md += `*Examiner Tip: ${sol.examTips}*\n\n`;
      md += `---\n\n`;
    });

    navigator.clipboard.writeText(md);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 1800);
  };

  const toggleExpand = (idx: number) => {
    setExpandedSolutions(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {!solvedExam ? (
        <>
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                Academic Examiner
              </p>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
                University Question Solver
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl">
                Upload a PDF or photo of an exam paper, or paste questions with marks (2, 5, 10, 15 M) to produce structured model answers and exportable booklets.
              </p>
            </div>

            {SUBSCRIPTION_ENABLED && (
              <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] tabular-nums shrink-0">
                <Clock className="w-3.5 h-3.5" />
                {isPro ? 'Pro quota active' : `${solverRemaining}/${solverLimit} left today`}
              </span>
            )}
          </div>

          {isQuotaExhausted && (
            <div className="p-4 bg-[var(--warning-soft)] border border-[var(--warning-border)] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <p className="font-semibold text-[var(--warning)]">Daily free quota reached</p>
                <p className="text-[var(--text-secondary)] mt-0.5">
                  You have used 2/2 Question Solver generations today (resets 12:00 AM IST).
                </p>
              </div>
              {onOpenUpgradeModal && (
                <button
                  type="button"
                  onClick={onOpenUpgradeModal}
                  className="px-3.5 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium rounded-lg shrink-0"
                >
                  Upgrade · ₹149/30d
                </button>
              )}
            </div>
          )}

          {/* Main Form Card */}
          <form
            onSubmit={handleSolve}
            className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl overflow-hidden"
          >
            {/* Preset toolbar */}
            <div className="px-5 sm:px-6 py-3 bg-[var(--bg-subtle)] border-b border-[var(--border-default)] flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="text-[11px] font-medium text-[var(--text-muted)] shrink-0">
                Sample papers:
              </span>
              {SAMPLE_EXAMS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className="px-2.5 py-1 bg-[var(--bg-surface)] hover:border-[var(--accent-border)] border border-[var(--border-default)] rounded-md text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition-colors whitespace-nowrap shrink-0"
                >
                  {preset.title}
                </button>
              ))}
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              {/* Metadata row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="solver-subject"
                    className="block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Subject / course name
                  </label>
                  <input
                    id="solver-subject"
                    type="text"
                    required
                    value={subject}
                    onChange={e => setSubject(e.target.value)}
                    placeholder="e.g. Operating Systems (CS302)"
                    className="w-full px-3.5 py-2.5 bg-[var(--bg-inset)] border border-[var(--border-default)] rounded-lg text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="solver-level"
                    className="block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Academic level
                  </label>
                  <select
                    id="solver-level"
                    value={academicLevel}
                    onChange={e => setAcademicLevel(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[var(--bg-inset)] border border-[var(--border-default)] rounded-lg text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  >
                    <option value="Undergraduate / B.Tech / BSC / BA">
                      Undergraduate (B.Tech / B.Sc / BA / B.Com)
                    </option>
                    <option value="Masters / MS / M.Tech / MBA">
                      Postgraduate (MS / M.Tech / MBA)
                    </option>
                    <option value="High School / AP / IB / A-Levels">
                      High School (AP / IB / A-Levels)
                    </option>
                    <option value="Professional / Competitive Certification">
                      Professional / Competitive Exam
                    </option>
                  </select>
                </div>
              </div>

              {/* File upload zone */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--text-secondary)]">
                    Question paper file <span className="text-[var(--text-muted)] font-normal">(optional)</span>
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    PDF, PNG, JPG, WEBP · Max 15 MB
                  </span>
                </div>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) handleFileProcess(file);
                  }}
                  accept=".pdf,image/png,image/jpeg,image/jpg,image/webp"
                  className="hidden"
                />

                {!uploadedFile ? (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                    onDrop={e => {
                      e.preventDefault();
                      setIsDragging(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) handleFileProcess(file);
                    }}
                    onDragOver={e => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    className={`px-4 py-6 border border-dashed rounded-lg text-center cursor-pointer transition-colors flex flex-col items-center gap-1.5 ${
                      isDragging
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-strong)] bg-[var(--bg-inset)] hover:border-[var(--accent)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <Upload className="w-5 h-5 text-[var(--text-muted)]" />
                    <p className="text-xs sm:text-sm font-medium text-[var(--text-primary)]">
                      Drop a question paper here or click to browse
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Supports scanned exam sheets, photos, and PDF documents
                    </p>
                  </div>
                ) : (
                  <div className="p-3 bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-lg flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {uploadedFile.previewUrl ? (
                        <img
                          src={uploadedFile.previewUrl}
                          alt="Uploaded paper preview"
                          className="w-11 h-11 object-cover rounded-md border border-[var(--border-default)] shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-md bg-[var(--bg-surface)] border border-[var(--border-default)] flex items-center justify-center text-[var(--accent-text)] shrink-0">
                          <File className="w-5 h-5" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-medium text-[var(--text-primary)] truncate">
                          {uploadedFile.file.name}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                          {(uploadedFile.file.size / (1024 * 1024)).toFixed(2)} MB ·{' '}
                          {uploadedFile.mimeType.includes('pdf') ? 'PDF' : 'Image'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleRemoveFile}
                      className="p-1.5 text-[var(--text-muted)] hover:text-[var(--danger)] rounded-md hover:bg-[var(--bg-surface)] transition-colors"
                      aria-label="Remove uploaded file"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Questions Textarea */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs gap-2">
                  <label
                    htmlFor="solver-questions"
                    className="font-medium text-[var(--text-secondary)] flex items-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    <span>
                      {uploadedFile ? 'Additional instructions (optional)' : 'Exam questions & marks'}
                    </span>
                  </label>
                  {!uploadedFile && (
                    <span className="text-[11px] text-[var(--text-muted)] hidden sm:inline">
                      Include marks such as <code className="font-mono">[2 Marks]</code>,{' '}
                      <code className="font-mono">(5M)</code>, or <code className="font-mono">[10]</code>
                    </span>
                  )}
                </div>

                <textarea
                  id="solver-questions"
                  rows={uploadedFile ? 3 : 8}
                  value={questionsText}
                  onChange={e => setQuestionsText(e.target.value)}
                  placeholder={
                    uploadedFile
                      ? 'Optional: Specify which questions to prioritize...'
                      : `Q1. Define Paging and Segmentation. [2 Marks]\n\nQ2. Explain Semaphore synchronization with wait() and signal(). [5 Marks]\n\nQ3. Compare Monolithic vs Microkernel architectures. [10 Marks]`
                  }
                  className="w-full p-3.5 bg-[var(--bg-inset)] border border-[var(--border-default)] rounded-lg text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] font-mono leading-relaxed resize-y"
                />
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="p-3.5 bg-[var(--danger-soft)] border border-[var(--danger-border)] rounded-lg flex items-start gap-2.5 text-xs text-[var(--danger)]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Unable to process question paper</p>
                    <p className="mt-0.5 opacity-90">{errorMessage}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="px-5 sm:px-6 py-4 bg-[var(--bg-subtle)] border-t border-[var(--border-default)] flex justify-end">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-2.5 px-5 text-sm font-medium text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)] rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{uploadedFile ? 'Reading paper & solving…' : 'Generating solutions…'}</span>
                  </>
                ) : (
                  <>
                    <span>Generate model solutions</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </>
      ) : (
        /* Solved Exam View */
        <div className="space-y-6">
          {/* Header toolbar */}
          <div className="p-5 sm:p-6 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setSolvedExam(null)}
                  className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] mr-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>New paper</span>
                </button>
                <span className="text-[var(--border-strong)]" aria-hidden="true">/</span>
                <span className="px-2 py-0.5 text-[11px] font-medium bg-[var(--bg-subtle)] text-[var(--text-secondary)] rounded-md">
                  {solvedExam.academicLevel}
                </span>
                <span className="px-2 py-0.5 text-[11px] font-medium tabular-nums bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)] rounded-md">
                  {solvedExam.totalMarks} marks total
                </span>
                <span className="text-[var(--text-muted)] tabular-nums">
                  {solvedExam.solutions.length} questions
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)] tracking-tight">
                {solvedExam.subject}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyAll}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-default)] rounded-lg transition-colors"
              >
                {copiedAll ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[var(--success)]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    <span>Copy Markdown</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => exportUniversityExamPdf(solvedExam)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)] rounded-lg transition-colors"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Export PDF booklet</span>
              </button>
            </div>
          </div>

          {/* Paper overview */}
          {solvedExam.overallExamSummary && (
            <div className="p-4 sm:p-5 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Paper scope</span>
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {solvedExam.overallExamSummary}
              </p>
            </div>
          )}

          {/* Solution accordions */}
          <div className="space-y-4">
            {solvedExam.solutions.map((sol, idx) => {
              const isExpanded = expandedSolutions[idx] !== false;
              return (
                <article
                  key={idx}
                  className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl overflow-hidden"
                >
                  <div
                    role="button"
                    tabIndex={0}
                    aria-expanded={isExpanded}
                    onClick={() => toggleExpand(idx)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleExpand(idx);
                      }
                    }}
                    className="p-5 flex items-start justify-between gap-4 cursor-pointer hover:bg-[var(--bg-subtle)]/60 transition-colors"
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="px-2 py-0.5 font-mono font-semibold tabular-nums rounded-md bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)]">
                          {sol.questionNumber || `Q${idx + 1}`} · {sol.marksAllocated}M
                        </span>
                        {sol.estimatedWordCount && (
                          <span className="text-[var(--text-muted)] tabular-nums">
                            ~{sol.estimatedWordCount} words
                          </span>
                        )}
                      </div>
                      <h2 className="text-sm sm:text-base font-semibold text-[var(--text-primary)] leading-snug">
                        {sol.questionText}
                      </h2>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 text-[var(--text-muted)]">
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          handleCopySingleAnswer(sol, idx);
                        }}
                        className="p-1.5 hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] rounded-md transition-colors"
                        title="Copy solution"
                        aria-label="Copy solution"
                      >
                        {copiedQuestionId === `${idx}` ? (
                          <Check className="w-4 h-4 text-[var(--success)]" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                      <span className="p-1">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </span>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="p-5 sm:p-6 border-t border-[var(--border-default)] bg-[var(--bg-inset)] space-y-5">
                      {sol.answerSummary && (
                        <div className="px-4 py-3 bg-[var(--accent-soft)] border-l-2 border-[var(--accent)] rounded-r-lg space-y-0.5">
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--accent-text)]">
                            Core thesis
                          </span>
                          <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
                            {sol.answerSummary}
                          </p>
                        </div>
                      )}

                      <div className="space-y-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                          Model solution
                        </span>
                        <SafeMarkdown content={sol.detailedAnswer} />
                      </div>

                      {sol.diagramMermaid && (
                        <div className="space-y-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)] flex items-center gap-1.5">
                            <GitBranch className="w-3.5 h-3.5" />
                            Diagram
                          </span>
                          <MermaidRenderer
                            code={sol.diagramMermaid}
                            title={`${sol.questionNumber} Diagram`}
                          />
                        </div>
                      )}

                      {sol.formulasOrCode?.trim() && (
                        <div className="space-y-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)] flex items-center gap-1.5">
                            <Code className="w-3.5 h-3.5" />
                            Formula / implementation
                          </span>
                          <pre className="p-4 bg-[#0f1716] text-[#e6eeec] rounded-lg text-xs overflow-x-auto font-mono border border-[var(--border-default)] leading-relaxed">
                            <code>{sol.formulasOrCode}</code>
                          </pre>
                        </div>
                      )}

                      {sol.keyPoints && sol.keyPoints.length > 0 && (
                        <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg space-y-2.5">
                          <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                            <ListChecks className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                            <span>Examiner marking checklist</span>
                          </span>
                          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[var(--text-secondary)]">
                            {sol.keyPoints.map((kp, kIdx) => (
                              <li key={kIdx} className="flex items-start gap-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--success)] shrink-0 mt-0.5" />
                                <span>{kp}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {sol.examTips && (
                        <div className="p-3.5 bg-[var(--warning-soft)] border border-[var(--warning-border)] rounded-lg text-xs text-[var(--text-primary)] flex items-start gap-2.5">
                          <Lightbulb className="w-4 h-4 text-[var(--warning)] shrink-0 mt-0.5" />
                          <p className="leading-relaxed">
                            <strong className="font-semibold">Examiner note: </strong>
                            {sol.examTips}
                          </p>
                        </div>
                      )}

                      {/* Contextual Follow-up Q&A */}
                      <div className="pt-4 border-t border-[var(--border-default)] space-y-3">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                          <MessageSquare className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                          <span>Ask a follow-up on {sol.questionNumber || `Q${idx + 1}`}</span>
                        </div>

                        {(followUpsByQuestion[idx] || []).length > 0 && (
                          <div className="space-y-2.5">
                            {(followUpsByQuestion[idx] || []).map(msg => (
                              <div
                                key={msg.id}
                                className={`p-3 rounded-lg text-xs ${
                                  msg.role === 'user'
                                    ? 'bg-[var(--accent)] text-white ml-auto max-w-[85%]'
                                    : 'bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-secondary)] space-y-2'
                                }`}
                              >
                                {msg.role === 'user' ? (
                                  <p>{msg.content}</p>
                                ) : (
                                  <>
                                    <SafeMarkdown content={msg.content} />
                                    {msg.diagramMermaid && (
                                      <MermaidRenderer code={msg.diagramMermaid} title="Follow-up diagram" />
                                    )}
                                  </>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder={`e.g. Simplify this answer or show code for ${sol.questionNumber || `Q${idx + 1}`}…`}
                            value={followUpInputByQuestion[idx] || ''}
                            onChange={e =>
                              setFollowUpInputByQuestion(prev => ({ ...prev, [idx]: e.target.value }))
                            }
                            onKeyDown={e => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSendFollowUp(idx);
                              }
                            }}
                            disabled={followUpLoadingByQuestion[idx]}
                            className="flex-1 px-3.5 py-2 text-xs sm:text-sm bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] min-h-[38px]"
                          />
                          <button
                            type="button"
                            onClick={() => handleSendFollowUp(idx)}
                            disabled={
                              followUpLoadingByQuestion[idx] ||
                              !(followUpInputByQuestion[idx]?.trim())
                            }
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[38px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-40 text-white font-medium text-xs rounded-lg transition-colors shrink-0"
                          >
                            {followUpLoadingByQuestion[idx] ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Send className="w-3.5 h-3.5" />
                            )}
                            <span className="hidden sm:inline">Ask</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
