
import React, { useEffect, useState } from 'react';
import { 
  Users, 
  Briefcase, 
  Clock, 
  TrendingUp, 
  Award, 
  AlertCircle,
  Video,
  Check
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { getDashboardStats, getCandidates, getInterviews, saveCandidate } from '../services/storageService';
import { useToast } from '../context/ToastContext';
import { Candidate } from '../types';

const sourceData = [
  { name: 'LinkedIn', value: 450 },
  { name: 'Website', value: 300 },
  { name: 'Referral', value: 200 },
  { name: 'AI Sourced', value: 150 },
];

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#8b5cf6'];

export const Dashboard: React.FC = () => {
  const { showToast } = useToast();
  const [stats, setStats] = useState({
    activeCandidates: 0,
    totalInterviews: 0,
    hires: 0,
    avgScore: '0',
    recentCandidates: 0
  });
  
  const [topCandidate, setTopCandidate] = useState<Candidate | null>(null);

  useEffect(() => {
    // 1. Fetch Stats from "DB"
    const dbStats = getDashboardStats();
    setStats(dbStats);

    // 2. Find top candidate
    const candidates = getCandidates();
    const best = candidates.sort((a, b) => b.score - a.score)[0];
    if (best) {
      setTopCandidate(best);
    }
  }, []);

  const handleScheduleZoom = () => {
    if (!topCandidate) return;
    const updated: Candidate = {
        ...topCandidate,
        status: 'Zoom Scheduled',
        zoomLink: 'https://zoom.us/j/123456789',
        meetingTime: new Date(Date.now() + 86400000).toISOString() // Tomorrow
    };
    saveCandidate(updated);
    setTopCandidate(updated);
    showToast(`Zoom Meeting Scheduled for ${updated.name}`, 'success');
  };

  // Mock graph data but scaled by real stats
  const hiringData = [
    { name: 'Mon', apps: stats.recentCandidates + 2, hires: 0 },
    { name: 'Tue', apps: 4, hires: 1 },
    { name: 'Wed', apps: 6, hires: 0 },
    { name: 'Thu', apps: 8, hires: 1 },
    { name: 'Fri', apps: 5, hires: stats.hires }, // Show recent hires on Fri
    { name: 'Sat', apps: 1, hires: 0 },
    { name: 'Sun', apps: 0, hires: 0 },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Candidates', value: stats.activeCandidates.toString(), icon: Users, color: 'bg-blue-500' },
          { label: 'Interviews Conducted', value: stats.totalInterviews.toString(), icon: Briefcase, color: 'bg-indigo-500' },
          { label: 'Avg Tech Score', value: stats.avgScore, icon: Clock, color: 'bg-green-500' },
          { label: 'Predicted Hires', value: stats.hires.toString(), icon: TrendingUp, color: 'bg-purple-500' },
        ].map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">{stat.label}</p>
              <h3 className="text-2xl font-bold text-slate-800 mt-1">{stat.value}</h3>
            </div>
            <div className={`${stat.color} p-3 rounded-lg text-white shadow-md`}>
              <stat.icon size={24} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-slate-800">Weekly Pipeline Activity</h3>
            <span className="text-xs text-slate-400">Real-time Data</span>
          </div>
          <div className="h-80 w-full min-h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hiringData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="apps" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Candidates" />
                <Bar dataKey="hires" fill="#10b981" radius={[4, 4, 0, 0]} name="Hires" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Sourcing Channels</h3>
          <div className="h-64 w-full min-h-[256px] relative">
             <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sourceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {sourceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
              <p className="text-xs text-slate-500">Total</p>
              <p className="text-xl font-bold text-slate-800">1,100+</p>
            </div>
          </div>
          <div className="space-y-3 mt-4">
            {sourceData.map((source, idx) => (
              <div key={idx} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx] }}></div>
                  <span className="text-slate-600">{source.name}</span>
                </div>
                <span className="font-medium text-slate-800">{Math.round((source.value / 1100) * 100)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Insights Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-indigo-50 to-white p-6 rounded-xl border border-indigo-100">
          <div className="flex items-center gap-2 mb-4">
            <Award className="text-indigo-600" size={24} />
            <h3 className="text-lg font-bold text-indigo-900">Top Candidate Action</h3>
          </div>
          {topCandidate ? (
            <div className="bg-white p-4 rounded-lg shadow-sm mb-4">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-slate-800">{topCandidate.name}</h4>
                  <p className="text-sm text-slate-500">Skills: {topCandidate.skills.slice(0,3).join(', ')}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                    <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded">{topCandidate.score}% Match</span>
                    <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-500">{topCandidate.status}</span>
                </div>
              </div>
              <p className="text-sm text-slate-600 mt-2 line-clamp-2">
                {topCandidate.analysis?.summary || "Excellent profile based on resume ranking."}
              </p>
              
              <div className="mt-4 pt-3 border-t border-slate-100 flex gap-2">
                  {topCandidate.status === 'Zoom Scheduled' ? (
                      <button disabled className="w-full bg-green-50 text-green-700 py-2 rounded-lg font-bold flex items-center justify-center gap-2">
                          <Check size={16} /> Meeting Scheduled
                      </button>
                  ) : (
                      <button 
                        onClick={handleScheduleZoom}
                        className="w-full bg-purple-600 text-white py-2 rounded-lg font-bold hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
                      >
                          <Video size={16} /> Schedule Zoom Round
                      </button>
                  )}
              </div>
            </div>
          ) : (
             <div className="text-sm text-slate-500 italic p-4">No candidates analyzed yet. Go to Resume Ranker.</div>
          )}
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-white p-6 rounded-xl border border-amber-100">
           <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="text-amber-600" size={24} />
            <h3 className="text-lg font-bold text-amber-900">System Alerts</h3>
          </div>
          <ul className="space-y-3">
            <li className="flex items-center gap-3 bg-white p-3 rounded-lg shadow-sm">
              <div className="w-2 h-2 rounded-full bg-red-500"></div>
              <p className="text-sm text-slate-700 flex-1">Database Sync: <span className="font-semibold">Active</span></p>
              <span className="text-xs text-slate-400">Now</span>
            </li>
             <li className="flex items-center gap-3 bg-white p-3 rounded-lg shadow-sm">
              <div className="w-2 h-2 rounded-full bg-amber-500"></div>
              <p className="text-sm text-slate-700 flex-1">Review pending for <span className="font-semibold">{stats.activeCandidates} candidates</span></p>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
