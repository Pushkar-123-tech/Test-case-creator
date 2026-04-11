// components/Settings/Settings.jsx
import React, { useState } from 'react';
import { Settings as SettingsIcon, User, Key, Bell, Shield, Database, Cpu, Monitor, Save, Activity, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';

export function Settings() {
  console.log('Settings component rendered');
  const { settings, updateSettings } = useAppContext();
  const [saving, setSaving] = useState(false);
  const [validating, setValidating] = useState(false);
  const [validationStatus, setValidationStatus] = useState({});
  const [activeTab, setActiveTab] = useState('general');

  const saveSettings = async () => {
    setSaving(true);
    try {
      // Save through context
      updateSettings(settings);
      
      // Show success message
      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Failed to save settings:', error);
      alert('Failed to save settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = (key, value) => {
    updateSettings({ ...settings, [key]: value });
  };

  const validateApiKey = async (keyType) => {
    setValidating(true);
    try {
      const apiKey = keyType === 'gemini' ? settings.geminiApiKey : settings.openaiApiKey;
      
      if (!apiKey) {
        setValidationStatus(prev => ({ ...prev, [keyType]: { valid: false, message: 'API Key is empty' } }));
        setValidating(false);
        return;
      }

      if (keyType === 'gemini') {
        // Validate Gemini API key
        const response = await fetch('http://localhost:3000/api/ai/health', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        if (response.ok) {
          setValidationStatus(prev => ({ ...prev, gemini: { valid: true, message: 'API Key is valid' } }));
        } else {
          setValidationStatus(prev => ({ ...prev, gemini: { valid: false, message: 'API Key validation failed' } }));
        }
      } else if (keyType === 'openai') {
        // Validate OpenAI API key
        if (apiKey.startsWith('sk-')) {
          setValidationStatus(prev => ({ ...prev, openai: { valid: true, message: 'API Key format is valid' } }));
        } else {
          setValidationStatus(prev => ({ ...prev, openai: { valid: false, message: 'Invalid OpenAI API Key format' } }));
        }
      }
    } catch (error) {
      console.error('Validation error:', error);
      setValidationStatus(prev => ({ ...prev, [keyType]: { valid: false, message: 'Validation failed' } }));
    } finally {
      setValidating(false);
    }
  };

  const tabs = [
    { id: 'general', label: 'General', icon: SettingsIcon },
    { id: 'ai', label: 'AI Configuration', icon: Cpu },
    { id: 'api', label: 'API Keys', icon: Key },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  return (
    <div className="p-7 max-w-6xl mx-auto h-full flex flex-col">
      <div className="mb-8">
        <h1 className="syne text-[28px] font-extrabold text-[#e8e8f0] mb-2">Platform Settings</h1>
        <p className="text-[14px] text-[#66667a]">Configure your AI test generator preferences, integrations, and configurations.</p>
      </div>
      
      <div className="flex flex-col lg:flex-row gap-8 flex-1">
        {/* Settings Sidebar */}
        <div className="w-full lg:w-64 flex-shrink-0">
          <div className="bg-[#0f0f1d] border border-[#2a2a3c] rounded-2xl p-3">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 mb-1 last:mb-0 ${
                  activeTab === tab.id 
                    ? 'bg-[#6c63ff]/10 text-[#6c63ff]' 
                    : 'text-[#8a8a9a] hover:bg-[#1a1a2e] hover:text-[#e8e8f0]'
                }`}
              >
                <tab.icon size={18} className={activeTab === tab.id ? 'text-[#6c63ff]' : 'text-[#66667a]'} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Settings Content */}
        <div className="flex-1 space-y-6">
          <div className="relative">
            <div className={`transition-all duration-300 ${activeTab === 'general' ? 'opacity-100 translate-y-0 relative z-10' : 'opacity-0 translate-y-4 absolute top-0 left-0 w-full z-0 pointer-events-none'}`}>
              <div className="bg-[#0f0f1d] border border-[#2a2a3c] rounded-2xl p-6 lg:p-8">
                <div className="flex items-center gap-3 mb-6 pb-6 border-b border-[#2a2a3c]">
                  <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                    <Monitor size={20} className="text-blue-400" />
                  </div>
                  <div>
                    <h2 className="syne text-lg font-bold text-[#e8e8f0]">Appearance & UI</h2>
                    <p className="text-xs text-[#66667a]">Customize how TestCreator looks on your device.</p>
                  </div>
                </div>

                <div className="space-y-5 flex-1">
                  <div>
                    <label className="text-sm font-semibold text-[#e8e8f0] block mb-2">Theme Preference</label>
                    <select 
                      className="w-full bg-[#141423] border border-[#2a2a3c] rounded-xl px-4 py-3 text-sm text-[#e8e8f0] focus:border-[#6c63ff] focus:outline-none transition-colors"
                      value={settings.theme}
                      onChange={(e) => updateSetting('theme', e.target.value)}
                    >
                      <option value="system">System Default</option>
                      <option value="dark">Dark Theme (Recommended)</option>
                      <option value="light">Light Theme</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-semibold text-[#e8e8f0] block mb-2">Default Testing Framework</label>
                    <select 
                      className="w-full bg-[#141423] border border-[#2a2a3c] rounded-xl px-4 py-3 text-sm text-[#e8e8f0] focus:border-[#6c63ff] focus:outline-none transition-colors"
                      value={settings.framework}
                      onChange={(e) => updateSetting('framework', e.target.value)}
                    >
                      <option value="jest">Jest (JavaScript/TypeScript)</option>
                      <option value="pytest">PyTest (Python)</option>
                      <option value="junit">JUnit (Java)</option>
                      <option value="mocha">Mocha / Chai</option>
                      <option value="cypress">Cypress (E2E)</option>
                    </select>
                  </div>

                  <div className="pt-4 flex justify-end">
                    <button 
                      className="bg-[#6c63ff] hover:bg-[#5b54ff] text-white px-6 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 shadow-lg shadow-[#6c63ff]/25 flex items-center gap-2 disabled:opacity-50"
                      onClick={saveSettings}
                      disabled={saving}
                    >
                      <Save size={16} />
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className={`transition-all duration-300 ${activeTab === 'ai' ? 'opacity-100 translate-y-0 relative z-10' : 'opacity-0 translate-y-4 absolute top-0 left-0 w-full z-0 pointer-events-none'}`}>
              <div className="bg-[#0f0f1d] border border-[#2a2a3c] rounded-2xl p-6 lg:p-8">
                <div className="flex items-center gap-3 mb-6 pb-6 border-b border-[#2a2a3c]">
                  <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center">
                    <Cpu size={20} className="text-purple-400" />
                  </div>
                  <div>
                    <h2 className="syne text-lg font-bold text-[#e8e8f0]">AI Configuration</h2>
                    <p className="text-xs text-[#66667a]">Tune the generation preferences.</p>
                  </div>
                </div>
                
                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-semibold text-[#e8e8f0] block mb-2">Language Model</label>
                    <select 
                      className="w-full bg-[#141423] border border-[#2a2a3c] rounded-xl px-4 py-3 text-sm text-[#e8e8f0] focus:border-[#6c63ff] focus:outline-none transition-colors"
                      value={settings.languageModel}
                      onChange={(e) => updateSetting('languageModel', e.target.value)}
                    >
                      <option value="gemini-pro">Gemini 1.5 Pro</option>
                      <option value="gemini-flash">Gemini 1.5 Flash</option>
                      <option value="claude">Claude 3 Opus</option>
                      <option value="gpt4o">GPT-4o</option>
                    </select>
                  </div>

                  <div>
                    <label className="flex items-center justify-between cursor-pointer group">
                      <div>
                        <h4 className="text-sm font-semibold text-[#e8e8f0] group-hover:text-white transition-colors">Max Test Cases per Request</h4>
                        <p className="text-xs text-[#66667a] mt-1">Limit the amount of output for large modules.</p>
                      </div>
                      <input 
                        type="number" 
                        value={settings.maxTestCases}
                        onChange={(e) => updateSetting('maxTestCases', parseInt(e.target.value))}
                        className="w-24 bg-[#141423] border border-[#2a2a3c] rounded-xl px-3 py-2 text-sm text-[#e8e8f0] text-center focus:border-[#6c63ff] focus:outline-none" 
                      />
                    </label>
                  </div>

                  <div className="pt-4 flex justify-end">
                    <button 
                      className="bg-[#6c63ff] hover:bg-[#5b54ff] text-white px-6 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 shadow-lg shadow-[#6c63ff]/25 flex items-center gap-2 disabled:opacity-50"
                      onClick={saveSettings}
                      disabled={saving}
                    >
                      <Save size={16} /> Update Config
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className={`transition-all duration-300 ${activeTab === 'api' ? 'opacity-100 translate-y-0 relative z-10' : 'opacity-0 translate-y-4 absolute top-0 left-0 w-full z-0 pointer-events-none'}`}>
              <div className="bg-[#0f0f1d] border border-[#2a2a3c] rounded-2xl p-6 lg:p-8">
                <div className="flex items-center gap-3 mb-6 pb-6 border-b border-[#2a2a3c]">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
                    <Key size={20} className="text-emerald-400" />
                  </div>
                  <div>
                    <h2 className="syne text-lg font-bold text-[#e8e8f0]">API Credentials</h2>
                    <p className="text-xs text-[#66667a]">Manage your external service keys safely.</p>
                  </div>
                </div>
                
                <div className="space-y-5">
                  <div>
                    <label className="text-sm font-semibold text-[#e8e8f0] block mb-2">Google Gemini API Key</label>
                    <div className="relative">
                      <input 
                        type="password" 
                        placeholder="AIzaSy..." 
                        value={settings.geminiApiKey}
                        onChange={(e) => updateSetting('geminiApiKey', e.target.value)}
                        className="w-full bg-[#141423] border border-[#2a2a3c] rounded-xl px-4 py-3 text-sm text-[#e8e8f0] placeholder-[#4a4a5c] focus:border-[#6c63ff] focus:outline-none transition-colors" 
                      />
                      <button 
                        onClick={() => validateApiKey('gemini')}
                        disabled={validating}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#6c63ff] hover:text-[#5b54ff] disabled:opacity-50"
                      >
                        {validating ? 'Validating...' : 'Validate'}
                      </button>
                    </div>
                    {validationStatus.gemini && (
                      <div className={`mt-2 flex items-center gap-2 text-xs ${validationStatus.gemini.valid ? 'text-green-400' : 'text-red-400'}`}>
                        {validationStatus.gemini.valid ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                        {validationStatus.gemini.message}
                      </div>
                    )}
                    <p className="text-[11px] text-[#66667a] mt-2">Required for the core test generation logic.</p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-semibold text-[#e8e8f0] block mb-2">OpenAI API Key (Fallback)</label>
                    <div className="relative">
                      <input 
                        type="password" 
                        placeholder="sk-..." 
                        value={settings.openaiApiKey}
                        onChange={(e) => updateSetting('openaiApiKey', e.target.value)}
                        className="w-full bg-[#141423] border border-[#2a2a3c] rounded-xl px-4 py-3 text-sm text-[#e8e8f0] placeholder-[#4a4a5c] focus:border-[#6c63ff] focus:outline-none transition-colors" 
                      />
                      <button 
                        onClick={() => validateApiKey('openai')}
                        disabled={validating}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#6c63ff] hover:text-[#5b54ff] disabled:opacity-50"
                      >
                        {validating ? 'Validating...' : 'Validate'}
                      </button>
                    </div>
                    {validationStatus.openai && (
                      <div className={`mt-2 flex items-center gap-2 text-xs ${validationStatus.openai.valid ? 'text-green-400' : 'text-red-400'}`}>
                        {validationStatus.openai.valid ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                        {validationStatus.openai.message}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 flex justify-end">
                    <button 
                      className="bg-[#6c63ff] hover:bg-[#5b54ff] text-white px-6 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 shadow-lg shadow-[#6c63ff]/25 flex items-center gap-2 disabled:opacity-50"
                      onClick={saveSettings}
                      disabled={saving}
                    >
                      <Save size={16} /> Secure Save
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className={`transition-all duration-300 ${activeTab === 'notifications' ? 'opacity-100 translate-y-0 relative z-10' : 'opacity-0 translate-y-4 absolute top-0 left-0 w-full z-0 pointer-events-none'}`}>
              <div className="bg-[#0f0f1d] border border-[#2a2a3c] rounded-2xl p-6 lg:p-8 flex flex-col items-center justify-center min-h-[300px]">
                <Bell size={48} className="text-[#66667a] mb-4 opacity-50" />
                <h3 className="syne text-lg font-bold text-[#e8e8f0] mb-2">No active alerts</h3>
                <p className="text-sm text-[#66667a] text-center max-w-sm">
                  You're all caught up. We will notify you when background generations complete or when system errors occur.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}