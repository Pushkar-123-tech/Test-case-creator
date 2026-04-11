
// components/Generator/TestCaseCard.jsx
import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export default function TestCaseCard({ testCase }) {
  const [expanded, setExpanded] = useState(false);

  const getSeverityColor = (severity) => {
    switch(severity?.toLowerCase()) {
      case 'critical': return 'badge-pink';
      case 'high': return 'badge-orange';
      default: return 'badge-purple';
    }
  };

  const getCategoryColor = (category) => {
    switch(category?.toLowerCase()) {
      case 'validation': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'security': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'error': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'edge': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'positive': return 'bg-green-500/20 text-green-400 border-green-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-4 transition-all duration-200 hover:border-[#6c63ff]/40">
      <div className="flex items-start justify-between cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold text-[#a78bfa]">TC-{testCase.id}</span>
            <span className={`badge ${getSeverityColor(String(testCase.severity))}`}>{String(testCase.severity || 'Medium')}</span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider ${getCategoryColor(String(testCase.category))}`}>
              {typeof testCase.category === 'object' ? JSON.stringify(testCase.category) : String(testCase.category || testCase.type || 'Functional')}
            </span>
          </div>
          <h3 className="text-sm font-semibold text-[#e8e8f0] mb-1">{typeof testCase.title === 'object' ? JSON.stringify(testCase.title) : String(testCase.title || 'Test Case')}</h3>
          <p className="text-xs text-[#88889a] leading-relaxed">{typeof testCase.description === 'object' ? JSON.stringify(testCase.description) : String(testCase.description || '')}</p>
        </div>
        <div className="flex items-center gap-2 ml-4">
          {testCase.priority && (
            <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
              String(testCase.priority).toLowerCase() === 'high' ? 'text-red-400' : 
              String(testCase.priority).toLowerCase() === 'medium' ? 'text-yellow-400' : 'text-green-400'
            }`}>
              {String(testCase.priority)}
            </span>
          )}
          {expanded ? <ChevronUp size={16} className="text-[#88889a]" /> : <ChevronDown size={16} className="text-[#88889a]" />}
        </div>
      </div>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-white/10 space-y-4">
          {/* Steps */}
          <div>
            <div className="text-[10px] font-bold text-[#a78bfa] uppercase tracking-widest mb-3">Execution Steps</div>
            <div className="space-y-3">
              {Array.isArray(testCase.steps) && testCase.steps.length > 0 ? (
                testCase.steps.map((step, idx) => (
                  <div key={idx} className="flex gap-3 text-xs bg-slate-900/30 p-2.5 rounded-lg border border-white/5">
                    <span className="text-[#a78bfa] font-bold">{step.step || (idx + 1)}.</span>
                    <div className="flex-1">
                      <div className="text-[#e8e8f0] mb-1">
                        {typeof step.action === 'object' ? JSON.stringify(step.action) : String(step.action || 'No action specified')}
                      </div>
                      <div className="text-[#66667a] text-[11px] font-medium italic">
                        Expected: {typeof step.expected === 'object' ? JSON.stringify(step.expected) : String(step.expected || 'No expectation specified')}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-xs text-[#88889a]">
                  {testCase.description || 'No steps available for this test case.'}
                </div>
              )}
            </div>
          </div>

          {/* Test Code */}
          {testCase.testCode && (
            <div className="mt-4">
              <div className="text-[10px] font-bold text-[#a78bfa] uppercase tracking-widest mb-3">Automated Test Code (Jest)</div>
              <div className="relative group">
                <pre className="bg-[#0a0a1a] border border-[#6c63ff]/20 rounded-xl p-4 text-[11px] text-slate-300 font-mono overflow-x-auto max-h-[300px] custom-scrollbar">
                  <code>{testCase.testCode}</code>
                </pre>
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      navigator.clipboard.writeText(testCase.testCode);
                    }}
                    className="bg-[#6c63ff] hover:bg-[#5a52d5] text-white px-2 py-1 rounded text-[10px] font-bold shadow-lg"
                  >
                    COPY
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}