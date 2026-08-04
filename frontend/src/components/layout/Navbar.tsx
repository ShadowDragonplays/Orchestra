import React, { useEffect, useState } from 'react';
import { Bot, Cpu, FileText, BarChart3, Users, Settings, LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggle } from '../theme/ThemeToggle';
import { providerService } from '../../services/providerService';
import type { ProvidersStatusResponse, LLMProvider } from '../../types';
import { toast } from 'sonner';

interface NavbarProps {
  activeTab: 'chat' | 'documents' | 'analytics' | 'admin' | 'settings';
  setActiveTab: (tab: 'chat' | 'documents' | 'analytics' | 'admin' | 'settings') => void;
  onOpenAuthModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onOpenAuthModal }) => {
  const { user, logout } = useAuth();
  const [providerStatus, setProviderStatus] = useState<ProvidersStatusResponse | null>(null);
  const [activeProvider, setActiveProvider] = useState<LLMProvider>('gemini');

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await providerService.getProvidersStatus();
        setProviderStatus(res);
        setActiveProvider(res.default_provider);
      } catch (err) {
        console.error('Failed to fetch provider status:', err);
      }
    };
    fetchStatus();
  }, []);

  const handleSwitchProvider = async (newProvider: LLMProvider) => {
    try {
      const res = await providerService.switchProvider(newProvider);
      setActiveProvider(newProvider);
      setProviderStatus(res.status);
      toast.success(`Active LLM provider switched to ${newProvider.toUpperCase()}`);
    } catch {
      toast.error(`Could not switch to ${newProvider}. Check provider availability.`);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-900/90 light:bg-white/90 light:border-slate-200 backdrop-blur-md px-6 py-3 transition-colors">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('chat')}>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 text-white shadow-lg shadow-brand-600/30">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white light:text-slate-900 flex items-center gap-1.5">
              Orchestra
              <span className="rounded-full bg-brand-500/20 text-brand-300 light:text-brand-700 px-2 py-0.5 text-[10px] font-semibold border border-brand-500/30">
                AI RAG
              </span>
            </span>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-1 bg-slate-800/40 light:bg-slate-100 p-1 rounded-xl border border-slate-700/50 light:border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'chat'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 light:text-slate-600'
            }`}
          >
            <Bot className="h-3.5 w-3.5" />
            Chat Workstation
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('documents')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'documents'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 light:text-slate-600'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            Knowledge Base
          </button>

          {(user?.role === 'admin' || user?.role === 'support') && (
            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'analytics'
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 light:text-slate-600'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Analytics
            </button>
          )}

          {user?.role === 'admin' && (
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'admin'
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 light:text-slate-600'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Admin Users
            </button>
          )}

          {user && (
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'settings'
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 light:text-slate-600'
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              Settings
            </button>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 bg-slate-800/80 light:bg-slate-200/70 border border-slate-700 light:border-slate-300 rounded-xl px-2.5 py-1 text-xs">
            <Cpu className="h-3.5 w-3.5 text-brand-400" />
            <span className="text-slate-400 light:text-slate-600 font-medium">LLM:</span>
            <select
              value={activeProvider}
              onChange={(e) => handleSwitchProvider(e.target.value as LLMProvider)}
              className="bg-transparent text-white light:text-slate-900 font-semibold focus:outline-none cursor-pointer text-xs"
            >
              <option value="gemini" className="bg-slate-900 text-white">
                Google Gemini {providerStatus?.gemini?.available ? '⚡' : '(Mock)'}
              </option>
              <option value="ollama" className="bg-slate-900 text-white">
                Local Ollama {providerStatus?.ollama?.available ? '🟢' : '🔴'}
              </option>
            </select>
          </div>

          <ThemeToggle />

          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-slate-800/60 light:bg-slate-200 px-3 py-1.5 rounded-xl border border-slate-700/60 light:border-slate-300">
                <div className="h-6 w-6 rounded-full bg-brand-500 flex items-center justify-center text-white font-bold text-xs">
                  {user.full_name.charAt(0).toUpperCase()}
                </div>
                <span className="text-xs font-semibold text-slate-200 light:text-slate-900 hidden lg:inline">
                  {user.full_name}
                </span>
                <span className="rounded bg-brand-500/20 text-brand-300 light:text-brand-800 text-[10px] px-1.5 py-0.5 font-bold uppercase">
                  {user.role}
                </span>
              </div>
              <button
                type="button"
                onClick={logout}
                title="Logout"
                className="p-2 text-slate-400 hover:text-red-400 transition-colors rounded-xl hover:bg-slate-800/60"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white px-4 py-2 text-xs font-semibold shadow-md shadow-brand-600/20 transition-all hover:scale-105"
            >
              <UserIcon className="h-3.5 w-3.5" />
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
