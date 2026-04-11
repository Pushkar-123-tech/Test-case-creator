// components/History/History.jsx
import React, { useState, useEffect } from 'react';
import { HistoryGrid } from './HistoryGrid';
import { useAppContext } from '../contexts/AppContext';
import { aiClient } from '../../utils/aiClient';

export function History({ showToast }) {
  const { user } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);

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
        />
      )}

      {/* View Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass max-w-3xl w-full max-h-[85vh] overflow-y-auto rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="syne text-xl font-bold text-[#e8e8f0]">Test Case Details</h2>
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
