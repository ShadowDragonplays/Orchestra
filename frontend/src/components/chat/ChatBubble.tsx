import React, { useState } from 'react';
import { Bot, User as UserIcon, Copy, Check, ThumbsUp, ThumbsDown, Sparkles, BookOpen, ShieldCheck } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import type { Message } from '../../types';

interface ChatBubbleProps {
  message: Message;
  onSelectSuggestedQuestion?: (q: string) => void;
  onOpenFeedbackModal?: (messageId: string, rating: 'thumbs_up' | 'thumbs_down') => void;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({
  message,
  onSelectSuggestedQuestion,
  onOpenFeedbackModal,
}) => {
  const isAssistant = message.role === 'assistant';
  const [copied, setCopied] = useState(false);
  const [showSources, setShowSources] = useState(false);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex gap-4 p-4 rounded-2xl transition-all ${
      isAssistant
        ? 'bg-slate-900/60 light:bg-slate-100/90 border border-slate-800/80 light:border-slate-200'
        : 'bg-brand-900/20 light:bg-brand-50/80 border border-brand-800/30'
    }`}>
      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-bold shadow-md ${
        isAssistant
          ? 'bg-gradient-to-tr from-brand-600 to-indigo-500 text-white'
          : 'bg-slate-700 light:bg-slate-300 text-slate-200 light:text-slate-800'
      }`}>
        {isAssistant ? <Bot className="h-5 w-5" /> : <UserIcon className="h-5 w-5" />}
      </div>

      <div className="flex-1 space-y-3 overflow-hidden">
        <div className="flex items-center justify-between text-xs text-slate-400 light:text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-200 light:text-slate-900">
              {isAssistant ? 'Orchestra AI' : 'You'}
            </span>
            {isAssistant && message.provider && (
              <span className="rounded bg-brand-500/20 text-brand-300 light:text-brand-700 px-2 py-0.5 font-semibold text-[10px] uppercase">
                {message.provider}
              </span>
            )}
            {isAssistant && message.confidence_score !== undefined && (
              <span className="flex items-center gap-1 rounded bg-green-500/10 text-green-400 px-2 py-0.5 text-[10px] font-medium border border-green-500/20">
                <ShieldCheck className="h-3 w-3" />
                {(message.confidence_score * 100).toFixed(0)}% Confidence
              </span>
            )}
          </div>
          {message.created_at && (
            <span className="text-[10px] opacity-70">
              {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
        </div>

        <div className="prose-chat text-sm leading-relaxed text-slate-200 light:text-slate-800">
          <ReactMarkdown
            components={{
              code({ inline, className, children, ...props }: any) {
                const match = /language-(\w+)/.exec(className || '');
                const codeString = String(children).replace(/\n$/, '');
                return !inline && match ? (
                  <div className="relative my-3 overflow-hidden rounded-xl bg-slate-950 border border-slate-800">
                    <div className="flex items-center justify-between bg-slate-900/90 px-4 py-1.5 text-xs text-slate-400">
                      <span>{match[1]}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(codeString)}
                        className="flex items-center gap-1 hover:text-white transition-colors"
                      >
                        {copied ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
                        {copied ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <SyntaxHighlighter
                      style={oneDark}
                      language={match[1]}
                      PreTag="div"
                      customStyle={{ margin: 0, padding: '1rem', background: 'transparent', fontSize: '0.85rem' }}
                      {...props}
                    >
                      {codeString}
                    </SyntaxHighlighter>
                  </div>
                ) : (
                  <code className={className} {...props}>
                    {children}
                  </code>
                );
              },
            }}
          >
            {message.content}
          </ReactMarkdown>
        </div>

        {isAssistant && message.sources && message.sources.length > 0 && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowSources(!showSources)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800/80 light:bg-slate-200 hover:bg-slate-700/80 px-2.5 py-1 text-xs font-medium text-brand-300 light:text-brand-700 transition-colors border border-slate-700/50 light:border-slate-300"
            >
              <BookOpen className="h-3.5 w-3.5" />
              {message.sources.length} Source Citation{message.sources.length > 1 ? 's' : ''}
            </button>

            {showSources && (
              <div className="mt-2 grid gap-2 sm:grid-cols-2 animate-fade-in">
                {message.sources.map((src: any, idx: number) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-slate-950/80 light:bg-white border border-slate-800 light:border-slate-200 text-xs">
                    <p className="font-semibold text-slate-200 light:text-slate-900">{src.title || src}</p>
                    {src.category && (
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider">{src.category}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {isAssistant && message.suggested_questions && message.suggested_questions.length > 0 && (
          <div className="pt-2 space-y-1.5">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-brand-400" /> Suggested Follow-ups:
            </p>
            <div className="flex flex-wrap gap-2">
              {message.suggested_questions.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectSuggestedQuestion?.(q)}
                  className="rounded-full bg-slate-800/80 light:bg-slate-200 hover:bg-brand-600 hover:text-white px-3 py-1 text-xs text-slate-300 light:text-slate-700 border border-slate-700/60 light:border-slate-300 transition-all hover:scale-105"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {isAssistant && message.id && (
          <div className="flex items-center gap-2 pt-1 text-xs text-slate-400">
            <button
              type="button"
              onClick={() => onOpenFeedbackModal?.(message.id!, 'thumbs_up')}
              className="p-1 rounded hover:bg-slate-800 hover:text-green-400 transition-colors"
              title="Helpful response"
            >
              <ThumbsUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onOpenFeedbackModal?.(message.id!, 'thumbs_down')}
              className="p-1 rounded hover:bg-slate-800 hover:text-red-400 transition-colors"
              title="Not helpful"
            >
              <ThumbsDown className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
