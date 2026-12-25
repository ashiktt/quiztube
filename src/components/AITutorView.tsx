'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Mic,
  MicOff,
  Image as ImageIcon,
  X,
  RotateCcw,
  ArrowLeft,
  HelpCircle,
  Play,
  FileQuestion,
  Maximize2,
  Minimize2,
  Compass,
  Zap,
  Loader2,
  MessageSquareText,
  Crown,
} from 'lucide-react';
import {
  TutorContext,
  TutorExplanationMode,
  TutorLearningMode,
  TutorMessage,
  TutorConversation,
  TutorChatRequest,
  TutorSuggestedAction,
} from '@/types';
import { saveTutorConversation, getStoredApiKey } from '@/lib/storage';
import { SUBSCRIPTION_ENABLED } from '@/config/subscription';
import { TutorAnswerCard } from './tutor/TutorAnswerCard';
import { getAuthHeaders } from '@/lib/auth';

interface AITutorViewProps {
  initialContext?: TutorContext | null;
  onClearContext?: () => void;
  onPracticeTopic?: (topic: string) => void;
  onCreateFlashcards?: (topic: string) => void;
  onBackToStudy?: () => void;
  userId?: string;
  userEmail?: string;
  hasServerKey?: boolean;
  onOpenApiKeyModal?: () => void;
  activeConversation?: TutorConversation | null;
  onConversationUpdated?: (conv: TutorConversation) => void;
  isPro?: boolean;
  onOpenUpgradeModal?: () => void;
}

const EXPLANATION_MODES: {
  id: TutorExplanationMode;
  label: string;
  description: string;
}[] = [
  { id: 'simple', label: 'Simple', description: 'Intuitive explanation with analogies' },
  { id: 'detailed', label: 'Detailed', description: 'Comprehensive theoretical depth' },
  { id: 'step_by_step', label: 'Step-by-step', description: 'Logical numbered derivation' },
  { id: 'example', label: 'Worked example', description: 'Code and practical scenarios' },
  { id: 'exam', label: 'Exam focus', description: 'Mark-maximizing points and structure' },
];

export function AITutorView({
  initialContext,
  onClearContext,
  onPracticeTopic,
  onCreateFlashcards,
  onBackToStudy,
  userId,
  userEmail,
  onOpenApiKeyModal,
  activeConversation,
  onConversationUpdated,
  isPro = false,
  onOpenUpgradeModal,
}: AITutorViewProps) {
  const [context, setContext] = useState<TutorContext | null>(initialContext || null);
  const [explanationMode, setExplanationMode] = useState<TutorExplanationMode>('step_by_step');
  const [learningMode, setLearningMode] = useState<TutorLearningMode>('socratic');
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string>('');
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [isSpeakingMsgId, setIsSpeakingMsgId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const speechRecognitionRef = useRef<any>(null);

  const [attachedImage, setAttachedImage] = useState<{
    base64: string;
    mimeType: string;
    previewUrl: string;
  } | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) setIsFullscreen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  useEffect(() => {
    document.body.style.overflow = isFullscreen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFullscreen]);

  useEffect(() => {
    if (activeConversation) {
      setConversationId(activeConversation.id);
      setMessages(activeConversation.messages);
      setExplanationMode(activeConversation.explanationMode || 'step_by_step');
      setLearningMode(activeConversation.learningMode || 'socratic');
      if (activeConversation.context) setContext(activeConversation.context);
    } else {
      setConversationId('tutor_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7));
      if (initialContext) setContext(initialContext);
    }
  }, [activeConversation, initialContext]);

  useEffect(() => {
    if (initialContext) setContext(initialContext);
  }, [initialContext]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [inputText]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInputText(prev => (prev ? `${prev} ${transcript}` : transcript));
          setIsRecording(false);
        };
        recognition.onerror = () => setIsRecording(false);
        recognition.onend = () => setIsRecording(false);
        speechRecognitionRef.current = recognition;
      }
    }
    return () => {
      if (speechRecognitionRef.current) {
        try {
          speechRecognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleRecording = () => {
    if (!speechRecognitionRef.current) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }
    if (isRecording) {
      speechRecognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        speechRecognitionRef.current.start();
        setIsRecording(true);
      } catch {
        setIsRecording(false);
      }
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (PNG, JPEG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = event => {
      const result = event.target?.result as string;
      if (result) {
        setAttachedImage({
          base64: result.split(',')[1],
          mimeType: file.type,
          previewUrl: result,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const executeTutorRequest = async (
    conversationMessages: TutorMessage[],
    image?: { base64: string; mimeType: string; previewUrl: string } | null
  ) => {
    const storedKey = getStoredApiKey();
    setIsLoading(true);
    try {
      const payload: TutorChatRequest = {
        messages: conversationMessages.map(m => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        })),
        explanationMode,
        learningMode,
        context: context || undefined,
        imageFileBase64: image ? image.base64 : undefined,
        imageMimeType: image ? image.mimeType : undefined,
        apiKey: storedKey || undefined,
        userId,
        userEmail,
      };

      const authHeaders = await getAuthHeaders();
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        if (data?.requiresPro && onOpenUpgradeModal) onOpenUpgradeModal();
        if (data?.error?.includes('Gemini API key is required') && onOpenApiKeyModal) {
          onOpenApiKeyModal();
        }
        throw new Error(data?.error || 'Failed to get explanation from AI Tutor.');
      }

      const assistantMessage: TutorMessage = data.message || {
        id: 'msg_' + (Date.now() + 1),
        role: 'assistant',
        content: data.reply || 'No response from AI Tutor.',
        createdAt: new Date().toISOString(),
        suggestedActions: data.suggestedActions || [],
        explanationMode,
      };

      const finalMessages = [...conversationMessages, assistantMessage];
      setMessages(finalMessages);

      const currentConvId = conversationId || 'tutor_' + Date.now();
      const firstUserMsg = finalMessages.find(m => m.role === 'user')?.content || 'Study Help';
      const convTitle = context?.lectureTitle
        ? `Tutor: ${context.lectureTitle.substring(0, 35)}`
        : firstUserMsg.length > 42
        ? `${firstUserMsg.substring(0, 42)}…`
        : firstUserMsg;

      const conversationToSave: TutorConversation = {
        id: currentConvId,
        userId,
        createdAt: activeConversation?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        title: convTitle,
        explanationMode,
        learningMode,
        context: context || undefined,
        messages: finalMessages,
      };

      saveTutorConversation(conversationToSave);
      if (onConversationUpdated) onConversationUpdated(conversationToSave);
    } catch (err: any) {
      const errorMessage: TutorMessage = {
        id: 'msg_err_' + Date.now(),
        role: 'assistant',
        content: `**Error:** ${err.message || 'Unable to reach AI Tutor. Check your connection and try again.'}`,
        createdAt: new Date().toISOString(),
        explanationMode,
      };
      setMessages([...conversationMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputText).trim();
    if ((!query && !attachedImage) || isLoading) return;

    if (SUBSCRIPTION_ENABLED && !isPro && onOpenUpgradeModal) {
      onOpenUpgradeModal();
      return;
    }

    const userMessage: TutorMessage = {
      id: 'msg_' + Date.now(),
      role: 'user',
      content: query || '(Attached image for analysis)',
      createdAt: new Date().toISOString(),
      imagePreviewUrl: attachedImage ? attachedImage.previewUrl : undefined,
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputText('');
    const currentImage = attachedImage;
    setAttachedImage(null);
    await executeTutorRequest(newMessages, currentImage);
  };

  const handleRegenerate = async (assistantMsgId: string) => {
    if (isLoading) return;
    const idx = messages.findIndex(m => m.id === assistantMsgId);
    if (idx <= 0) return;
    const historyUpToUser = messages.slice(0, idx);
    setMessages(historyUpToUser);
    await executeTutorRequest(historyUpToUser);
  };

  const handleCopyText = (content: string, msgId: string) => {
    navigator.clipboard.writeText(content);
    setCopiedMsgId(msgId);
    setTimeout(() => setCopiedMsgId(null), 1800);
  };

  const handleSpeakText = (content: string, msgId: string) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      alert('Text-to-speech is not supported in this browser.');
      return;
    }
    if (isSpeakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setIsSpeakingMsgId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const cleanText = content
      .replace(/```[\s\S]*?```/g, 'Code snippet omitted.')
      .replace(/[*#_`~>]/g, '')
      .replace(/\[(.*?)\]\(.*?\)/g, '$1');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.onend = () => setIsSpeakingMsgId(null);
    utterance.onerror = () => setIsSpeakingMsgId(null);
    setIsSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  const handleActionClick = (action: TutorSuggestedAction) => {
    if (action.action === 'practice') {
      const topic = action.topic || context?.topicTag || 'Core Concept';
      if (onPracticeTopic) onPracticeTopic(topic);
      else handleSendMessage(`Give me a practice question on "${topic}".`);
    } else if (action.action === 'flashcards') {
      const topic = action.topic || context?.topicTag || 'Key Terms';
      if (onCreateFlashcards) onCreateFlashcards(topic);
      else handleSendMessage(`Generate 5 active-recall flashcards for "${topic}".`);
    } else if (action.action === 'simplify') {
      setExplanationMode('simple');
      handleSendMessage('Explain that previous concept in simpler terms using a concrete analogy.');
    } else if (action.action === 'example') {
      setExplanationMode('example');
      handleSendMessage('Provide a clear worked example or practical application.');
    } else if (action.action === 'socratic') {
      setLearningMode('socratic');
      handleSendMessage('Guide me step-by-step with short questions instead of giving the answer.');
    } else if (action.action === 'solution') {
      setLearningMode('direct');
      handleSendMessage('Provide the complete step-by-step solution.');
    } else if (action.action === 'similar') {
      handleSendMessage('Give me a similar practice problem.');
    } else if (action.action === 'diagram') {
      handleSendMessage('Show a diagram or flowchart for this concept.');
    } else {
      handleSendMessage(action.label);
    }
  };

  const handleNewChat = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setConversationId('tutor_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7));
    setMessages([]);
    setInputText('');
    setAttachedImage(null);
  };

  const getContextSuggestions = () => {
    if (context?.type === 'mistake' || context?.type === 'quiz_question') {
      return [
        { label: 'Why my answer was wrong', prompt: 'Why is my selected answer incorrect, and why is the correct option right?' },
        { label: 'Simple analogy', prompt: 'Explain this concept using a concrete analogy.' },
        { label: 'Similar practice question', prompt: 'Generate a new practice question to test my understanding.' },
        { label: 'Common exam pitfalls', prompt: 'What traps do students commonly fall into on this question?' },
      ];
    }
    if (context?.type === 'lecture' || context?.type === 'notes') {
      return [
        { label: 'Summarize key points', prompt: 'What are the 3 most critical concepts in this lecture?' },
        { label: 'Explain core formula', prompt: 'Break down the key formula or algorithm introduced in this lecture.' },
        { label: 'Worked code example', prompt: 'Provide a concise code example implementing this concept.' },
        { label: 'Quiz me', prompt: 'Ask me a challenging conceptual question on this topic.' },
      ];
    }
    if (context?.type === 'exam_question') {
      return [
        { label: 'Structure for full marks', prompt: 'What keywords and structure earn full marks for this question?' },
        { label: 'Walk through the diagram', prompt: 'Explain the architecture diagram step-by-step.' },
        { label: 'Compare alternatives', prompt: 'Compare this approach with alternatives and explain trade-offs.' },
      ];
    }
    return [
      { label: 'Explain recursion clearly', prompt: 'Explain recursion step-by-step with a trace of a small example.' },
      { label: "Walk through Dijkstra's algorithm", prompt: "Trace Dijkstra's shortest-path algorithm on a small weighted graph." },
      { label: 'Vanishing gradients in RNNs', prompt: 'Why does the vanishing gradient problem happen and how is it mitigated?' },
      { label: 'Process vs thread', prompt: 'Compare a process and a thread with memory layout differences.' },
    ];
  };

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-[100] h-screen w-screen bg-[var(--bg-canvas)] flex flex-col overflow-hidden'
          : 'flex flex-col h-[calc(100vh-132px)] sm:h-[calc(100vh-148px)] max-w-5xl mx-auto bg-[var(--bg-surface)] rounded-xl border border-[var(--border-default)] overflow-hidden'
      }
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-[var(--border-default)] bg-[var(--bg-surface)] shrink-0">
        <div className={`flex flex-wrap items-center justify-between gap-3 ${isFullscreen ? 'max-w-5xl mx-auto w-full' : ''}`}>
          <div className="flex items-center gap-2.5">
            {onBackToStudy && (
              <button
                type="button"
                onClick={onBackToStudy}
                className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] rounded-lg transition-colors"
                title="Back to study workspace"
                aria-label="Back to study workspace"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-semibold text-sm sm:text-[15px] text-[var(--text-primary)] tracking-tight">
                  AI Tutor
                </h1>
                {SUBSCRIPTION_ENABLED && isPro && (
                  <span className="px-1.5 py-0.5 text-[10px] font-semibold uppercase bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)] rounded-md">
                    Pro
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[var(--text-muted)] hidden sm:block">
                Explanations grounded in your lectures, mistakes, and exam papers
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Learning mode toggle */}
            <div className="inline-flex p-0.5 bg-[var(--bg-subtle)] border border-[var(--border-default)] rounded-lg text-xs">
              <button
                type="button"
                onClick={() => setLearningMode('socratic')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors ${
                  learningMode === 'socratic'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
                title="Guides you with hints and questions"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Socratic</span>
              </button>
              <button
                type="button"
                onClick={() => setLearningMode('direct')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors ${
                  learningMode === 'direct'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
                title="Gives full immediate derivations"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Direct</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleNewChat}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] rounded-lg transition-colors border border-[var(--border-default)]"
              title="New chat"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New</span>
            </button>

            <button
              type="button"
              onClick={() => setIsFullscreen(prev => !prev)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] rounded-lg transition-colors border border-[var(--border-default)]"
              title={isFullscreen ? 'Exit full screen (Esc)' : 'Expand to full screen'}
              aria-label={isFullscreen ? 'Exit full screen' : 'Expand to full screen'}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Pro notice when billing enabled */}
      {SUBSCRIPTION_ENABLED && !isPro && (
        <div className="px-4 py-2.5 bg-[var(--warning-soft)] border-b border-[var(--warning-border)] flex items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex items-center gap-2 min-w-0 text-[var(--text-primary)]">
            <Crown className="w-4 h-4 text-[var(--warning)] shrink-0" />
            <span className="truncate">
              AI Tutor requires a Saberio AI Pro pass (₹149 / 30 days).
            </span>
          </div>
          {onOpenUpgradeModal && (
            <button
              type="button"
              onClick={onOpenUpgradeModal}
              className="px-2.5 py-1 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium rounded-md transition-colors shrink-0"
            >
              Upgrade
            </button>
          )}
        </div>
      )}

      {/* Active context bar */}
      {context && (
        <div className="px-4 py-2 bg-[var(--accent-soft)] border-b border-[var(--accent-border)] shrink-0">
          <div className={`flex items-center justify-between gap-3 text-xs ${isFullscreen ? 'max-w-5xl mx-auto w-full' : ''}`}>
            <div className="flex items-center gap-2 min-w-0">
              {context.type === 'mistake' || context.type === 'quiz_question' ? (
                <HelpCircle className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
              ) : context.type === 'lecture' || context.type === 'notes' ? (
                <Play className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
              ) : (
                <FileQuestion className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
              )}
              <span className="font-medium text-[var(--accent-text)] shrink-0">Context:</span>
              <span className="text-[var(--text-primary)] truncate">
                {context.lectureTitle || context.questionText || 'Study material'}
                {context.timestampFormatted && (
                  <span className="ml-1.5 font-mono text-[var(--accent-text)]">
                    [{context.timestampFormatted}]
                  </span>
                )}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setContext(null);
                if (onClearContext) onClearContext();
              }}
              className="text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--danger)] shrink-0 inline-flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              <span>Detach</span>
            </button>
          </div>
        </div>
      )}

      {/* Explanation depth selector */}
      <div className="px-4 py-2 border-b border-[var(--border-default)] bg-[var(--bg-subtle)] shrink-0">
        <div className={`flex items-center gap-1.5 overflow-x-auto no-scrollbar ${isFullscreen ? 'max-w-5xl mx-auto w-full' : ''}`}>
          <span className="text-[11px] font-medium text-[var(--text-muted)] mr-1 shrink-0">
            Style:
          </span>
          {EXPLANATION_MODES.map(m => (
            <button
              key={m.id}
              type="button"
              onClick={() => setExplanationMode(m.id)}
              title={m.description}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors shrink-0 border ${
                explanationMode === m.id
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-text)] border-[var(--accent-border)]'
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]/60'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chat message list */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[var(--bg-inset)] scrollbar-thin">
        <div className={isFullscreen ? 'max-w-4xl mx-auto w-full space-y-5' : 'space-y-5'}>
          {messages.length === 0 ? (
            <div className="py-10 sm:py-14 max-w-2xl mx-auto space-y-6">
              <div className="space-y-2 text-center">
                <div className="w-10 h-10 mx-auto rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center text-[var(--accent-text)]">
                  <MessageSquareText className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                  Ask an academic question
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
                  {context
                    ? `Working with "${context.lectureTitle || context.topicTag || 'your study material'}". Ask for a walkthrough, analogy, or follow-up problem.`
                    : 'Paste equations, code, or upload a diagram photo for structured explanations.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {getContextSuggestions().map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(s.prompt)}
                    className="p-3.5 bg-[var(--bg-surface)] hover:border-[var(--accent-border)] border border-[var(--border-default)] rounded-lg text-left transition-colors group"
                  >
                    <p className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-text)]">
                      {s.label}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                      {s.prompt}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isLastAssistant =
                msg.role === 'assistant' && idx === messages.length - 1;
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${
                    msg.role === 'user' ? 'max-w-2xl ml-auto justify-end' : 'w-full justify-start'
                  }`}
                >
                  <div className={msg.role === 'user' ? 'space-y-2 max-w-[85%]' : 'w-full min-w-0'}>
                    {msg.imagePreviewUrl && (
                      <img
                        src={msg.imagePreviewUrl}
                        alt="Attached study diagram"
                        className="max-h-48 rounded-lg border border-[var(--border-default)] ml-auto"
                      />
                    )}

                    {msg.role === 'user' ? (
                      <div className="px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-xs sm:text-sm leading-relaxed">
                        {msg.content}
                      </div>
                    ) : (
                      <TutorAnswerCard
                        message={msg}
                        onActionClick={handleActionClick}
                        onFollowUpClick={q => handleSendMessage(q)}
                        isCopied={copiedMsgId === msg.id}
                        onCopy={() => handleCopyText(msg.content, msg.id)}
                        isSpeaking={isSpeakingMsgId === msg.id}
                        onSpeak={() => handleSpeakText(msg.content, msg.id)}
                        canRegenerate={isLastAssistant && !isLoading}
                        onRegenerate={() => handleRegenerate(msg.id)}
                      />
                    )}
                  </div>
                </div>
              );
            })
          )}

          {isLoading && (
            <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs text-[var(--text-secondary)]">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--accent-text)]" />
              <span>Preparing explanation…</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input composer */}
      <div className="p-3 sm:p-4 border-t border-[var(--border-default)] bg-[var(--bg-surface)] shrink-0">
        <div className={isFullscreen ? 'max-w-4xl mx-auto w-full space-y-2' : 'space-y-2'}>
          {attachedImage && (
            <div className="inline-flex items-center gap-2 px-2.5 py-1.5 bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-lg text-xs">
              <img
                src={attachedImage.previewUrl}
                alt="Attached preview"
                className="w-7 h-7 object-cover rounded"
              />
              <span className="font-medium text-[var(--text-primary)]">Image attached</span>
              <button
                type="button"
                onClick={() => setAttachedImage(null)}
                className="p-0.5 text-[var(--text-muted)] hover:text-[var(--danger)]"
                aria-label="Remove attached image"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-end gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageSelect}
              accept="image/*"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] rounded-lg transition-colors border border-[var(--border-default)] shrink-0"
              title="Attach image or diagram"
              aria-label="Attach image"
            >
              <ImageIcon className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleRecording}
              className={`p-2.5 rounded-lg transition-colors border shrink-0 ${
                isRecording
                  ? 'bg-[var(--danger)] text-white border-[var(--danger)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] border-[var(--border-default)]'
              }`}
              title={isRecording ? 'Stop dictation' : 'Dictate question'}
              aria-label={isRecording ? 'Stop dictation' : 'Dictate question'}
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <textarea
              ref={textareaRef}
              rows={1}
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder={
                context?.type
                  ? `Ask about this ${context.type.replace('_', ' ')}…`
                  : 'Ask a question, paste code, or type $math$ (Shift+Enter for new line)…'
              }
              className="flex-1 py-2.5 px-3.5 bg-[var(--bg-inset)] border border-[var(--border-default)] rounded-lg text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] resize-none max-h-40"
            />

            <button
              type="button"
              onClick={() => handleSendMessage()}
              disabled={isLoading || (!inputText.trim() && !attachedImage)}
              className="p-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg transition-colors shrink-0"
              title="Send message"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
