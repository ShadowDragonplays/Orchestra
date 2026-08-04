import React, { useState, useRef, useEffect } from 'react';
import { Send, Square, Sparkles } from 'lucide-react';

interface ChatInputProps {
  onSend: (message: string) => void;
  isStreaming: boolean;
  onStop: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSend, isStreaming, onStop }) => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [text]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || isStreaming) return;
    onSend(text.trim());
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative max-w-4xl mx-auto w-full">
      <div className="relative rounded-2xl bg-slate-900/90 light:bg-white border border-slate-800 light:border-slate-300 shadow-xl shadow-slate-950/40 p-2 transition-all">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask Orchestra anything... (Press Enter to send, Shift+Enter for newline)"
          rows={1}
          className="w-full resize-none bg-transparent px-3 py-2 text-sm text-slate-100 light:text-slate-900 placeholder:text-slate-500 focus:outline-none max-h-40"
        />

        <div className="flex items-center justify-between px-2 pt-1 border-t border-slate-800/40 light:border-slate-100">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Sparkles className="h-3.5 w-3.5 text-brand-400" />
            <span>Grounded RAG System</span>
          </div>

          <div className="flex items-center gap-2">
            {isStreaming ? (
              <button
                type="button"
                onClick={onStop}
                className="flex items-center gap-1.5 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 px-3 py-1.5 text-xs font-semibold border border-red-500/30 transition-colors"
              >
                <Square className="h-3.5 w-3.5 fill-red-400" />
                Stop Generation
              </button>
            ) : (
              <button
                type="submit"
                disabled={!text.trim()}
                className="flex items-center justify-center h-8 w-8 rounded-xl bg-brand-600 hover:bg-brand-500 text-white disabled:opacity-40 disabled:hover:bg-brand-600 transition-all shadow-md shadow-brand-600/20"
              >
                <Send className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </form>
  );
};
