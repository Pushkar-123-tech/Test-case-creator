// components/Dashboard/RecentTests.jsx
import React, { useState, useEffect } from 'react';
import { FileText, X, Download, ChevronDown, FileJson, FileText as FileTextIcon, Table } from 'lucide-react';
import { aiClient } from '../../utils/aiClient';
import { useAppContext } from '../contexts/AppContext';

export default function RecentTests() {
  const { user } = useAppContext();
  const [activeTab, setActiveTab] = useState('all');
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTest, setSelectedTest] = useState(null);
  const [showExportOptions, setShowExportOptions] = useState(false);
  const [activeDropdownId, setActiveTabDropdownId] = useState(null);

  // Close export options when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (showExportOptions && !e.target.closest('.export-container')) {
        setShowExportOptions(false);
      }
      if (activeDropdownId && !e.target.closest('.list-export-container')) {
        setActiveTabDropdownId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showExportOptions, activeDropdownId]);

  const downloadFile = (content, fileName, contentType) => {
    const a = document.createElement('a');
    const file = new Blob([content], { type: contentType });
    a.href = URL.createObjectURL(file);
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const getTestCases = (test) => {
    return test.test_cases || test.testCases || test.generated_tests || [];
  };

  const exportAsJSON = (testItem = null) => {
    const item = testItem || selectedTest;
    if (!item) return;
    downloadFile(JSON.stringify(item, null, 2), `test-cases-${item.id || 'recent'}.json`, 'application/json');
    setShowExportOptions(false);
    setActiveTabDropdownId(null);
  };

  const exportAsCSV = (testItem = null) => {
    const item = testItem || selectedTest;
    if (!item) return;
    const testCases = getTestCases(item);
    const headers = ['ID', 'Title', 'Category', 'Description'];
    const rows = Array.isArray(testCases) ? testCases.map((tc, idx) => [
      tc.id || idx + 1,
      tc.title || tc.description || '',
      tc.category || '',
      tc.description || ''
    ]) : [];
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');
    
    downloadFile(csvContent, `test-cases-${item.id || 'recent'}.csv`, 'text/csv');
    setShowExportOptions(false);
    setActiveTabDropdownId(null);
  };

  const exportAsTXT = (testItem = null) => {
    const item = testItem || selectedTest;
    if (!item) return;
    const testCases = getTestCases(item);
    let content = `TEST CASE REPORT\n`;
    content += `================\n\n`;
    content += `Type: ${item.test_type || item.testType || 'N/A'}\n`;
    content += `Severity: ${item.severity || 'Medium'}\n\n`;
    
    content += `TEST CASES\n`;
    content += `----------\n\n`;
    
    if (Array.isArray(testCases)) {
      testCases.forEach((tc, idx) => {
        content += `TC-${idx + 1}: ${tc.title || tc.description || 'Test Case'}\n`;
        content += `Category: ${tc.category || tc.type || 'N/A'}\n`;
        content += `Description: ${tc.description || ''}\n`;
        content += `--------------------------------------------------\n\n`;
      });
    }
    
    downloadFile(content, `test-cases-${item.id || 'recent'}.txt`, 'text/plain');
    setShowExportOptions(false);
    setActiveTabDropdownId(null);
  };

  useEffect(() => {
    const fetchTests = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const response = await aiClient.request(`/api/ai/test-cases?userId=${user.id}&limit=5`);
        if (response.success) {
          setTests(response.data || []);
        }
      } catch (err) {
        console.error('Failed to fetch recent tests:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTests();
  }, [user]);

  const getSeverityColor = (severity) => {
    switch(severity?.toLowerCase()) {
      case 'critical': return 'bg-[#ff6b9d]';
      case 'high': return 'bg-[#f59e0b]';
      case 'medium': return 'bg-[#6c63ff]';
      default: return 'bg-[#6c63ff]';
    }
  };

  return (
    <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-white m-0">Recent Test Cases</h2>
        <div className="flex gap-2">
          {['all', 'passed', 'failed'].map(tab => (
            <div
              key={tab}
              className={`cursor-pointer px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === tab ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        {loading ? (
          <div className="text-center py-8">
            <div className="loading-spinner inline-block"></div>
            <p className="text-sm text-gray-400 mt-2">Loading your tests...</p>
          </div>
        ) : tests.length > 0 ? (
          tests.map((test, index) => (
            <div key={test.id || index} className="question-item flex items-center gap-3.5">
              <div className="w-9.5 h-9.5 bg-[#6c63ff]/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <FileText size={18} color="#a78bfa" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold text-[#e8e8f0] truncate">
                  {(() => {
                    const type = test.test_type || test.testType || 'Unknown';
                    return type.charAt(0).toUpperCase() + type.slice(1);
                  })()} Test Cases
                </div>
                <div className="text-[11px] text-[#66667a] mt-0.5 truncate">
                  {(() => {
                    const testCases = test.test_cases || test.testCases || test.generated_tests;
                    if (Array.isArray(testCases)) {
                      return `${testCases.length} test cases generated`;
                    } else if (typeof testCases === 'string') {
                      return `${testCases.split('\n').filter(line => line.trim().length > 0).length} test cases`;
                    }
                    return String(test.code || '').substring(0, 50) + '...';
                  })()}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <div className="flex items-center gap-1.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${getSeverityColor(test.severity || 'medium')}`}></div>
                  <span className="text-[11px] text-[#66667a] capitalize">{test.severity || 'Medium'}</span>
                </div>
                
                {/* List Quick Export Dropdown */}
                <div className="relative list-export-container">
                  <button 
                    onClick={() => setActiveTabDropdownId(activeDropdownId === (test.id || index) ? null : (test.id || index))}
                    className={`p-1.5 rounded-lg transition-colors ${activeDropdownId === (test.id || index) ? 'bg-blue-600/20 text-blue-400' : 'text-gray-400 hover:text-blue-400'}`}
                    title="Export Options"
                  >
                    <Download size={14} />
                  </button>
                  
                  {activeDropdownId === (test.id || index) && (
                    <div className="absolute right-0 mt-2 w-36 bg-gray-800 border border-gray-700 rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                      <button 
                        onClick={() => exportAsJSON(test)}
                        className="flex items-center gap-2 w-full px-3 py-2 text-left text-[11px] text-gray-300 hover:bg-gray-700 transition-colors border-b border-gray-700"
                      >
                        <FileJson size={12} className="text-blue-400" />
                        JSON Format
                      </button>
                      <button 
                        onClick={() => exportAsCSV(test)}
                        className="flex items-center gap-2 w-full px-3 py-2 text-left text-[11px] text-gray-300 hover:bg-gray-700 transition-colors border-b border-gray-700"
                      >
                        <Table size={12} className="text-green-400" />
                        CSV Format
                      </button>
                      <button 
                        onClick={() => exportAsTXT(test)}
                        className="flex items-center gap-2 w-full px-3 py-2 text-left text-[11px] text-gray-300 hover:bg-gray-700 transition-colors"
                      >
                        <FileTextIcon size={12} className="text-purple-400" />
                        Text Report
                      </button>
                    </div>
                  )}
                </div>

                <button 
                  onClick={() => setSelectedTest(test)}
                  className="btn-ghost px-3 py-1.5 text-xs"
                >
                  View
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <p className="text-sm text-gray-500">No test cases generated yet.</p>
          </div>
        )}
      </div>

      {/* View Modal */}
      {selectedTest && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 max-w-3xl w-full max-h-[85vh] overflow-y-auto rounded-lg border border-gray-700 p-6">
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-700">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-bold text-white">Test Case Details</h2>
                
                {/* Export Options */}
                <div className="relative export-container">
                  <button 
                    onClick={() => setShowExportOptions(!showExportOptions)}
                    className="flex items-center gap-2 px-3 py-1.5 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 rounded-lg border border-blue-600/30 transition-all font-medium text-xs"
                  >
                    <Download size={14} />
                    Export
                    <ChevronDown size={12} className={`transition-transform duration-200 ${showExportOptions ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {showExportOptions && (
                    <div className="absolute left-0 mt-2 w-40 bg-gray-800 border border-gray-700 rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                      <button 
                        onClick={exportAsJSON}
                        className="flex items-center gap-2 w-full px-3 py-2.5 text-left text-xs text-gray-300 hover:bg-gray-700 transition-colors border-b border-gray-700"
                      >
                        <FileJson size={14} className="text-blue-400" />
                        JSON Format
                      </button>
                      <button 
                        onClick={exportAsCSV}
                        className="flex items-center gap-2 w-full px-3 py-2.5 text-left text-xs text-gray-300 hover:bg-gray-700 transition-colors border-b border-gray-700"
                      >
                        <Table size={14} className="text-green-400" />
                        CSV Format
                      </button>
                      <button 
                        onClick={exportAsTXT}
                        className="flex items-center gap-2 w-full px-3 py-2.5 text-left text-xs text-gray-300 hover:bg-gray-700 transition-colors"
                      >
                        <FileTextIcon size={14} className="text-purple-400" />
                        Text Report
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <button
                onClick={() => setSelectedTest(null)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="space-y-6">
              {/* Test Type & Severity */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 block">Test Type</label>
                  <p className="text-white capitalize">{selectedTest.test_type}</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 block">Severity</label>
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${getSeverityColor(selectedTest.severity || 'medium')}`}></div>
                    <p className="text-white capitalize">{selectedTest.severity || 'Medium'}</p>
                  </div>
                </div>
              </div>

              {/* Code Section */}
              {selectedTest.code && (
                <div>
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 block">Source Code</label>
                  <pre className="bg-gray-950 border border-gray-700 rounded-lg p-4 overflow-x-auto text-sm text-gray-300 font-mono">
                    {selectedTest.code}
                  </pre>
                </div>
              )}

              {/* Test Cases Section */}
              {(selectedTest.test_cases || selectedTest.testCases || selectedTest.generated_tests) && (
                <div>
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 block">Generated Test Cases</label>
                  <div className="bg-gray-950 border border-gray-700 rounded-lg p-4 max-h-96 overflow-y-auto">
                    {(() => {
                      const testCases = selectedTest.test_cases || selectedTest.testCases || selectedTest.generated_tests;
                      if (Array.isArray(testCases)) {
                        return testCases.map((testCase, index) => (
                          <div key={testCase.id || index} className="mb-6 last:mb-0 border-b border-gray-700 last:border-b-0 pb-4 last:pb-0">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="text-sm font-semibold text-white">
                                {testCase.id || `TC_${String(index + 1).padStart(3, '0')}`} - {testCase.title || testCase.description || 'Test Case'}
                              </h4>
                              <div className="flex gap-2">
                                {testCase.category && (
                                  <span className={`px-2 py-1 text-xs rounded-full ${
                                    testCase.category === 'positive' ? 'bg-green-900 text-green-300' :
                                    testCase.category === 'negative' ? 'bg-red-900 text-red-300' :
                                    testCase.category === 'edge' ? 'bg-yellow-900 text-yellow-300' :
                                    testCase.category === 'boundary' ? 'bg-blue-900 text-blue-300' :
                                    'bg-gray-700 text-gray-300'
                                  }`}>
                                    {testCase.category}
                                  </span>
                                )}
                                {testCase.priority && (
                                  <span className={`px-2 py-1 text-xs rounded-full ${
                                    testCase.priority === 'high' ? 'bg-red-900 text-red-300' :
                                    testCase.priority === 'medium' ? 'bg-yellow-900 text-yellow-300' :
                                    'bg-green-900 text-green-300'
                                  }`}>
                                    {testCase.priority}
                                  </span>
                                )}
                              </div>
                            </div>

                            {testCase.description && (
                              <p className="text-sm text-gray-300 mb-3">{testCase.description}</p>
                            )}

                            {testCase.preconditions && testCase.preconditions.length > 0 && (
                              <div className="mb-3">
                                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Preconditions</p>
                                <ul className="text-sm text-gray-300 list-disc list-inside">
                                  {testCase.preconditions.map((pre, i) => (
                                    <li key={i}>{pre}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {testCase.testSteps && testCase.testSteps.length > 0 && (
                              <div className="mb-3">
                                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Test Steps</p>
                                <ol className="text-sm text-gray-300 list-decimal list-inside">
                                  {testCase.testSteps.map((step, i) => (
                                    <li key={i}>{step}</li>
                                  ))}
                                </ol>
                              </div>
                            )}

                            {testCase.input && (
                              <div className="mb-3">
                                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Input</p>
                                <div className="text-sm text-gray-300 bg-gray-900 p-2 rounded border">
                                  {typeof testCase.input === 'object' ? (
                                    <div>
                                      {testCase.input.parameters && (
                                        <div className="mb-2">
                                          <span className="font-semibold text-gray-400">Parameters:</span>
                                          <div className="ml-2 mt-1 font-mono text-green-400">
                                            {typeof testCase.input.parameters === 'object' ? JSON.stringify(testCase.input.parameters) : testCase.input.parameters}
                                          </div>
                                        </div>
                                      )}
                                      {testCase.input.environment && (
                                        <div>
                                          <span className="font-semibold text-gray-400">Environment:</span>
                                          <div className="ml-2 mt-1 font-mono text-blue-400">
                                            {typeof testCase.input.environment === 'object' ? JSON.stringify(testCase.input.environment) : testCase.input.environment}
                                          </div>
                                        </div>
                                      )}
                                      {(!testCase.input.parameters && !testCase.input.environment) && (
                                        <pre className="text-gray-300 font-mono">{JSON.stringify(testCase.input, null, 2)}</pre>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="font-mono text-green-400">{String(testCase.input)}</span>
                                  )}
                                </div>
                              </div>
                            )}

                            {testCase.expectedResult && (
                              <div className="mb-3">
                                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Expected Result</p>
                                <div className="text-sm text-gray-300 bg-gray-900 p-2 rounded border">
                                  {typeof testCase.expectedResult === 'object' ? (
                                    <div>
                                      {testCase.expectedResult.output && testCase.expectedResult.output !== 'None' && (
                                        <div className="mb-2">
                                          <span className="font-semibold text-gray-400">Output:</span>
                                          <div className="ml-2 mt-1 font-mono text-yellow-400">
                                            {typeof testCase.expectedResult.output === 'object' ? JSON.stringify(testCase.expectedResult.output) : testCase.expectedResult.output}
                                          </div>
                                        </div>
                                      )}
                                      {testCase.expectedResult.assertions && testCase.expectedResult.assertions.length > 0 && (
                                        <div>
                                          <span className="font-semibold text-gray-400">Assertions:</span>
                                          <ul className="ml-2 mt-1 list-disc list-inside text-purple-400">
                                            {testCase.expectedResult.assertions.map((assertion, i) => (
                                              <li key={i} className="font-mono">{assertion}</li>
                                            ))}
                                          </ul>
                                        </div>
                                      )}
                                      {(!testCase.expectedResult.output || testCase.expectedResult.output === 'None') &&
                                       (!testCase.expectedResult.assertions || testCase.expectedResult.assertions.length === 0) && (
                                        <pre className="text-gray-300 font-mono">{JSON.stringify(testCase.expectedResult, null, 2)}</pre>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="font-mono text-yellow-400">{String(testCase.expectedResult)}</span>
                                  )}
                                </div>
                              </div>
                            )}

                            {/* Fallback for simple input/expectedOutput fields */}
                            {(!testCase.input && testCase.input !== undefined) && (
                              <div className="mb-3">
                                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Input</p>
                                <div className="text-sm text-gray-300 bg-gray-900 p-2 rounded border font-mono text-green-400">
                                  {testCase.input || 'N/A'}
                                </div>
                              </div>
                            )}

                            {(!testCase.expectedResult && testCase.expectedOutput) && (
                              <div className="mb-3">
                                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Expected Output</p>
                                <div className="text-sm text-gray-300 bg-gray-900 p-2 rounded border font-mono text-yellow-400">
                                  {testCase.expectedOutput}
                                </div>
                              </div>
                            )}

                            {testCase.testCode && (
                              <div className="mb-3">
                                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Test Code</p>
                                <pre className="bg-gray-900 border border-gray-600 rounded p-3 text-sm text-green-400 font-mono overflow-x-auto">
                                  {testCase.testCode}
                                </pre>
                              </div>
                            )}

                            {testCase.tags && testCase.tags.length > 0 && (
                              <div className="flex gap-1 flex-wrap">
                                {testCase.tags.map((tag, i) => (
                                  <span key={i} className="px-2 py-1 text-xs bg-gray-700 text-gray-300 rounded">
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        ));
                      } else {
                        return (
                          <pre className="text-sm text-gray-300 font-mono">
                            {typeof testCases === 'string' ? testCases : JSON.stringify(testCases, null, 2)}
                          </pre>
                        );
                      }
                    })()}
                  </div>
                </div>
              )}

              {/* If no test cases found, show debug info */}
              {!selectedTest.test_cases && !selectedTest.testCases && !selectedTest.generated_tests && (
                <div>
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 block">Test Cases</label>
                  <div className="bg-gray-950 border border-gray-700 rounded-lg p-4 text-sm text-gray-500">
                    No test cases available. Available data: {Object.keys(selectedTest).join(', ')}
                  </div>
                </div>
              )}

              {/* Requirements Section */}
              {selectedTest.requirement && (
                <div>
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 block">Requirements</label>
                  <p className="text-gray-300 leading-relaxed">{selectedTest.requirement}</p>
                </div>
              )}

              {/* Summary Section */}
              {selectedTest.summary && (
                <div>
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 block">Summary</label>
                  <div className="bg-gray-950 border border-gray-700 rounded-lg p-4 text-sm text-gray-300">
                    {typeof selectedTest.summary === 'object' ? (
                      <div className="space-y-2">
                        {selectedTest.summary.totalTests && <p><strong>Total Tests:</strong> {selectedTest.summary.totalTests}</p>}
                        {selectedTest.summary.coverage && <p><strong>Coverage:</strong> {selectedTest.summary.coverage}</p>}
                        {selectedTest.summary.framework && <p><strong>Framework:</strong> {selectedTest.summary.framework}</p>}
                        {selectedTest.summary.estimatedExecutionTime && <p><strong>Est. Execution Time:</strong> {selectedTest.summary.estimatedExecutionTime}</p>}
                      </div>
                    ) : (
                      <p>{selectedTest.summary}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Metadata */}
              <div className="border-t border-gray-700 pt-4">
                <p className="text-xs text-gray-500">
                  Created: {selectedTest.createdAt ? new Date(selectedTest.createdAt).toLocaleString() : 'Unknown'}
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="mt-6 pt-4 border-t border-gray-700 flex justify-end">
              <button
                onClick={() => setSelectedTest(null)}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}