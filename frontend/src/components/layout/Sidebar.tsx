import React, { useState } from 'react';
import { Plus, Search, MessageSquare, Pin, Trash2, Edit2, Check, X } from 'lucide-react';
import type { ConversationSummary } from '../../types';

interface SidebarProps {
  conversations: ConversationSummary[];
  activeId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onPinConversation: (id: string, isPinned: boolean) => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  onDeleteConversation: (id: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  conversations,
  activeId,
  onSelectConversation,
  onNewChat,
  onPinConversation,
  onRenameConversation,
  onDeleteConversation,
}) => {
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const filtered = conversations.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  const startRename = (conv: ConversationSummary, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(conv.id);
    setEditTitle(conv.title);
  };

  const saveRename = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (editTitle.trim()) {
      onRenameConversation(id, editTitle.trim());
    }
    setEditingId(null);
  };

  return (
    <aside className="w-72 shrink-0 border-r border-slate-800/80 light:border-slate-200 bg-slate-950/60 light:bg-slate-50 p-4 flex flex-col h-[calc(100vh-61px)]">
      <button
        type="button"
        onClick={onNewChat}
        className="w-full flex items-center justify-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white py-2.5 px-4 text-xs font-semibold shadow-lg shadow-brand-600/20 transition-all hover:scale-[1.02]"
      >
        <Plus className="h-4 w-4" />
        New Conversation
      </button>

      <div className="relative mt-4">
        <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search chats..."
          className="w-full rounded-xl bg-slate-900 light:bg-white border border-slate-800 light:border-slate-300 pl-9 pr-3 py-2 text-xs text-slate-200 light:text-slate-900 placeholder:text-slate-500 focus:outline-none"
        />
      </div>

      <div className="mt-4 flex-1 overflow-y-auto space-y-1 pr-1">
        {filtered.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-500">No conversations found</div>
        ) : (
          filtered.map((conv) => {
            const isActive = conv.id === activeId;
            const isEditing = editingId === conv.id;

            return (
              <div
                key={conv.id}
                onClick={() => onSelectConversation(conv.id)}
                className={`group relative flex items-center justify-between p-2.5 rounded-xl cursor-pointer text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-slate-800/90 light:bg-slate-200 text-white light:text-slate-900 font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 light:hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <MessageSquare className={`h-4 w-4 shrink-0 ${isActive ? 'text-brand-400' : 'text-slate-500'}`} />
                  {isEditing ? (
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      className="bg-slate-950 text-white px-2 py-1 rounded text-xs focus:outline-none w-36"
                    />
                  ) : (
                    <span className="truncate">{conv.title}</span>
                  )}
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {isEditing ? (
                    <>
                      <button
                        type="button"
                        onClick={(e) => saveRename(conv.id, e)}
                        className="p-1 hover:text-green-400"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingId(null);
                        }}
                        className="p-1 hover:text-red-400"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPinConversation(conv.id, !conv.is_pinned);
                        }}
                        className={`p-1 hover:text-brand-400 ${conv.is_pinned ? 'text-brand-400 opacity-100' : ''}`}
                        title={conv.is_pinned ? 'Unpin chat' : 'Pin chat'}
                      >
                        <Pin className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => startRename(conv, e)}
                        className="p-1 hover:text-slate-200"
                        title="Rename"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteConversation(conv.id);
                        }}
                        className="p-1 hover:text-red-400"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
};
