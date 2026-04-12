import React, { useState, useEffect } from 'react';
import { StatsCard } from './StatsCard';
import RecentTests from './RecentTests';
import { FileText, CheckCircle, Bug, TrendingUp } from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';
import { aiClient } from '../../utils/aiClient';

export function Dashboard({ showToast }) {
  console.log('Dashboard component rendered');
  const { user } = useAppContext();
  const [statsData, setStatsData] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!user) return;
      try {
        const response = await aiClient.request(`/api/ai/analytics?userId=${user.id}`);
        if (response.success) {
          setStatsData(response.data);
        }
      } catch (err) {
        console.error('Failed to fetch analytics:', err);
      }
    };

    fetchAnalytics();
  }, [user]);

  const stats = [
    { 
      icon: FileText, 
      label: 'Test Cases Created', 
      value: statsData?.totalTestCases?.toString() || '0', 
      change: '+0%', 
      progress: 0, 
      color: '#a78bfa' 
    },
    { 
      icon: CheckCircle, 
      label: 'Code Analyzed', 
      value: statsData?.totalAnalyses?.toString() || '0', 
      change: statsData?.totalAnalyses > 0 ? '+100%' : 'None', 
      progress: statsData?.totalAnalyses > 0 ? 100 : 0, 
      color: '#00d4aa' 
    },
    { 
      icon: Bug, 
      label: 'Bugs Found', 
      value: statsData?.bugsFound?.toString() || '0', 
      change: statsData?.bugsFound > 0 ? `+${statsData.bugsFound}` : 'None', 
      progress: statsData?.bugsFound > 0 ? 100 : 0, 
      color: '#ff6b9d' 
    },
    { icon: TrendingUp, label: 'Active Sessions', value: '1', change: 'Steady', progress: 100, color: '#f59e0b' },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent mb-2">
            Welcome back, {user?.email?.split('@')[0] || 'User'} 👋
          </h1>
          <p className="text-slate-400 text-lg">Track your software testing progress and coverage metrics.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-slate-400">All systems operational</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <StatsCard key={index} {...stat} />
        ))}
      </div>

      {/* Recent Tests */}
      <RecentTests />
    </div>
  );
}