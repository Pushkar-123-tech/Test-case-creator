// contexts/AppContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../../utils/supabase';

const AppContext = createContext();

export function useAppContext() {
  return useContext(AppContext);
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generatedSets, setGeneratedSets] = useState([]);
  const [config, setConfig] = useState({
    platform_name: 'TestGen AI',
    platform_tagline: 'AI Test Generator',
    generate_button_text: 'Generate Test Cases',
    background_color: '#0a0a0f',
    surface_color: '#13131f',
    text_color: '#e8e8f0',
    primary_color: '#6c63ff',
    accent_color: '#00d4aa',
    font_family: 'Syne',
    font_size: 14
  });
  
  const [settings, setSettings] = useState({
    theme: 'dark',
    framework: 'jest',
    languageModel: 'gemini-pro',
    maxTestCases: 20,
    geminiApiKey: '',
    openaiApiKey: '',
    notifications: true
  });

  useEffect(() => {
    // Load settings from localStorage
    const savedSettings = localStorage.getItem('testCreatorSettings');
    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings));
      } catch (error) {
        console.error('Failed to load settings:', error);
      }
    }
    
    // Check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const updateSettings = (newSettings) => {
    setSettings(newSettings);
    localStorage.setItem('testCreatorSettings', JSON.stringify(newSettings));
  };

  const value = {
    user,
    loading,
    generatedSets,
    setGeneratedSets,
    config,
    setConfig,
    settings,
    updateSettings
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}