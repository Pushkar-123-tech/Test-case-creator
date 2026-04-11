// App.jsx
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Layout/Sidebar';
import { Toast } from './components/Layout/Toast';
import { Dashboard } from './components/Dashboard/Dashboard';
import { TestGenerator } from './components/Generator/TestGenerator';
import { History } from './components/History/History';
import { AnalyticsDashboard } from './components/Analytics/AnalyticsDashboard';
import { TemplatesGrid } from './components/Templates/TemplatesGrid';
import { Settings } from './components/Settings/Settings';
import { GithubIntegration } from './components/Codebase/GithubIntegration';
import { AppProvider, useAppContext } from './components/contexts/AppContext';
import Auth from './components/Auth/Auth';
import { supabase } from './utils/supabase';

function AppContent() {
  const { user, loading, settings } = useAppContext();
  const [currentView, setCurrentView] = useState('history');
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [toast, setToast] = useState({ show: false, message: '' });

  console.log('AppContent render:', { user, loading, currentView, theme: settings.theme });

  // Apply theme to document
  useEffect(() => {
    const htmlElement = document.documentElement;
    if (settings.theme === 'light') {
      htmlElement.classList.add('light-theme');
      htmlElement.classList.remove('dark-theme');
    } else if (settings.theme === 'dark') {
      htmlElement.classList.add('dark-theme');
      htmlElement.classList.remove('light-theme');
    } else {
      // System default
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (prefersDark) {
        htmlElement.classList.add('dark-theme');
        htmlElement.classList.remove('light-theme');
      } else {
        htmlElement.classList.add('light-theme');
        htmlElement.classList.remove('dark-theme');
      }
    }
  }, [settings.theme]);

  const showToast = (message) => {
    setToast({ show: true, message });
    setTimeout(() => setToast({ show: false, message: '' }), 3000);
  };

  const handleSelectTemplate = (template) => {
    setSelectedTemplate(template);
    setCurrentView('generator');
  };

  const renderView = () => {
    console.log('Rendering view:', currentView);
    try {
      switch (currentView) {
        case 'dashboard':
          console.log('Rendering Dashboard');
          return <Dashboard showToast={showToast} />;
        case 'generator':
          console.log('Rendering TestGenerator');
          return <TestGenerator showToast={showToast} selectedTemplate={selectedTemplate} onTemplateUsed={() => setSelectedTemplate(null)} />;
        case 'history':
          console.log('Rendering History');
          return <History showToast={showToast} />;
        case 'analytics':
          console.log('Rendering Analytics');
          return <AnalyticsDashboard />;
        case 'templates':
          console.log('Rendering Templates');
          return <TemplatesGrid onSelectTemplate={handleSelectTemplate} />;
        case 'settings':
          console.log('Rendering Settings');
          return <Settings />;
        case 'codebase':
          console.log('Rendering Codebase Integration');
          return <GithubIntegration showToast={showToast} />;
        default:
          console.log('Rendering default Dashboard');
          return <Dashboard showToast={showToast} />;
      }
    } catch (error) {
      console.error('Error rendering view:', error);
      return <div className="p-8 text-white">Error rendering view: {error.message}</div>;
    }
  };

  if (loading) {
    return (
      <div className="h-screen bg-gray-900 flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!user) {
    return <Auth onAuthSuccess={() => showToast('Successfully logged in!')} />;
  }

  return (
    <div className={`h-screen ${settings.theme === 'light' ? 'bg-white text-gray-900' : 'bg-gray-900 text-white'} flex`}>
      <Sidebar currentView={currentView} setCurrentView={setCurrentView} user={user} />
      <main className={`flex-1 overflow-auto ${settings.theme === 'light' ? 'bg-white' : 'bg-gray-900'}`}>
        {renderView()}
      </main>
      {toast.show && <Toast message={toast.message} />}
    </div>
  );

}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;