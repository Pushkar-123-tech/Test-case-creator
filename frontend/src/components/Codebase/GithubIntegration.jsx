import React, { useState } from 'react';
import { FolderGit2, Play, CheckCircle, XCircle, Clock, AlertCircle, FileCode, Check, RefreshCw, BarChart } from "lucide-react";
import { aiClient } from '../../utils/aiClient';
import { useAppContext } from '../contexts/AppContext';

export function GithubIntegration({ showToast }) {
  const { user } = useAppContext();
  const [repoUrl, setRepoUrl] = useState('');
  const [instructions, setInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('');

  const [analysisResult, setAnalysisResult] = useState(null);
  const [runningTests, setRunningTests] = useState(false);
  const [testResults, setTestResults] = useState(null);

  const handleAnalyze = async () => {
    if (!repoUrl) {
      showToast('Please enter a GitHub repository URL');
      return;
    }

    // Quick validation
    if (!repoUrl.includes('github.com/')) {
      showToast('Please enter a valid GitHub URL (e.g. https://github.com/owner/repo)');
      return;
    }

    setLoading(true);
    setProgress(10);
    setStatusText('Fetching repository structure...');

    try {
      // Step 1: Fetch and Analyze (Mocking progress)
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev < 30) return prev + 5;
          if (prev < 60) {
            setStatusText('Reading context and understanding data flows...');
            return prev + 2;
          }
          if (prev < 85) {
            setStatusText('Generating localized test cases...');
            return prev + 1;
          }
          return prev;
        });
      }, 500);

      const response = await aiClient.request('/api/ai/analyze-github', {
        method: 'POST',
        body: JSON.stringify({ repoUrl, instructions, userId: user?.id })
      });

      clearInterval(interval);

      if (response && response.success) {
        setProgress(100);
        setStatusText('Analysis Complete!');
        setAnalysisResult(response.data);
        showToast('Repository analyzed successfully');
      } else {
        throw new Error(response?.message || 'Analysis failed');
      }

    } catch (error) {
      console.error('Github integration error:', error);
      showToast(error.message || 'Error deeply analyzing codebase');
      setAnalysisResult(null);
    } finally {
      setTimeout(() => setLoading(false), 500);
    }
  };

  const handleRunTests = async () => {
    if (!analysisResult) return;

    setRunningTests(true);
    setTestResults(null);

    try {
      // Make a request to run the tests automatically
      const response = await aiClient.request('/api/ai/run-tests', {
        method: 'POST',
        body: JSON.stringify({
          testCases: analysisResult.testCases,
          repoContext: analysisResult.contextSummary,
          userId: user?.id
        })
      });

      if (response && response.success) {
        setTestResults(response.data);
        showToast('Test execution completed');
      } else {
        throw new Error(response?.message || 'Execution failed');
      }
    } catch (err) {
      console.error('Execution error:', err);
      showToast('Failed to execute tests: ' + err.message);
    } finally {
      setRunningTests(false);
    }
  };

  return (
    <div className="p-7 max-w-7xl mx-auto min-h-screen">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-[#6c63ff]/10 rounded-xl flex items-center justify-center">
            <FolderGit2 size={24} className="text-[#6c63ff]" />
          </div>
          <h1 className="syne text-[28px] font-extrabold text-[#e8e8f0]">Codebase Integration</h1>
        </div>
        <p className="text-[14px] text-[#66667a] max-w-2xl mt-2">
          Deeply analyze a GitHub repository. We will clone, comprehend data flows, write targeted tests based on actual codebase context, and automatically execute them.
        </p>
      </div>

      {!analysisResult ? (
        <div className="bg-[#0f0f1d] border border-[#2a2a3c] rounded-2xl p-8 max-w-3xl">
          <h2 className="text-lg font-bold text-[#e8e8f0] mb-4">Target Repository</h2>

          <div className="space-y-6">
            <div>
              <label className="text-sm font-semibold text-[#e8e8f0] block mb-2">GitHub URL</label>
              <div className="flex gap-4">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FolderGit2 size={18} className="text-[#66667a]" />
                  </div>
                  <input
                    type="text"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/username/repository"
                    className="w-full bg-[#141423] border border-[#2a2a3c] rounded-xl pl-11 pr-4 py-3.5 text-sm text-[#e8e8f0] placeholder-[#4a4a5c] focus:border-[#6c63ff] focus:outline-none transition-colors"
                  />
                </div>
                <button
                  onClick={handleAnalyze}
                  disabled={loading || !repoUrl}
                  className="bg-[#6c63ff] hover:bg-[#5b54ff] disabled:bg-[#3f3b8f] disabled:cursor-not-allowed text-white px-8 py-3.5 rounded-xl font-bold text-sm transition-all duration-200 shadow-lg shadow-[#6c63ff]/25 flex items-center gap-2 whitespace-nowrap"
                >
                  {loading ? (
                    <><RefreshCw size={18} className="animate-spin" /> Analyzing...</>
                  ) : (
                    <><Play size={18} fill="currentColor" /> Start Analysis</>
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-[#e8e8f0] block mb-2">Test Instructions (Optional)</label>
              <textarea
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="e.g. Focus on testing the authentication flow, specifically edge cases for incorrect passwords and locked accounts."
                className="w-full bg-[#141423] border border-[#2a2a3c] rounded-xl px-4 py-3.5 text-sm text-[#e8e8f0] placeholder-[#4a4a5c] focus:border-[#6c63ff] focus:outline-none transition-colors min-h-[100px] resize-y"
              />
            </div>

            {loading && (
              <div className="pt-4 border-t border-[#2a2a3c] mt-6">
                <div className="flex justify-between text-xs font-semibold mb-2">
                  <span className="text-[#6c63ff]">{statusText}</span>
                  <span className="text-[#e8e8f0]">{progress}%</span>
                </div>
                <div className="h-2 w-full bg-[#1a1a2e] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#6c63ff] to-[#a78bfa] rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>
            )}

            <div className="bg-[#1a1a2e]/50 rounded-xl p-5 border border-[#2a2a3c]/50">
              <h3 className="text-sm font-semibold text-[#e8e8f0] mb-3 flex items-center gap-2">
                <CheckCircle size={16} className="text-emerald-400" /> How it works
              </h3>
              <ul className="text-xs text-[#8a8a9a] space-y-2">
                <li className="flex gap-2"><span className="text-[#6c63ff]">•</span> Deep parsing of src/ folders mapping class dependencies.</li>
                <li className="flex gap-2"><span className="text-[#6c63ff]">•</span> Contextual test generation avoiding generic edge cases.</li>
                <li className="flex gap-2"><span className="text-[#6c63ff]">•</span> Automated test sandbox execution with aggregated metrics.</li>
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Analysis Header */}
          <div className="bg-[#0f0f1d] border border-[#2a2a3c] rounded-2xl p-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#e8e8f0] mb-1">Codebase Abstract: {analysisResult.repoName || 'Project'}</h2>
              <p className="text-sm text-[#8a8a9a]">{analysisResult.contextSummary}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="px-4 py-2 bg-[#1a1a2e] rounded-lg border border-[#2a2a3c]">
                <div className="text-2xl font-bold text-[#e8e8f0]">{analysisResult.testCases?.length || 0}</div>
                <div className="text-[10px] text-[#66667a] uppercase font-bold tracking-wider">Tests Generated</div>
              </div>
              {!testResults && (
                <button
                  onClick={handleRunTests}
                  disabled={runningTests}
                  className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-bold text-sm transition-all duration-200 shadow-lg shadow-emerald-500/25 flex items-center gap-2"
                >
                  {runningTests ? <RefreshCw size={18} className="animate-spin" /> : <Play size={18} fill="currentColor" />}
                  {runningTests ? 'Executing...' : 'Run Automated Tests'}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Generated Tests List */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="syne text-lg font-bold text-[#e8e8f0]">Tailored Test Cases</h3>
              {analysisResult.testCases?.map((tc, idx) => {
                const executionDetail = testResults?.details?.find(d => d.name === tc.title || d.name === tc.id);
                return (
                <div key={idx} className={`bg-[#0f0f1d] border ${executionDetail ? (executionDetail.status === 'passed' ? 'border-emerald-500/30' : 'border-red-500/30') : 'border-[#2a2a3c]'} rounded-xl p-5 transition-all duration-300`}>
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-semibold text-[#e8e8f0]">{tc.title || `Test Case ${idx + 1}`}</h4>
                      {executionDetail && (
                        <div className={`text-[10px] font-bold uppercase flex items-center gap-1 ${executionDetail.status === 'passed' ? 'text-emerald-400' : 'text-red-400'}`}>
                          {executionDetail.status === 'passed' ? <Check size={10} /> : <AlertCircle size={10} />}
                          Test {executionDetail.status}
                        </div>
                      )}
                    </div>
                    <span className="px-2 py-1 text-[10px] uppercase font-bold tracking-wider bg-[#1a1a2e] text-[#6c63ff] border border-[#2a2a3c] rounded">
                      {tc.category || 'Unit'}
                    </span>
                  </div>
                  <p className="text-sm text-[#8a8a9a] mb-4">{tc.description}</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="bg-[#141423] p-3 rounded-lg border border-[#2a2a3c]">
                      <div className="text-[#66667a] text-[10px] uppercase font-bold mb-1">Input</div>
                      <div className="text-xs font-mono text-emerald-400/80 truncate">
                        {executionDetail?.input || (typeof tc.input === 'object' ? JSON.stringify(tc.input) : String(tc.input || 'N/A'))}
                      </div>
                    </div>
                    <div className="bg-[#141423] p-3 rounded-lg border border-[#2a2a3c]">
                      <div className="text-[#66667a] text-[10px] uppercase font-bold mb-1">Expected Output</div>
                      <div className="text-xs font-mono text-blue-400/80 truncate">
                        {executionDetail?.expectedOutput || (typeof tc.expectedResult?.output === 'object' ? JSON.stringify(tc.expectedResult.output) : String(tc.expectedResult?.output || 'Success'))}
                      </div>
                    </div>
                    {executionDetail && (
                      <div className="col-span-1 md:col-span-2 bg-[#141423] p-3 rounded-lg border border-[#2a2a3c]">
                        <div className="text-[#66667a] text-[10px] uppercase font-bold mb-1">Actual Output</div>
                        <div className={`text-xs font-mono ${executionDetail.status === 'passed' ? 'text-emerald-400' : 'text-red-400'} whitespace-pre-wrap`}>
                          {executionDetail.actualOutput || (executionDetail.status === 'passed' ? 'Matched Expected Output' : 'Unexpected behavior detected')}
                        </div>
                        {executionDetail.errorMessage && (
                          <div className="mt-2 pt-2 border-t border-[#2a2a3c] text-[10px] text-red-400 font-mono">
                            Error: {executionDetail.errorMessage}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {tc.testCode && (
                    <div className="mt-3 relative">
                      <div className="absolute top-0 right-0 bg-[#2a2a3c] text-[#8a8a9a] text-[10px] px-2 py-1 rounded-bl-lg rounded-tr-lg font-mono">
                        Generated Code
                      </div>
                      <pre className="bg-[#141423] p-4 rounded-lg text-xs font-mono text-[#a78bfa] overflow-x-auto border border-[#2a2a3c]">
                        {tc.testCode}
                      </pre>
                    </div>
                  )}
                </div>
              )})}
            </div>

            {/* Execution / Analytics Panel */}
            <div className="space-y-4">
              <h3 className="syne text-lg font-bold text-[#e8e8f0]">Execution Analytics</h3>

              {!testResults && !runningTests && (
                <div className="bg-[#141423] border border-[#2a2a3c] border-dashed rounded-xl p-8 text-center flex flex-col items-center justify-center">
                  <BarChart size={40} className="text-[#3f3b8f] mb-4" />
                  <p className="text-sm text-[#8a8a9a] mb-4">Run the test suite to view execution metrics, code coverage, and performance bottlenecks inside the sandbox.</p>
                </div>
              )}

              {runningTests && (
                <div className="bg-[#0f0f1d] border border-[#2a2a3c] rounded-xl p-8 text-center flex flex-col items-center justify-center">
                  <RefreshCw size={40} className="text-[#6c63ff] animate-spin mb-4" />
                  <p className="text-sm font-semibold text-[#e8e8f0] mb-1">Executing Sanbox Runner...</p>
                  <p className="text-xs text-[#8a8a9a]">Spawning runner instance and executing {analysisResult.testCases?.length || 0} suites.</p>
                </div>
              )}

              {testResults && (
                <div className="bg-[#0f0f1d] border border-[#6c63ff]/30 rounded-xl overflow-hidden shadow-lg shadow-[#6c63ff]/5">
                  <div className="bg-[#6c63ff]/10 p-5 border-b border-[#6c63ff]/20">
                    <div className="flex justify-between items-center">
                      <h4 className="font-bold text-[#e8e8f0]">Analytics Report</h4>
                      <span className="text-xs font-bold px-2 py-1 bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-500/20 flex items-center gap-1">
                        <Check size={12} /> Passed
                      </span>
                    </div>
                  </div>

                  <div className="p-5 space-y-5">
                    {/* Metrics grid */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-[#141423] p-3 rounded-lg border border-[#2a2a3c]">
                        <div className="text-[#8a8a9a] text-[10px] uppercase font-bold mb-1">Total Pass Rate</div>
                        <div className="text-xl font-bold text-[#e8e8f0]">{testResults.passRate}%</div>
                      </div>
                      <div className="bg-[#141423] p-3 rounded-lg border border-[#2a2a3c]">
                        <div className="text-[#8a8a9a] text-[10px] uppercase font-bold mb-1">Lines Covered</div>
                        <div className="text-xl font-bold text-[#e8e8f0]">{testResults.coverage}%</div>
                      </div>
                      <div className="bg-[#141423] p-3 rounded-lg border border-[#2a2a3c]">
                        <div className="text-[#8a8a9a] text-[10px] uppercase font-bold mb-1">Passed</div>
                        <div className="text-xl font-bold text-emerald-400">{testResults.passedCount}</div>
                      </div>
                      <div className="bg-[#141423] p-3 rounded-lg border border-[#2a2a3c]">
                        <div className="text-[#8a8a9a] text-[10px] uppercase font-bold mb-1">Failed</div>
                        <div className="text-xl font-bold text-red-400">{testResults.failedCount}</div>
                      </div>
                    </div>

                    {/* Execution Details */}
                    <div>
                      <div className="text-xs font-semibold text-[#e8e8f0] mb-2 flex flex-col gap-2">
                        {testResults.details?.map((detail, i) => (
                          <div key={i} className="flex justify-between items-center text-[11px] p-2 bg-[#141423] rounded border border-[#2a2a3c]">
                            <span className="text-[#e8e8f0] truncate w-32">{detail.name}</span>
                            <span className="text-[#8a8a9a] flex items-center gap-1"><Clock size={10} /> {detail.time}ms</span>
                            {detail.status === 'passed' ?
                              <CheckCircle size={12} className="text-emerald-400 font-bold" /> :
                              <XCircle size={12} className="text-red-400 font-bold" />
                            }
                          </div>
                        ))}
                      </div>
                    </div>

                    <button className="w-full py-2 bg-[#1a1a2e] border border-[#6c63ff]/50 text-[#6c63ff] rounded-lg text-xs font-bold hover:bg-[#6c63ff]/10 transition-colors">
                      Download Full HTML Report
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
