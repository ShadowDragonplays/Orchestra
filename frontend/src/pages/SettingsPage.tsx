import React, { useState } from 'react';
import { User as UserIcon, Shield, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { toast } from 'sonner';

export const SettingsPage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const updated = await authService.updateProfile({ full_name: fullName });
      updateUser(updated);
      toast.success('Profile updated successfully!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-100 light:text-slate-900 tracking-tight flex items-center gap-2">
          <UserIcon className="h-6 w-6 text-brand-500" /> Account & Profile Settings
        </h1>
        <p className="text-xs text-slate-400 mt-1">Manage your account information, role permissions, and platform preferences.</p>
      </div>

      <form onSubmit={handleSave} className="rounded-2xl bg-slate-900/80 light:bg-white border border-slate-800 light:border-slate-300 p-6 shadow-xl space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 light:text-slate-700 mb-1">Email Address</label>
          <input
            type="text"
            disabled
            value={user?.email || ''}
            className="w-full rounded-xl bg-slate-950/50 light:bg-slate-100 border border-slate-800 light:border-slate-300 px-3 py-2 text-xs text-slate-400 cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 light:text-slate-700 mb-1">Full Name</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl bg-slate-950 light:bg-slate-100 border border-slate-800 light:border-slate-300 px-3 py-2 text-xs text-slate-200 light:text-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 light:text-slate-700 mb-1">Role Privilege</label>
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-brand-500/20 text-brand-300 px-3 py-1 text-xs font-semibold uppercase border border-brand-500/30">
            <Shield className="h-3.5 w-3.5" />
            {user?.role}
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white px-5 py-2.5 text-xs font-semibold shadow-lg shadow-brand-600/20 transition-all hover:scale-105"
          >
            <Save className="h-4 w-4" />
            {isSaving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};
