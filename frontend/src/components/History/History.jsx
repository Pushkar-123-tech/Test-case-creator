// components/History/History.jsx
import React, { useState, useEffect } from 'react';
import { HistoryGrid } from './HistoryGrid';
import { useAppContext } from '../contexts/AppContext';
import { aiClient } from '../../utils/aiClient';
import { Download, ChevronDown, FileJson, FileText, Table } from 'lucide-react';

export function History({ showToast }) {
  const { user } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showExportOptions, setShowExportOptions] = useState(false);

  useEffect(() => {
    const fetchHistory = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const response = await aiClient.request(`/api/ai/test-cases?userId=${user.id}`);
        if (response.success && response.data) {
          setHistory(response.data);
        }
      } catch (err) {
        console.error('Failed to fetch history:', err);
        showToast('Failed to load history');
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [user]);

  // Close export options when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (showExportOptions && !e.target.closest('.export-container')) {
        setShowExportOptions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showExportOptions]);

  const downloadFile = (content, fileName, contentType) => {
    if (!content) {
      console.error('No content provided for download');
      return;
    }
    const a = document.createElement('a');
    const file = new Blob([content], { type: contentType });
    a.href = URL.createObjectURL(file);
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  };

  const getTestCases = (item) => {
     const cases = item.testCases || item.test_cases || item.generated_tests || [];
     if (typeof cases === 'string') {
       try {
         return JSON.parse(cases);
       } catch (e) {
         // If it's not JSON, split by lines if it looks like a list
         return cases.split('\n').filter(line => line.trim().length > 0);
       }
     }
     return cases;
   };

  const exportAsJSON = (item = null) => {
    const target = item || selectedItem;
    if (!target) return;
    downloadFile(JSON.stringify(target, null, 2), `test-cases-history-${target.id}.json`, 'application/json');
    showToast('Exported as JSON');
    setShowExportOptions(false);
  };

  const exportAsCSV = (item = null) => {
    const target = item || selectedItem;
    if (!target) return;
    const testCases = getTestCases(target);
    if (!Array.isArray(testCases)) {
      showToast('Cannot export non-array test cases as CSV');
      return;
    }

    const headers = ['ID', 'Title', 'Severity', 'Category', 'Steps'];
    const rows = testCases.map((tc, idx) => {
      if (typeof tc === 'string') return [idx + 1, tc, '', '', ''];
      return [
        tc.id || idx + 1,
        tc.title || tc.description || '',
        tc.severity || '',
        tc.category || tc.type || '',
        Array.isArray(tc.testSteps) ? tc.testSteps.join(' | ') : (Array.isArray(tc.steps) ? tc.steps.map(s => s.action).join(' | ') : '')
      ];
    });
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');
    
    downloadFile(csvContent, `test-cases-history-${target.id}.csv`, 'text/csv');
    showToast('Exported as CSV');
    setShowExportOptions(false);
  };

  const exportAsTXT = (item = null) => {
    const target = item || selectedItem;
    if (!target) return;
    const testCases = getTestCases(target);
    
    let content = `TEST CASE HISTORY REPORT\n`;
    content += `========================\n\n`;
    content += `ID: ${target.id}\n`;
    content += `Requirement: ${target.requirement || 'N/A'}\n`;
    content += `Module: ${target.module || 'N/A'}\n`;
    content += `Test Type: ${target.testType || 'N/A'}\n`;
    content += `Date: ${target.createdAt ? new Date(target.createdAt).toLocaleString() : 'N/A'}\n\n`;
    
    content += `TEST CASES\n`;
    content += `----------\n\n`;
    
    if (Array.isArray(testCases)) {
      testCases.forEach((tc, idx) => {
        if (typeof tc === 'string') {
          content += `TC-${idx + 1}: ${tc}\n`;
        } else {
          content += `TC-${tc.id || idx + 1}: ${tc.title || tc.description || 'Test Case'}\n`;
          content += `Severity: ${tc.severity || 'N/A'}\n`;
          content += `Category: ${tc.category || tc.type || 'N/A'}\n`;
          content += `Description: ${tc.description || ''}\n`;
          
          const steps = tc.testSteps || tc.steps;
          if (Array.isArray(steps)) {
            content += `Steps:\n`;
            steps.forEach((s, sIdx) => {
              if (typeof s === 'string') {
                content += `  ${sIdx + 1}. ${s}\n`;
              } else {
                content += `  ${s.step || sIdx + 1}. ${s.action || s}\n`;
                if (s.expected) content += `     Expected: ${s.expected}\n`;
              }
            });
          }
          if (tc.testCode) {
            content += `\nTest Code:\n${tc.testCode}\n`;
          }
        }
        content += `\n------------------------------------------------\n\n`;
      });
    } else {
      content += typeof testCases === 'string' ? testCases : JSON.stringify(testCases, null, 2);
    }
    
    downloadFile(content, `test-cases-history-${target.id}.txt`, 'text/plain');
    showToast('Exported as TXT');
    setShowExportOptions(false);
  };

  const handleQuickDownload = (item) => {
    const testCases = getTestCases(item);
    
    let content = `TEST CASE HISTORY REPORT\n`;
    content += `========================\n\n`;
    content += `ID: ${item.id}\n`;
    content += `Requirement: ${item.requirement || 'N/A'}\n`;
    content += `Module: ${item.module || 'N/A'}\n`;
    content += `Test Type: ${item.testType || 'N/A'}\n`;
    content += `Date: ${item.createdAt ? new Date(item.createdAt).toLocaleString() : 'N/A'}\n\n`;
    
    content += `TEST CASES\n`;
    content += `----------\n\n`;
    
    exportAsTXT(item);
  };

  const filteredHistory = history.filter(item =>
    (item.requirement || item.code || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.module || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.testType || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id) => {
    try {
      const response = await aiClient.request(`/api/ai/test-cases/${id}?userId=${user?.id || ''}`, {
        method: 'DELETE'
      });
      if (response && response.success) {
        setHistory(prev => prev.filter(item => item.id !== id));
        showToast('Test set deleted successfully');
        if (selectedItem?.id === id) {
          setSelectedItem(null);
        }
      } else {
        throw new Error(response.error || 'Failed to delete securely');
      }
    } catch(err) {
      console.error('Delete error:', err);
      showToast('Error deleting test case');
    }
  };

  const renderList = (data, title, isOrdered = false) => {
    if (!data) return null;
    
    if (Array.isArray(data) && data.length > 0) {
      const ListTag = isOrdered ? 'ol' : 'ul';
      const listClass = isOrdered ? 'list-decimal' : 'list-disc';
      return (
        <div className="mb-3">
          <p className="text-xs text-[#66667a] uppercase tracking-wide mb-1">{title}</p>
          <ListTag className={`text-sm text-[#e8e8f0] ${listClass} list-inside`}>
            {data.map((item, i) => (
              <li key={i}>{typeof item === 'string' ? item : JSON.stringify(item)}</li>
            ))}
          </ListTag>
        </div>
      );
    }
    
    if (typeof data === 'string' && data.trim().length > 0) {
      return (
        <div className="mb-3">
          <p className="text-xs text-[#66667a] uppercase tracking-wide mb-1">{title}</p>
          <div className="text-sm text-[#e8e8f0] whitespace-pre-wrap bg-[#1a1a2e]/30 p-3 rounded">{data}</div>
        </div>
      );
    }
    
    return null;
  };

  const renderTestCases = (testCases) => {
    if (!Array.isArray(testCases)) {
      return (
        <pre className="text-sm text-[#e8e8f0] font-mono whitespace-pre-wrap bg-[#1a1a2e]/30 p-4 rounded">
          {typeof testCases === 'string' ? testCases : JSON.stringify(testCases, null, 2)}
        </pre>
      );
    }

    return testCases.map((testCase, index) => {
      // Guard for when the backend generated test cases as plain strings in an array
      if (typeof testCase === 'string') {
        return (
          <div key={index} className="mb-6 last:mb-0 border-b border-[#6c63ff]/20 last:border-b-0 pb-4 last:pb-0">
             <h4 className="text-sm font-semibold text-[#e8e8f0] mb-2">TC_{String(index + 1).padStart(3, '0')}</h4>
             <div className="text-sm text-[#e8e8f0] whitespace-pre-wrap bg-[#1a1a2e]/30 p-3 rounded">{testCase}</div>
          </div>
        )
      }

      return (
      <div key={testCase.id || index} className="mb-6 last:mb-0 border-b border-[#6c63ff]/20 last:border-b-0 pb-4 last:pb-0">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm font-semibold text-[#e8e8f0]">
            {testCase.id || `TC_${String(index + 1).padStart(3, '0')}`} - {testCase.title || testCase.description || 'Test Case'}
          </h4>
          <div className="flex gap-2">
            {testCase.category && (
              <span className={`px-2 py-1 text-xs rounded-full ${
                testCase.category === 'positive' ? 'bg-green-900/50 text-green-300' :
                testCase.category === 'negative' ? 'bg-red-900/50 text-red-300' :
                testCase.category === 'edge' ? 'bg-yellow-900/50 text-yellow-300' :
                testCase.category === 'boundary' ? 'bg-blue-900/50 text-blue-300' :
                'bg-[#6c63ff]/25 text-[#a78bfa]'
              }`}>
                {testCase.category}
              </span>
            )}
            {testCase.priority && (
              <span className={`px-2 py-1 text-xs rounded-full ${
                testCase.priority === 'high' ? 'bg-red-900/50 text-red-300' :
                testCase.priority === 'medium' ? 'bg-yellow-900/50 text-yellow-300' :
                'bg-green-900/50 text-green-300'
              }`}>
                {testCase.priority}
              </span>
            )}
          </div>
        </div>

        {testCase.description && (
          <p className="text-sm text-[#e8e8f0] mb-3">{testCase.description}</p>
        )}

        {renderList(testCase.preconditions, 'Preconditions')}
        {renderList(testCase.testSteps, 'Test Steps', true)}

        {testCase.input && (
          <div className="mb-3">
            <p className="text-xs text-[#66667a] uppercase tracking-wide mb-1">Input</p>
            <div className="text-sm text-[#e8e8f0] bg-[#0a0a1a] p-2 rounded border border-[#6c63ff]/30">
              {typeof testCase.input === 'object' ? (
                <div>
                  {testCase.input.parameters && (
                    <div className="mb-2">
                      <span className="font-semibold text-[#66667a]">Parameters:</span>
                      <div className="ml-2 mt-1 font-mono text-green-400">
                        {typeof testCase.input.parameters === 'object' ? JSON.stringify(testCase.input.parameters) : testCase.input.parameters}
                      </div>
                    </div>
                  )}
                  {testCase.input.environment && (
                    <div>
                      <span className="font-semibold text-[#66667a]">Environment:</span>
                      <div className="ml-2 mt-1 font-mono text-blue-400">
                        {typeof testCase.input.environment === 'object' ? JSON.stringify(testCase.input.environment) : testCase.input.environment}
                      </div>
                    </div>
                  )}
                  {(!testCase.input.parameters && !testCase.input.environment) && (
                    <pre className="text-[#e8e8f0] font-mono">{JSON.stringify(testCase.input, null, 2)}</pre>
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
            <p className="text-xs text-[#66667a] uppercase tracking-wide mb-1">Expected Result</p>
            <div className="text-sm text-[#e8e8f0] bg-[#0a0a1a] p-2 rounded border border-[#6c63ff]/30">
              {typeof testCase.expectedResult === 'object' ? (
                <div>
                  {testCase.expectedResult.output && testCase.expectedResult.output !== 'None' && (
                    <div className="mb-2">
                      <span className="font-semibold text-[#66667a]">Output:</span>
                      <div className="ml-2 mt-1 font-mono text-yellow-400">
                        {typeof testCase.expectedResult.output === 'object' ? JSON.stringify(testCase.expectedResult.output) : testCase.expectedResult.output}
                      </div>
                    </div>
                  )}
                  {renderList(testCase.expectedResult.assertions, 'Assertions')}
                  
                  {(!testCase.expectedResult.output || testCase.expectedResult.output === 'None') &&
                   (!testCase.expectedResult.assertions || testCase.expectedResult.assertions.length === 0) && (
                    <pre className="text-[#e8e8f0] font-mono">{JSON.stringify(testCase.expectedResult, null, 2)}</pre>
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
            <p className="text-xs text-[#66667a] uppercase tracking-wide mb-1">Input</p>
            <div className="text-sm text-[#e8e8f0] bg-[#0a0a1a] p-2 rounded border border-[#6c63ff]/30 font-mono text-green-400">
              {testCase.input || 'N/A'}
            </div>
          </div>
        )}

        {(!testCase.expectedResult && testCase.expectedOutput) && (
          <div className="mb-3">
            <p className="text-xs text-[#66667a] uppercase tracking-wide mb-1">Expected Output</p>
            <div className="text-sm text-[#e8e8f0] bg-[#0a0a1a] p-2 rounded border border-[#6c63ff]/30 font-mono text-yellow-400">
              {testCase.expectedOutput}
            </div>
          </div>
        )}

        {testCase.testCode && (
          <div className="mb-3">
            <p className="text-xs text-[#66667a] uppercase tracking-wide mb-1">Test Code</p>
            <pre className="bg-[#0a0a1a] border border-[#6c63ff]/30 rounded p-3 text-sm text-[#a78bfa] font-mono overflow-x-auto">
              {testCase.testCode}
            </pre>
          </div>
        )}

        {Array.isArray(testCase.tags) && testCase.tags.length > 0 ? (
          <div className="flex gap-1 flex-wrap">
            {testCase.tags.map((tag, i) => (
              <span key={i} className="px-2 py-1 text-xs bg-[#6c63ff]/25 text-[#a78bfa] rounded">
                #{tag}
              </span>
            ))}
          </div>
        ) : typeof testCase.tags === 'string' && testCase.tags.trim().length > 0 ? (
          <div className="flex gap-1 flex-wrap">
            <span className="px-2 py-1 text-xs bg-[#6c63ff]/25 text-[#a78bfa] rounded">
              #{testCase.tags}
            </span>
          </div>
        ) : null}
      </div>
    )});
  };

  return (
    <div className="p-7">
      <div className="flex items-center justify-between mb-7">
        <div>
          <h1 className="syne text-[22px] font-extrabold text-[#e8e8f0] mb-1">Generation History</h1>
          <p className="text-[13px] text-[#66667a]">All your previously generated test case sets.</p>
        </div>
        <div className="flex gap-2.5">
          <input
            type="text"
            className="ai-input w-[220px]"
            placeholder="Search generations…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="glass p-12 text-center">
          <p className="text-[#e8e8f0]">Loading history...</p>
        </div>
      ) : (
        <HistoryGrid 
          history={filteredHistory} 
          onDelete={handleDelete}
          onView={setSelectedItem}
          onExportJSON={exportAsJSON}
          onExportCSV={exportAsCSV}
          onExportTXT={exportAsTXT}
        />
      )}

      {/* View Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass max-w-3xl w-full max-h-[85vh] overflow-y-auto rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <h2 className="syne text-xl font-bold text-[#e8e8f0]">Test Case Details</h2>
                
                {/* Export Dropdown in Modal */}
                <div className="relative export-container">
                  <button 
                    onClick={() => setShowExportOptions(!showExportOptions)}
                    className="flex items-center gap-2 px-3 py-1.5 bg-[#6c63ff]/10 hover:bg-[#6c63ff]/20 text-[#a78bfa] rounded-lg border border-[#6c63ff]/30 transition-all font-medium text-xs"
                  >
                    <Download size={14} />
                    Export
                    <ChevronDown size={12} className={`transition-transform duration-200 ${showExportOptions ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {showExportOptions && (
                    <div className="absolute left-0 mt-2 w-40 bg-[#0f172a] border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                      <button 
                        onClick={exportAsJSON}
                        className="flex items-center gap-2 w-full px-3 py-2.5 text-left text-xs text-slate-300 hover:bg-white/5 transition-colors border-b border-white/5"
                      >
                        <FileJson size={14} className="text-blue-400" />
                        JSON Format
                      </button>
                      <button 
                        onClick={exportAsCSV}
                        className="flex items-center gap-2 w-full px-3 py-2.5 text-left text-xs text-slate-300 hover:bg-white/5 transition-colors border-b border-white/5"
                      >
                        <Table size={14} className="text-green-400" />
                        CSV Format
                      </button>
                      <button 
                        onClick={exportAsTXT}
                        className="flex items-center gap-2 w-full px-3 py-2.5 text-left text-xs text-slate-300 hover:bg-white/5 transition-colors"
                      >
                        <FileText size={14} className="text-purple-400" />
                        Text Report
                      </button>
                    </div>
                  )}
                </div>
              </div>
              
              <button
                onClick={() => setSelectedItem(null)}
                className="text-[#66667a] hover:text-[#e8e8f0] text-3xl font-bold rounded-full p-1 hover:bg-[#6c63ff]/20 transition-colors"
              >
                &times;
              </button>
            </div>

            <div className="space-y-4">
              {selectedItem.requirement && (
                <div>
                  <p className="text-xs text-[#66667a] uppercase tracking-wide mb-1">Requirement</p>
                  <p className="text-[#e8e8f0] bg-[#1a1a2e]/30 p-3 rounded break-words">{selectedItem.requirement}</p>
                </div>
              )}
              {/* Summary Section */}
              {selectedItem.summary && (
                <div>
                  <p className="text-xs text-[#66667a] uppercase tracking-wide mb-1">Summary</p>
                  <div className="bg-[#1a1a2e]/50 border border-[#6c63ff]/20 rounded-lg p-4 text-sm text-[#e8e8f0]">
                    {typeof selectedItem.summary === 'object' ? (
                      <div className="space-y-2">
                        {selectedItem.summary.totalTests && <p><strong>Total Tests:</strong> {selectedItem.summary.totalTests}</p>}
                        {selectedItem.summary.coverage && <p><strong>Coverage:</strong> {selectedItem.summary.coverage}</p>}
                        {selectedItem.summary.framework && <p><strong>Framework:</strong> {selectedItem.summary.framework}</p>}
                        {selectedItem.summary.estimatedExecutionTime && <p><strong>Est. Execution Time:</strong> {selectedItem.summary.estimatedExecutionTime}</p>}
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{selectedItem.summary}</p>
                    )}
                  </div>
                </div>
              )}
              {selectedItem.code && (
                <div>
                  <p className="text-xs text-[#66667a] uppercase tracking-wide mb-1">Code</p>
                  <pre className="bg-[#1a1a2e]/50 border border-[#6c63ff]/20 rounded-lg p-4 overflow-x-auto text-[#a78bfa] text-sm">
                    {selectedItem.code}
                  </pre>
                </div>
              )}

              {(selectedItem.testCases || selectedItem.test_cases || selectedItem.generated_tests) && (
                <div>
                  <p className="text-xs text-[#66667a] uppercase tracking-wide mb-1">Generated Test Cases</p>
                  <div className="bg-[#1a1a2e]/50 border border-[#6c63ff]/20 rounded-lg p-5 max-h-[500px] overflow-y-auto custom-scrollbar">
                    {renderTestCases(selectedItem.testCases || selectedItem.test_cases || selectedItem.generated_tests)}
                  </div>
                </div>
              )}

              {!selectedItem.testCases && !selectedItem.test_cases && !selectedItem.generated_tests && (
                <div>
                  <p className="text-xs text-[#66667a] uppercase tracking-wide mb-1">Raw Generation Data</p>
                  <div className="bg-[#1a1a2e]/50 border border-[#6c63ff]/20 rounded-lg p-4 text-[#a78bfa] text-sm">
                    <pre className="whitespace-pre-wrap">{JSON.stringify(selectedItem, null, 2)}</pre>
                  </div>
                </div>
              )}

              {selectedItem.module && (
                <div className="flex gap-4 pt-4">
                  <div>
                    <p className="text-xs text-[#66667a] uppercase tracking-wide mb-1">Module</p>
                    <p className="text-[#e8e8f0] px-2 py-1 bg-[#1a1a2e] rounded">{selectedItem.module}</p>
                  </div>
                  {selectedItem.testType && (
                    <div>
                      <p className="text-xs text-[#66667a] uppercase tracking-wide mb-1">Test Type</p>
                      <p className="text-[#e8e8f0] px-2 py-1 bg-[#1a1a2e] rounded">{selectedItem.testType}</p>
                    </div>
                  )}
                </div>
              )}

              {selectedItem.createdAt && (
                <p className="text-xs text-[#66667a] pt-4">
                  Created: {new Date(selectedItem.createdAt).toLocaleString()}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
