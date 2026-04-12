// components/Analytics/AnalyticsDashboard.jsx
import React, { useState, useEffect } from 'react';
import { TrendChart } from './TrendChart';
import { Zap, Save, Layers, TrendingUp, Loader2, Bug, ShieldCheck, ZapIcon, CheckCircle2, Search } from 'lucide-react';
import { aiClient } from '../../utils/aiClient';
import { useAppContext } from '../contexts/AppContext';

export function AnalyticsDashboard() {
  const { user } = useAppContext();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        setLoading(true);
        const response = await aiClient.getAnalytics(user?.id);
        if (response.success) {
          setData(response.data);
        } else {
          setError(response.error || 'Failed to fetch analytics');
        }
      } catch (err) {
        setError(err.message || 'An error occurred');
      } finally {
        setLoading(false);
      }
    }

    fetchAnalytics();
  }, [user]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-200px)]">
        <Loader2 className="w-8 h-8 text-[#6c63ff] animate-spin mb-4" />
        <p className="text-[#66667a] syne font-medium">Loading Analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-7">
        <div className="glass p-6 border-red-500/20">
          <h2 className="text-red-400 font-bold mb-2">Error</h2>
          <p className="text-[#66667a]">{error}</p>
        </div>
      </div>
    );
  }

  const stats = [
    { 
      icon: Zap, 
      label: 'Cases Generated', 
      value: data?.totalGeneratedTests?.toString() || '0', 
      change: '+100%', 
      color: '#a78bfa' 
    },
    { 
      icon: Bug, 
      label: 'Bugs Found', 
      value: data?.bugsFound?.toString() || '0', 
      change: data?.bugsFound > 0 ? `+${data.bugsFound}` : 'None', 
      color: '#ff6b9d' 
    },
    { 
      icon: ShieldCheck, 
      label: 'Security Issues', 
      value: data?.analysisBreakdown?.security?.toString() || '0', 
      change: data?.analysisBreakdown?.security > 0 ? `+${data.analysisBreakdown.security}` : 'Safe', 
      color: '#00d4aa' 
    },
    { 
      icon: TrendingUp, 
      label: 'Total Analyses', 
      value: data?.totalAnalyses?.toString() || '0', 
      change: '+100%', 
      color: '#f59e0b' 
    },
  ];

  return (
    <div className="p-7">
      <h1 className="syne text-[22px] font-extrabold text-[#e8e8f0] mb-1.5">Analytics</h1>
      <p className="text-[13px] text-[#66667a] mb-6">Track your test generation activity and insights.</p>

      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${stat.color}20` }}>
                <stat.icon size={18} color={stat.color} />
              </div>
              <span className={`badge ${stat.change === 'Safe' || stat.change === 'None' ? 'badge-green' : 'badge-purple'}`}>{stat.change}</span>
            </div>
            <div className="syne text-[28px] font-extrabold text-[#e8e8f0] leading-tight truncate" title={stat.value}>{stat.value}</div>
            <div className="text-xs text-[#66667a] mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        <div className="glass p-6">
          <h2 className="syne text-[15px] font-bold text-[#e8e8f0] mb-5">Generation Trend (Last 7 Days)</h2>
          <TrendChart data={data?.trend} />
        </div>
        
        <div className="glass p-6">
          <h2 className="syne text-[15px] font-bold text-[#e8e8f0] mb-4">By Module</h2>
          <div className="flex flex-col gap-3 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
            {data?.moduleBreakdown && data.moduleBreakdown.length > 0 ? (
              data.moduleBreakdown.map(module => (
                <div key={module.name}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-[#c4c4d4]">{module.name}</span>
                    <span className="text-[#a78bfa] font-bold">{module.percentage}%</span>
                  </div>
                  <div className="prog-bar">
                    <div className="prog-fill" style={{ width: `${module.percentage}%` }}></div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-[#66667a] text-sm text-center py-10 italic">No module data available</div>
            )}
          </div>
        </div>
      </div>

      {/* Analysis History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 glass p-6 overflow-hidden">
          <h2 className="syne text-[15px] font-bold text-[#e8e8f0] mb-5 flex items-center gap-2">
            <Search size={16} className="text-[#6c63ff]" />
            Recent Analyses
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/5 text-[#66667a]">
                  <th className="pb-3 pr-4 font-bold">Code / Repo</th>
                  <th className="pb-3 px-4 font-bold text-center">Score</th>
                  <th className="pb-3 pl-4 font-bold">Issues</th>
                </tr>
              </thead>
              <tbody className="text-[#c4c4d4]">
                {data?.recentAnalyses && data.recentAnalyses.length > 0 ? (
                  data.recentAnalyses.map((analysis, i) => {
                    const res = analysis.analysis_result || {};
                    const issueCount = (res.issues?.length || 0) + (res.security?.length || 0) + (res.performance?.length || 0);
                    return (
                      <tr key={i} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                        <td className="py-4 pr-4 max-w-[200px] truncate" title={analysis.code}>
                          <div className="flex flex-col">
                            <span className="font-medium">{analysis.code}</span>
                            <span className="text-[10px] text-[#66667a]">{new Date(analysis.created_at).toLocaleDateString()}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span className={`px-2 py-1 rounded text-xs font-bold ${analysis.score >= 8 ? 'bg-green-500/20 text-green-400' : analysis.score >= 5 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>
                            {analysis.score}/10
                          </span>
                        </td>
                        <td className="py-4 pl-4">
                          <div className="flex items-center gap-1.5">
                            <span className="text-red-400 font-bold">{issueCount}</span>
                            <span className="text-[11px] text-[#66667a]">identified</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="3" className="py-10 text-center text-[#66667a] italic">No analyses found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass p-6">
          <h2 className="syne text-[15px] font-bold text-[#e8e8f0] mb-5">Quality Metrics</h2>
          <div className="space-y-6">
            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#66667a] flex items-center gap-2"><ShieldCheck size={14} className="text-[#00d4aa]" /> Security</span>
                <span className="text-[#00d4aa] font-bold">{data?.analysisBreakdown?.security || 0}</span>
              </div>
              <div className="prog-bar h-1.5">
                <div className="prog-fill bg-[#00d4aa]" style={{ width: `${Math.min(100, (data?.analysisBreakdown?.security || 0) * 10)}%` }}></div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#66667a] flex items-center gap-2"><ZapIcon size={14} className="text-[#a78bfa]" /> Performance</span>
                <span className="text-[#a78bfa] font-bold">{data?.analysisBreakdown?.performance || 0}</span>
              </div>
              <div className="prog-bar h-1.5">
                <div className="prog-fill bg-[#a78bfa]" style={{ width: `${Math.min(100, (data?.analysisBreakdown?.performance || 0) * 10)}%` }}></div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#66667a] flex items-center gap-2"><CheckCircle2 size={14} className="text-[#f59e0b]" /> Best Practices</span>
                <span className="text-[#f59e0b] font-bold">{data?.analysisBreakdown?.bestPractices || 0}</span>
              </div>
              <div className="prog-bar h-1.5">
                <div className="prog-fill bg-[#f59e0b]" style={{ width: `${Math.min(100, (data?.analysisBreakdown?.bestPractices || 0) * 10)}%` }}></div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/5">
            <div className="text-center">
              <div className="text-[24px] font-extrabold text-[#e8e8f0] leading-tight mb-1">
                {data?.totalAnalyses > 0 ? (data.recentAnalyses.reduce((acc, cur) => acc + (cur.score || 0), 0) / data.recentAnalyses.length).toFixed(1) : '0.0'}
              </div>
              <div className="text-[10px] text-[#66667a] uppercase tracking-widest font-bold">Average Quality Score</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}