import { useRef, useEffect } from 'react';
import { ChatBubble } from './ChatBubble';
import type { Message } from '../../types';

interface Props {
  messages: Message[];
  isLoading?: boolean;
  isStreaming?: boolean;
  onSuggestionClick?: (text: string) => void;
  onOpenFeedbackModal?: (messageId: string, rating: 'thumbs_up' | 'thumbs_down') => void;
}

export function MessageList({ messages, isLoading, isStreaming, onSuggestionClick, onOpenFeedbackModal }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, isStreaming]);

  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-slate-100 light:text-slate-900">How can we help?</h3>
          <p className="mt-1 text-sm text-slate-400">
            Ask about billing, account setup, features, or anything else.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2 mt-2">
          {[
            'What plans are available?',
            'How do I reset my password?',
            'Speak to an agent',
          ].map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => onSuggestionClick?.(suggestion)}
              className="rounded-full border border-slate-700 light:border-slate-300 bg-slate-900 light:bg-white px-3 py-1.5 text-xs text-slate-300 light:text-slate-700 transition-colors hover:border-brand-500 hover:bg-brand-600 hover:text-white"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
      {messages.map((msg, i) => (
        <ChatBubble
          key={msg.id || i}
          message={msg}
          onSelectSuggestedQuestion={onSuggestionClick}
          onOpenFeedbackModal={onOpenFeedbackModal}
        />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
