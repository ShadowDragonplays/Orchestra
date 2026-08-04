import { useState, useCallback, useRef } from 'react';
import { MessageCircle, X, Minimize2, Headphones } from 'lucide-react';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';
import type { Message } from '../../types';
import { toast } from 'sonner';

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const sessionId = useRef(localStorage.getItem('orchestra_session_id') || (() => {
    const id = `sess_${Math.random().toString(36).substring(2, 11)}`;
    localStorage.setItem('orchestra_session_id', id);
    return id;
  })()).current;

  const handleSend = useCallback(
    async (text: string) => {
      const userMessage: Message = {
        role: 'user',
        content: text,
        created_at: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsStreaming(true);

      const assistantMessage: Message = {
        role: 'assistant',
        content: '',
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMessage]);

      abortRef.current?.abort();
      abortRef.current = new AbortController();

      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

      try {
        const response = await fetch(`${API_BASE_URL}/chat/stream`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            session_id: sessionId,
            conversation_id: conversationId || undefined,
          }),
          signal: abortRef.current.signal,
        });

        if (!response.ok || !response.body) throw new Error('Stream failed');

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = JSON.parse(line.replace(/^data: /, '').trim());
              if (data.type === 'meta') {
                if (data.conversation_id) setConversationId(data.conversation_id);
              } else if (data.type === 'token') {
                setMessages((prev) => {
                  const updated = [...prev];
                  const last = updated[updated.length - 1];
                  if (last?.role === 'assistant') {
                    updated[updated.length - 1] = {
                      ...last,
                      content: last.content + data.content,
                    };
                  }
                  return updated;
                });
              }
            }
          }
        }
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          toast.error('Failed to receive response');
        }
      } finally {
        setIsStreaming(false);
      }
    },
    [conversationId, sessionId]
  );

  const handleStop = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      setIsStreaming(false);
    }
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg shadow-brand-600/30 transition-all hover:bg-brand-700 hover:scale-105"
          aria-label="Open support chat"
        >
          <MessageCircle size={24} />
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[600px] w-[400px] max-h-[calc(100vh-3rem)] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl bg-slate-900 light:bg-white shadow-2xl border border-slate-800 light:border-slate-200 animate-fade-in">
          <div className="flex items-center justify-between bg-brand-600 px-4 py-3 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
                <Headphones size={18} />
              </div>
              <div>
                <h2 className="text-sm font-semibold">Orchestra Support</h2>
                <p className="text-xs text-brand-100">AI Assistant · Online</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1.5 hover:bg-white/10"
              >
                <Minimize2 size={16} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  abortRef.current?.abort();
                }}
                className="rounded-lg p-1.5 hover:bg-white/10"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <MessageList
            messages={messages}
            isStreaming={isStreaming}
            onSuggestionClick={handleSend}
          />

          <div className="p-2 border-t border-slate-800 light:border-slate-200">
            <ChatInput onSend={handleSend} isStreaming={isStreaming} onStop={handleStop} />
          </div>
        </div>
      )}
    </>
  );
}
