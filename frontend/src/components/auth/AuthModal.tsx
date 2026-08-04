import React, { useState } from 'react';
import { X, Lock, Mail, User as UserIcon, ArrowRight } from 'lucide-react';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (mode === 'login') {
        const res = await authService.login({ email, password });
        login(res.tokens, res.user);
        toast.success(`Welcome back, ${res.user.full_name}!`);
        onClose();
      } else if (mode === 'register') {
        const res = await authService.register({ email, password, full_name: fullName });
        login(res.tokens, res.user);
        toast.success('Account created successfully!');
        onClose();
      } else if (mode === 'forgot') {
        const res = await authService.forgotPassword(email);
        toast.info(res.message);
        setMode('login');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 light:bg-white border border-slate-800 light:border-slate-300 shadow-2xl p-6 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 className="text-xl font-bold text-slate-100 light:text-slate-900">
          {mode === 'login' && 'Sign In to Orchestra'}
          {mode === 'register' && 'Create Your Orchestra Account'}
          {mode === 'forgot' && 'Reset Your Password'}
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          {mode === 'login' && 'Access your enterprise RAG customer support workspace.'}
          {mode === 'register' && 'Get started with AI-powered customer support RAG.'}
          {mode === 'forgot' && 'Enter your email to receive password reset instructions.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 light:text-slate-700 mb-1">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full rounded-xl bg-slate-950 light:bg-slate-100 border border-slate-800 light:border-slate-300 pl-10 pr-3 py-2 text-xs text-slate-200 light:text-slate-900 focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 light:text-slate-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full rounded-xl bg-slate-950 light:bg-slate-100 border border-slate-800 light:border-slate-300 pl-10 pr-3 py-2 text-xs text-slate-200 light:text-slate-900 focus:outline-none"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 light:text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl bg-slate-950 light:bg-slate-100 border border-slate-800 light:border-slate-300 pl-10 pr-3 py-2 text-xs text-slate-200 light:text-slate-900 focus:outline-none"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white py-2.5 px-4 text-xs font-semibold shadow-lg shadow-brand-600/20 transition-all hover:scale-[1.02] disabled:opacity-50"
          >
            {isLoading ? 'Processing...' : (
              <>
                {mode === 'login' && 'Sign In'}
                {mode === 'register' && 'Create Account'}
                {mode === 'forgot' && 'Send Reset Token'}
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-slate-800 light:border-slate-200 text-center text-xs text-slate-400">
          {mode === 'login' && (
            <>
              Don't have an account?{' '}
              <button type="button" onClick={() => setMode('register')} className="text-brand-400 font-semibold hover:underline">
                Register here
              </button>
              <br />
              <button type="button" onClick={() => setMode('forgot')} className="mt-2 text-slate-500 hover:underline">
                Forgot password?
              </button>
            </>
          )}
          {mode === 'register' && (
            <>
              Already have an account?{' '}
              <button type="button" onClick={() => setMode('login')} className="text-brand-400 font-semibold hover:underline">
                Sign in
              </button>
            </>
          )}
          {mode === 'forgot' && (
            <button type="button" onClick={() => setMode('login')} className="text-brand-400 font-semibold hover:underline">
              Back to Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
