import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from '../layout/Sidebar';
import { ChatBubble } from './ChatBubble';
import { ChatInput } from './ChatInput';
import { FeedbackModal } from './FeedbackModal';
import { chatService } from '../../services/chatService';
import type { ConversationSummary, Message } from '../../types';
import { toast } from 'sonner';

export const ChatWorkstation: React.FC = () => {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [activeFeedbackMessageId, setActiveFeedbackMessageId] = useState<string | null>(null);
  const [feedbackInitialRating, setFeedbackInitialRating] = useState<'thumbs_up' | 'thumbs_down'>('thumbs_up');

  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const sessionId = useRef(localStorage.getItem('orchestra_session_id') || (() => {
    const id = `sess_${Math.random().toString(36).substring(2, 11)}`;
    localStorage.setItem('orchestra_session_id', id);
    return id;
  })()).current;

  const fetchConversations = async () => {
    try {
      const data = await chatService.getConversations(sessionId);
      setConversations(data);
    } catch {
      // silently handle
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isStreaming]);

  const handleSelectConversation = async (id: string) => {
    setActiveId(id);
    try {
      const detail = await chatService.getConversation(id);
      setMessages(detail.messages);
    } catch {
      toast.error('Failed to load conversation history');
    }
  };

  const handleNewChat = () => {
    setActiveId(null);
    setMessages([]);
  };

  const handleSend = async (userMessageText: string) => {
    const userMsg: Message = {
      role: 'user',
      content: userMessageText,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsStreaming(true);

    const assistantPlaceholder: Message = {
      role: 'assistant',
      content: '',
      provider: 'gemini',
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, assistantPlaceholder]);

    abortControllerRef.current = new AbortController();
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

    try {
      const response = await fetch(`${API_BASE_URL}/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('access_token') || ''}`,
        },
        body: JSON.stringify({
          message: userMessageText,
          conversation_id: activeId || undefined,
          session_id: sessionId,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok || !response.body) {
        throw new Error(`HTTP Error ${response.status}`);
      }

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
            const jsonStr = line.replace(/^data: /, '').trim();
            if (!jsonStr) continue;

            try {
              const event = JSON.parse(jsonStr);

              if (event.type === 'meta') {
                if (!activeId) {
                  setActiveId(event.conversation_id);
                  fetchConversations();
                }
                setMessages((prev) => {
                  const updated = [...prev];
                  const lastIdx = updated.length - 1;
                  if (lastIdx >= 0 && updated[lastIdx].role === 'assistant') {
                    updated[lastIdx] = {
                      ...updated[lastIdx],
                      provider: event.provider,
                      sources: event.sources,
                      confidence_score: event.confidence_score,
                      suggested_questions: event.suggested_questions,
                    };
                  }
                  return updated;
                });
              } else if (event.type === 'token') {
                setMessages((prev) => {
                  const updated = [...prev];
                  const lastIdx = updated.length - 1;
                  if (lastIdx >= 0 && updated[lastIdx].role === 'assistant') {
                    updated[lastIdx] = {
                      ...updated[lastIdx],
                      content: updated[lastIdx].content + event.content,
                    };
                  }
                  return updated;
                });
              } else if (event.type === 'done') {
                setMessages((prev) => {
                  const updated = [...prev];
                  const lastIdx = updated.length - 1;
                  if (lastIdx >= 0 && updated[lastIdx].role === 'assistant') {
                    updated[lastIdx] = {
                      ...updated[lastIdx],
                      id: event.message_id,
                    };
                  }
                  return updated;
                });
              }
            } catch (err) {
              console.error('Error parsing SSE event:', err);
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        toast.error('Error generating AI response');
      }
    } finally {
      setIsStreaming(false);
      fetchConversations();
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsStreaming(false);
    }
  };

  const handlePin = async (id: string, isPinned: boolean) => {
    try {
      await chatService.updateConversation(id, { is_pinned: isPinned });
      fetchConversations();
    } catch {
      toast.error('Failed to update conversation pin');
    }
  };

  const handleRename = async (id: string, newTitle: string) => {
    try {
      await chatService.updateConversation(id, { title: newTitle });
      fetchConversations();
    } catch {
      toast.error('Failed to rename conversation');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await chatService.deleteConversation(id);
      if (activeId === id) {
        handleNewChat();
      }
      fetchConversations();
      toast.success('Conversation deleted');
    } catch {
      toast.error('Failed to delete conversation');
    }
  };

  const handleOpenFeedback = (messageId: string, rating: 'thumbs_up' | 'thumbs_down') => {
    setActiveFeedbackMessageId(messageId);
    setFeedbackInitialRating(rating);
  };

  const handleSubmitFeedback = async (data: any) => {
    try {
      await chatService.submitFeedback(data);
      toast.success('Thank you for your feedback!');
    } catch {
      toast.error('Failed to submit feedback');
    }
  };

  return (
    <div className="flex h-[calc(100vh-61px)] overflow-hidden">
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        onSelectConversation={handleSelectConversation}
        onNewChat={handleNewChat}
        onPinConversation={handlePin}
        onRenameConversation={handleRename}
        onDeleteConversation={handleDelete}
      />

      <main className="flex-1 flex flex-col justify-between p-4 overflow-hidden relative">
        <div className="flex-1 overflow-y-auto space-y-4 max-w-4xl mx-auto w-full pr-2">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4 my-auto">
              <div className="h-16 w-16 rounded-2xl bg-brand-600/20 flex items-center justify-center text-brand-400 border border-brand-500/30">
                💬
              </div>
              <h2 className="text-xl font-bold text-slate-100 light:text-slate-900">
                How can Orchestra help your support team today?
              </h2>
              <p className="text-xs text-slate-400 max-w-md">
                Ask questions grounded in your knowledge base, search indexed documents, or explore enterprise customer policies.
              </p>

              <div className="grid sm:grid-cols-2 gap-3 max-w-lg w-full pt-4">
                {[
                  'What document formats are supported for RAG?',
                  'How do I configure Google Gemini vs Local Ollama?',
                  'What is your refund policy for enterprise plans?',
                  'How can I speak directly to a human support agent?',
                ].map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    className="p-3 rounded-xl bg-slate-900/80 light:bg-white border border-slate-800 light:border-slate-300 text-left text-xs text-slate-300 light:text-slate-700 hover:border-brand-500/50 transition-all hover:scale-[1.02]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <ChatBubble
                key={idx}
                message={msg}
                onSelectSuggestedQuestion={(q) => handleSend(q)}
                onOpenFeedbackModal={handleOpenFeedback}
              />
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="pt-4">
          <ChatInput onSend={handleSend} isStreaming={isStreaming} onStop={handleStop} />
        </div>
      </main>

      {activeFeedbackMessageId && (
        <FeedbackModal
          isOpen={!!activeFeedbackMessageId}
          onClose={() => setActiveFeedbackMessageId(null)}
          messageId={activeFeedbackMessageId}
          initialRating={feedbackInitialRating}
          onSubmit={handleSubmitFeedback}
        />
      )}
    </div>
  );
};
