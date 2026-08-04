import React, { useState } from 'react';
import { Toaster } from 'sonner';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/layout/Navbar';
import { ChatWorkstation } from './components/chat/ChatWorkstation';
import { DocumentManager } from './components/documents/DocumentManager';
import { AnalyticsDashboard } from './components/analytics/AnalyticsDashboard';
import { UserManagement } from './components/admin/UserManagement';
import { SettingsPage } from './pages/SettingsPage';
import { AuthModal } from './components/auth/AuthModal';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'chat' | 'documents' | 'analytics' | 'admin' | 'settings'>('chat');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 light:bg-slate-50 light:text-slate-900 transition-colors">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
      />

      <main className="mx-auto w-full">
        {activeTab === 'chat' && <ChatWorkstation />}
        {activeTab === 'documents' && <DocumentManager />}
        {activeTab === 'analytics' && <AnalyticsDashboard />}
        {activeTab === 'admin' && <UserManagement />}
        {activeTab === 'settings' && <SettingsPage />}
      </main>

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
      <Toaster position="bottom-right" theme="dark" richColors />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
