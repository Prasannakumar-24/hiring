
import React, { useEffect, useState } from 'react';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { getSkillHeatmapData, getHiringVelocityData, getBiasLogs } from '../services/adminService';

export const AdminAnalytics: React.FC = () => {
  const [skillData, setSkillData] = useState<any[]>([]);
  const [velocityData, setVelocityData] = useState<any[]>([]);
  const [biasLogs, setBiasLogs] = useState<any[]>([]);

  useEffect(() => {
    // Load data from "Backend"
    setSkillData(getSkillHeatmapData());
    setVelocityData(getHiringVelocityData());
    setBiasLogs(getBiasLogs());
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-2xl font-bold text-slate-800">Predictive Hiring Engine & Analytics</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar Chart for Personality/Skills */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-2">Aggregate Skill Heatmap</h3>
          <p className="text-sm text-slate-500 mb-6">Comparing current candidate pool (A) vs Top Performers (B)</p>
          <div className="h-80 w-full min-h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={skillData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
                <Radar name="Current Pool" dataKey="A" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.4} />
                <Radar name="Top Performers" dataKey="B" stroke="#10b981" fill="#10b981" fillOpacity={0.4} />
                <Legend />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Predictive Line Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
           <h3 className="text-lg font-bold text-slate-800 mb-2">Hiring Velocity Prediction</h3>
           <p className="text-sm text-slate-500 mb-6">AI Forecast vs Actual Hires</p>
           <div className="h-80 w-full min-h-[320px]">
             <ResponsiveContainer width="100%" height="100%">
               <LineChart data={velocityData}>
                 <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                 <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dy={10} />
                 <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                 <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                 <Legend />
                 <Line type="monotone" dataKey="predicted" stroke="#8b5cf6" strokeWidth={3} dot={{r: 4}} name="AI Forecast" />
                 <Line type="monotone" dataKey="actual" stroke="#3b82f6" strokeWidth={3} dot={{r: 4}} name="Actual Hires" />
               </LineChart>
             </ResponsiveContainer>
           </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Bias Detection Log (backend/logs/audit.log)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50">
              <tr>
                <th className="px-6 py-3">Timestamp</th>
                <th className="px-6 py-3">Module</th>
                <th className="px-6 py-3">Flag Type</th>
                <th className="px-6 py-3">Risk Level</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {biasLogs.map((log, idx) => (
                <tr key={idx} className="border-b border-slate-100">
                    <td className="px-6 py-4">{log.timestamp}</td>
                    <td className="px-6 py-4">{log.module}</td>
                    <td className="px-6 py-4">{log.type}</td>
                    <td className={`px-6 py-4 font-medium ${
                        log.risk === 'High' ? 'text-red-500' : 
                        log.risk === 'Medium' ? 'text-amber-500' : 'text-green-500'
                    }`}>{log.risk}</td>
                    <td className="px-6 py-4">
                        <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded-full text-xs">
                            {log.status}
                        </span>
                    </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
