// components/History/HistoryGrid.jsx
import React, { useState, useEffect } from 'react';
import { Zap, Trash2, Eye, Download, FileJson, Table, FileText } from 'lucide-react';

export function HistoryGrid({ history, onDelete, onView, onExportJSON, onExportCSV, onExportTXT }) {
  const [activeDropdownId, setActiveDropdownId] = useState(null);

  // Close export options when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (activeDropdownId && !e.target.closest('.history-export-container')) {
        setActiveDropdownId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [activeDropdownId]);
  if (history.length === 0) {
    return (
      <div className="glass p-12 text-center">
        <Zap size={40} className="text-[#a78bfa] mx-auto mb-3" />
        <p className="text-[#e8e8f0] font-semibold">No history found</p>
        <p className="text-sm text-[#66667a]">Generate your first test cases to see them here</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {history.map((item) => (
        <div
          key={item.id}
          className="glass p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#6c63ff]/40"
        >
          <div className="flex items-start justify-between mb-3.5">
            <div className="w-10 h-10 bg-[#6c63ff]/25 rounded-xl flex items-center justify-center">
              <Zap size={20} color="#a78bfa" />
            </div>
            <span className="badge badge-purple">Generated</span>
          </div>
          <h3 className="syne text-sm font-bold text-[#e8e8f0] mb-1">
            {(item.requirement || item.code || '').substring(0, 40)}...
          </h3>
          <p className="text-xs text-[#66667a] mb-3">
            {item.module || 'General'} · {item.testType || 'Test'}
          </p>
          <div className="flex items-center gap-3 text-[11px] text-[#66667a] mb-4">
            <span><strong>{(() => {
              const testCases = item.testCases || item.test_cases || item.generated_tests;
              if (Array.isArray(testCases)) {
                return testCases.length;
              } else if (typeof testCases === 'string') {
                return testCases.split('\n').filter(line => line.trim().length > 0).length;
              }
              return 0;
            })()}</strong> test cases</span>
            <span>·</span>
            <span>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : new Date(item.date).toLocaleDateString()}</span>
            {(() => {
              const testCases = item.testCases || item.test_cases || item.generated_tests;
              if (Array.isArray(testCases) && testCases.length > 0) {
                const categories = [...new Set(testCases.map(tc => tc.category).filter(Boolean))];
                if (categories.length > 0) {
                  return (
                    <>
                      <span>·</span>
                      <span>{categories.slice(0, 2).join(', ')}{categories.length > 2 ? '...' : ''}</span>
                    </>
                  );
                }
              }
              return null;
            })()}
          </div>
          <div className="flex gap-2">
            <button
              className="btn-ghost flex-1 py-2 text-xs flex items-center justify-center gap-1.5"
              onClick={() => onView && onView(item)}
            >
              <Eye size={12} /> View
            </button>
            <div className="relative history-export-container flex-1">
              <button
                className={`btn-ghost w-full py-2 text-xs flex items-center justify-center gap-1.5 transition-colors ${activeDropdownId === item.id ? 'bg-[#6c63ff]/20 text-[#a78bfa]' : ''}`}
                onClick={() => setActiveDropdownId(activeDropdownId === item.id ? null : item.id)}
                title="Export Options"
              >
                <Download size={12} /> Export
              </button>
              
              {activeDropdownId === item.id && (
                <div className="absolute left-0 bottom-full mb-2 w-36 bg-[#0f172a] border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-200">
                  <button 
                    onClick={() => { onExportJSON(item); setActiveDropdownId(null); }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-left text-[11px] text-gray-300 hover:bg-white/5 transition-colors border-b border-white/5"
                  >
                    <FileJson size={12} className="text-blue-400" />
                    JSON Format
                  </button>
                  <button 
                    onClick={() => { onExportCSV(item); setActiveDropdownId(null); }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-left text-[11px] text-gray-300 hover:bg-white/5 transition-colors border-b border-white/5"
                  >
                    <Table size={12} className="text-green-400" />
                    CSV Format
                  </button>
                  <button 
                    onClick={() => { onExportTXT(item); setActiveDropdownId(null); }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-left text-[11px] text-gray-300 hover:bg-white/5 transition-colors"
                  >
                    <FileText size={12} className="text-purple-400" />
                    Text Report
                  </button>
                </div>
              )}
            </div>
            <button
              className="btn-ghost py-2 px-3 text-xs flex items-center justify-center gap-1.5 text-red-400 hover:text-red-300"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(item.id);
              }}
            >
              <Trash2 size={12} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}