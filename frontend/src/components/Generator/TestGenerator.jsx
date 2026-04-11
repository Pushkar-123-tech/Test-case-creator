// components/Generator/TestGenerator.jsx
import React, { useState, useEffect } from 'react';
import TestCaseCard from './TestCaseCard';
import AISettings from './AISettings';
import { Sparkles } from 'lucide-react';
import { aiClient } from '../../utils/aiClient';
import { useAppContext } from '../contexts/AppContext';

export function TestGenerator({ showToast, selectedTemplate, onTemplateUsed }) {
  console.log('TestGenerator component rendered', { selectedTemplate });
  const { user, settings } = useAppContext();
  const [requirement, setRequirement] = useState('');
  const [module, setModule] = useState('Authentication');
  const [testType, setTestType] = useState('Mixed');
  const [caseCount, setCaseCount] = useState('10');
  const [coverage, setCoverage] = useState('Standard');
  const [testCases, setTestCases] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [insights, setInsights] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [extras, setExtras] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeView, setActiveView] = useState('tests'); // 'tests', 'analysis', 'insights'
  const [generatorSettings, setGeneratorSettings] = useState({
    edgeCases: true,
    negativeTests: true,
    autoPrioritize: true,
    selectedFramework: settings.framework,
    selectedLanguageModel: settings.languageModel,
    maxCases: settings.maxTestCases
  });

  useEffect(() => {
    // Update generator settings when app settings change
    setGeneratorSettings(prev => ({
      ...prev,
      selectedFramework: settings.framework,
      selectedLanguageModel: settings.languageModel,
      maxCases: settings.maxTestCases
    }));
  }, [settings]);

  // Check for selected template on component mount or when selectedTemplate changes
  useEffect(() => {
    if (selectedTemplate) {
      setRequirement(selectedTemplate.requirement);
      setModule(selectedTemplate.module);
      setTestType(selectedTemplate.testType);
      setCaseCount(selectedTemplate.caseCount);
      setCoverage('Comprehensive');
      // Call the callback to clear the template
      if (onTemplateUsed) {
        onTemplateUsed();
      }
    }
  }, [selectedTemplate, onTemplateUsed]);

  const handleGenerate = async () => {
    if (!requirement.trim()) {
      showToast('Please describe your feature');
      return;
    }

    // Validate API key is set
    if (!settings.geminiApiKey) {
      showToast('Please set your Gemini API key in Settings');
      return;
    }

    setLoading(true);

    try {
      // Use real AI generation with settings applied
      const prompt = `
        Feature: ${requirement}
        Module: ${module}
        Test Type: ${testType}
        Number of cases: ${Math.min(parseInt(caseCount), settings.maxTestCases)}
        Coverage: ${coverage}
        Framework: ${settings.framework}
        Language Model: ${settings.languageModel}
        Settings: ${JSON.stringify(generatorSettings)}
      `;

      const response = await aiClient.generateTests(prompt, testType.toLowerCase(), user?.id, {
        module,
        caseCount: Math.min(parseInt(caseCount), settings.maxTestCases),
        coverage,
        settings: generatorSettings,
        framework: settings.framework,
        languageModel: settings.languageModel
      });
      console.log("AI Response:", response);
      
      if (response.success && response.data && response.data.testCases) {
        // Map the AI response to the format expected by TestCaseCard
        const formattedCases = response.data.testCases.map((tc, index) => {
          // Ensure tc is an object
          if (typeof tc !== 'object' || tc === null) {
            return {
              id: index + 1,
              title: `Test Case ${index + 1}`,
              description: String(tc),
              steps: [{ step: 1, action: String(tc), expected: 'Verify the result' }],
              severity: 'Medium',
              type: testType !== 'Mixed' ? testType : 'Functional',
              coverage: coverage,
              module: module,
              framework: settings.framework
            };
          }

          // Convert testSteps array to the format expected by TestCaseCard
          let formattedSteps = [];
          if (tc.testSteps && Array.isArray(tc.testSteps)) {
            formattedSteps = tc.testSteps.map((stepText, stepIndex) => {
              // Try to parse "Step X: Description" format
              const stepMatch = stepText.match(/^Step (\d+):\s*(.+)$/);
              if (stepMatch) {
                return {
                  step: parseInt(stepMatch[1]),
                  action: stepMatch[2],
                  expected: tc.expectedResult?.output || 'Expected result'
                };
              } else {
                return {
                  step: stepIndex + 1,
                  action: stepText,
                  expected: tc.expectedResult?.output || 'Expected result'
                };
              }
            });
          } else if (tc.steps && Array.isArray(tc.steps)) {
            formattedSteps = tc.steps;
          } else {
            // Fallback: create a single step from description
            formattedSteps = [{
              step: 1,
              action: tc.description || tc.title || 'Execute test',
              expected: tc.expectedResult?.output || tc.expectedOutput || 'Expected result'
            }];
          }

          return {
            id: tc.id || index + 1,
            title: tc.title || tc.description || `Test Case ${index + 1}`,
            description: tc.description || '',
            steps: formattedSteps,
            severity: tc.severity || (index % 3 === 0 ? 'Critical' : index % 2 === 0 ? 'High' : 'Medium'),
            type: testType !== 'Mixed' ? testType : (index % 3 === 0 ? 'Functional' : index % 2 === 0 ? 'Regression' : 'E2E'),
            coverage: coverage,
            module: module,
            testCode: tc.testCode,
            framework: settings.framework
          };
        });
        
        setTestCases(formattedCases);
        setAnalysis(response.data.analysis || null);
        setInsights(response.data.insights || null);
        setMetrics(response.data.metrics || null);
        setExtras(response.data.extras || null);
        showToast(`${formattedCases.length} test cases generated successfully!`);
      } else {
        const errorMessage = response.error || 'Invalid response format from AI';
        console.error('AI Response:', response);
        throw new Error(errorMessage);
      }
    } catch (error) {
      console.error('Error generating test cases:', error);
      showToast('Failed to generate test cases: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent mb-2">
            AI Test Case Generator
          </h1>
          <p className="text-slate-400 text-lg">Describe your feature and let AI create comprehensive test cases.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/20 border border-green-500/30 rounded-full">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs font-medium text-green-400">AI Online</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8">
        {/* Left Column */}
        <div className="flex flex-col gap-6">
          {/* Input Section */}
          <div className="glass p-8">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
              <Sparkles className="text-primary-500" size={24} />
              Feature Requirements
            </h2>
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-sm font-medium text-slate-300 block mb-3">Feature Description *</label>
                <textarea
                  className="ai-input"
                  rows="5"
                  placeholder="e.g. 'User login with email and password. Validate email format, password strength, rate limiting after 5 failed attempts, and 2FA option...'"
                  value={requirement}
                  onChange={(e) => setRequirement(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-300 block mb-3">Module</label>
                  <select className="ai-input py-3" value={module} onChange={(e) => setModule(e.target.value)}>
                    <option>Authentication</option>
                    <option>Payment</option>
                    <option>Database</option>
                    <option>API</option>
                    <option>UI/UX</option>
                    <option>Performance</option>
                    <option>Security</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-300 block mb-3">Test Type</label>
                  <select className="ai-input py-3" value={testType} onChange={(e) => setTestType(e.target.value)}>
                    <option>Mixed</option>
                    <option>Functional</option>
                    <option>Regression</option>
                    <option>Performance</option>
                    <option>Security</option>
                    <option>Integration</option>
                    <option>E2E</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-300 block mb-3">Number of Cases</label>
                  <select className="ai-input py-3" value={caseCount} onChange={(e) => setCaseCount(e.target.value)}>
                    {[5, 10, 15, 20, 25].map(num => 
                      num <= settings.maxTestCases ? <option key={num}>{num}</option> : null
                    )}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-300 block mb-3">Coverage Level</label>
                  <select className="ai-input py-3" value={coverage} onChange={(e) => setCoverage(e.target.value)}>
                    <option>Standard</option>
                    <option>Comprehensive</option>
                    <option>Edge Cases</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Generated Content Section */}
          <div className="glass p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 border-b border-white/10 pb-6">
              <div>
                <h2 className="text-xl font-bold text-white mb-1">Generated Output</h2>
                <p className="text-sm text-slate-400">
                  {testCases.length} test cases and full codebase analysis
                </p>
              </div>
              
              <div className="flex bg-slate-900/50 p-1 rounded-xl mt-4 md:mt-0">
                <button 
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeView === 'tests' ? 'bg-[#6c63ff] text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                  onClick={() => setActiveView('tests')}
                >
                  Test Cases
                </button>
                <button 
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeView === 'analysis' ? 'bg-[#6c63ff] text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                  onClick={() => setActiveView('analysis')}
                >
                  Repo Analysis
                </button>
                <button 
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeView === 'insights' ? 'bg-[#6c63ff] text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                  onClick={() => setActiveView('insights')}
                >
                  Insights & Metrics
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="loading-spinner mb-6"></div>
                  <p className="text-slate-200 font-semibold text-lg">AI is processing your request...</p>
                  <p className="text-sm text-slate-500 mt-2">Analyzing repository and generating comprehensive tests</p>
                </div>
              ) : testCases.length > 0 ? (
                <>
                  {activeView === 'tests' && (
                    <div className="flex flex-col gap-4 animate-in fade-in duration-500">
                      {testCases.map(testCase => (
                        <TestCaseCard key={testCase.id} testCase={testCase} />
                      ))}
                    </div>
                  )}

                  {activeView === 'analysis' && analysis && (
                    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white/5 p-6 rounded-xl border border-white/10">
                          <h3 className="text-[#a78bfa] font-bold text-sm uppercase tracking-wider mb-4">Project Structure</h3>
                          <p className="text-slate-300 text-sm leading-relaxed">{analysis.structure}</p>
                        </div>
                        <div className="bg-white/5 p-6 rounded-xl border border-white/10">
                          <h3 className="text-[#a78bfa] font-bold text-sm uppercase tracking-wider mb-4">Entry Points</h3>
                          <ul className="list-disc list-inside text-slate-300 text-sm space-y-2">
                            {analysis.entryPoints?.map((ep, i) => <li key={i}>{ep}</li>)}
                          </ul>
                        </div>
                      </div>

                      <div className="bg-white/5 p-6 rounded-xl border border-white/10">
                        <h3 className="text-[#a78bfa] font-bold text-sm uppercase tracking-wider mb-4">API Endpoints</h3>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-sm">
                            <thead>
                              <tr className="border-b border-white/10 text-slate-400">
                                <th className="pb-3 pr-4">Method</th>
                                <th className="pb-3 px-4">Endpoint</th>
                                <th className="pb-3 pl-4">Description</th>
                              </tr>
                            </thead>
                            <tbody className="text-slate-300">
                              {analysis.apiEndpoints?.map((api, i) => (
                                <tr key={i} className="border-b border-white/5 last:border-0">
                                  <td className="py-3 pr-4"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${api.method === 'GET' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'}`}>{api.method}</span></td>
                                  <td className="py-3 px-4 font-mono text-slate-400">{api.path}</td>
                                  <td className="py-3 pl-4">{api.description}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div className="bg-white/5 p-6 rounded-xl border border-white/10">
                        <h3 className="text-[#a78bfa] font-bold text-sm uppercase tracking-wider mb-4">Data Flow</h3>
                        <div className="flex items-center gap-4 text-sm font-mono overflow-x-auto pb-2">
                          {analysis.dataFlow?.split('->').map((step, i, arr) => (
                            <React.Fragment key={i}>
                              <div className="bg-slate-900 px-4 py-2 rounded border border-white/10 whitespace-nowrap text-slate-300">{step.trim()}</div>
                              {i < arr.length - 1 && <span className="text-slate-600">→</span>}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white/5 p-6 rounded-xl border border-white/10">
                          <h3 className="text-[#a78bfa] font-bold text-sm uppercase tracking-wider mb-4">Core Dependencies</h3>
                          <div className="flex flex-wrap gap-2">
                            {analysis.dependencies?.map((dep, i) => <span key={i} className="bg-slate-900 px-3 py-1 rounded-full text-xs text-slate-400 border border-white/5">{dep}</span>)}
                          </div>
                        </div>
                        <div className="bg-white/5 p-6 rounded-xl border border-white/10">
                          <h3 className="text-[#a78bfa] font-bold text-sm uppercase tracking-wider mb-4">Required Env Variables</h3>
                          <div className="flex flex-wrap gap-2">
                            {analysis.envVars?.map((env, i) => <span key={i} className="bg-slate-900 px-3 py-1 rounded-full text-xs text-slate-400 border border-white/5 font-mono">{env}</span>)}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeView === 'insights' && insights && (
                    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-[#6c63ff]/10 p-6 rounded-2xl border border-[#6c63ff]/20 flex flex-col items-center justify-center text-center">
                          <div className="text-3xl font-bold text-white mb-1">{metrics?.coverageEstimate || 'N/A'}</div>
                          <div className="text-xs text-[#a78bfa] uppercase font-bold tracking-widest">Coverage Estimate</div>
                        </div>
                        <div className="col-span-2 bg-white/5 p-6 rounded-2xl border border-white/10">
                          <h3 className="text-[#a78bfa] font-bold text-sm uppercase tracking-wider mb-4">High Risk Areas</h3>
                          <div className="flex flex-wrap gap-3">
                            {metrics?.riskyAreas?.map((area, i) => (
                              <div key={i} className="flex items-center gap-2 bg-red-500/10 text-red-400 px-4 py-2 rounded-xl text-sm border border-red-500/20">
                                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                {area}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                          <h4 className="text-white font-bold mb-4 flex items-center gap-2">
                            <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                            Missing Validation
                          </h4>
                          <ul className="space-y-3">
                            {insights.missingValidation?.map((item, i) => (
                              <li key={i} className="text-slate-400 text-sm flex gap-3">
                                <span className="text-[#6c63ff] font-bold">•</span>
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                          <h4 className="text-white font-bold mb-4 flex items-center gap-2">
                            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                            Architecture Suggestions
                          </h4>
                          <ul className="space-y-3">
                            {insights.suggestions?.map((item, i) => (
                              <li key={i} className="text-slate-400 text-sm flex gap-3">
                                <span className="text-[#6c63ff] font-bold">•</span>
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="bg-[#6c63ff]/5 p-8 rounded-2xl border border-[#6c63ff]/20">
                        <h3 className="text-white font-bold text-lg mb-6">Advanced Security Recommendations</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div>
                            <h4 className="text-[#a78bfa] text-xs font-bold uppercase tracking-widest mb-4">Security Improvements</h4>
                            <ul className="space-y-3">
                              {extras?.securityImprovements?.map((item, i) => (
                                <li key={i} className="text-slate-300 text-sm flex gap-3 items-center">
                                  <div className="w-1.5 h-1.5 bg-[#6c63ff] rounded-full"></div>
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <h4 className="text-[#a78bfa] text-xs font-bold uppercase tracking-widest mb-4">Integration Strategies</h4>
                            <ul className="space-y-3">
                              {extras?.integrationSuggestions?.map((item, i) => (
                                <li key={i} className="text-slate-300 text-sm flex gap-3 items-center">
                                  <div className="w-1.5 h-1.5 bg-[#6c63ff] rounded-full"></div>
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-20">
                  <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Sparkles size={32} className="text-slate-600" />
                  </div>
                  <p className="text-slate-300 font-bold text-xl">Ready to Analyze</p>
                  <p className="text-slate-500 mt-2 max-w-sm mx-auto text-sm">Fill in the requirements and click generate to get full codebase insights and test suites.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-6 sticky top-8">
          <AISettings settings={settings} setSettings={setSettings} />

          <button
            className={`btn-primary w-full py-5 text-lg font-semibold flex items-center justify-center gap-3 ${!loading ? 'animate-glow' : ''}`}
            onClick={handleGenerate}
            disabled={loading}
          >
            {loading ? (
              <div className="flex items-center gap-3">
                <div className="loading-spinner"></div>
                <span>Generating...</span>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Sparkles size={20} />
                <span>Generate Test Cases</span>
              </div>
            )}
          </button>
         
        </div>
      </div>
    </div>
  );
}