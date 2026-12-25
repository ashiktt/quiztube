'use client';

import React, { useEffect, useRef } from 'react';
import { Play, Clock } from 'lucide-react';
import { formatSecondsToTimestamp } from '@/lib/youtube';

interface VideoPlayerProps {
  videoId: string;
  currentTimestamp?: number;
  onTimeChange?: (seconds: number) => void;
  className?: string;
}

export function VideoPlayer({
  videoId,
  currentTimestamp,
  className = '',
}: VideoPlayerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (typeof currentTimestamp === 'number' && iframeRef.current?.contentWindow) {
      try {
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({
            event: 'command',
            func: 'seekTo',
            args: [currentTimestamp, true],
          }),
          '*'
        );
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({
            event: 'command',
            func: 'playVideo',
            args: [],
          }),
          '*'
        );
      } catch (err) {
        console.warn('Error sending seek command to YouTube iframe:', err);
      }
    }
  }, [currentTimestamp]);

  if (!videoId) {
    return (
      <div className={`aspect-video bg-[var(--bg-subtle)] rounded-xl flex flex-col items-center justify-center p-6 text-[var(--text-muted)] border border-[var(--border-default)] ${className}`}>
        <Play className="w-8 h-8 mb-2 opacity-50" />
        <p className="text-sm font-medium text-[var(--text-secondary)]">No video attached</p>
        <p className="text-xs">Created from pasted lecture notes</p>
      </div>
    );
  }

  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?enablejsapi=1&origin=${typeof window !== 'undefined' ? window.location.origin : ''}&rel=0`;

  return (
    <div className={`overflow-hidden rounded-xl border border-[var(--border-default)] bg-black ${className}`}>
      <div className="relative aspect-video w-full">
        <iframe
          ref={iframeRef}
          src={embedUrl}
          title="YouTube Lecture Player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 w-full h-full border-0"
        />
      </div>
      {typeof currentTimestamp === 'number' && currentTimestamp > 0 && (
        <div className="px-3.5 py-2 bg-[var(--bg-surface)] text-[var(--text-secondary)] flex items-center justify-between text-xs border-t border-[var(--border-default)]">
          <span className="inline-flex items-center gap-1.5 text-[var(--accent-text)] font-mono tabular-nums">
            <Clock className="w-3.5 h-3.5" />
            Seeked to {formatSecondsToTimestamp(currentTimestamp)}
          </span>
          <span className="text-[11px] text-[var(--text-muted)]">Synced</span>
        </div>
      )}
    </div>
  );
}
