
import React, { useState } from 'react';
import { 
  ShieldAlert, 
  TrendingUp, 
  Flame, 
  Users, 
  Loader2, 
  Search,
  CheckCircle2,
  AlertTriangle,
  Cpu,
  Share2
} from 'lucide-react';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  AreaChart,
  Area,
  Radar as RadarGraph
} from 'recharts';
import { performDeepDiveAnalysis } from '../services/advancedGeminiService';
import { runBurnoutInference, runGrowthInference, runTeamFitInference, runTruthInference } from '../services/mlService';
import { DeepDiveResult, SkillGraphData } from '../types';
import { Server } from '../services/server';
import { useTheme } from '../context/ThemeContext';

interface Props {
  apiKey: string;
}

export const CandidateDeepDive: React.FC<Props> = ({ apiKey }) => {
  const [resumeText, setResumeText] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentStage, setCurrentStage] = useState('');
  const [result, setResult] = useState<DeepDiveResult | null>(null);
  const [skillGraph, setSkillGraph] = useState<SkillGraphData | null>(null);
  const { styles } = useTheme();

  const handleAnalyze = async () => {
    if (!resumeText.trim() || !apiKey) return;
    setLoading(true);
    setResult(null);
    setSkillGraph(null);

    try {
      // Simulate sequential model inference with "ML Service"
      setCurrentStage('Initializing Model Pipeline...');
      await new Promise(r => setTimeout(r, 800));

      setCurrentStage('Loading stress_model.pkl...');
      await runBurnoutInference(resumeText);
      
      setCurrentStage('Loading truth_detector.pkl...');
      await runTruthInference(resumeText);

      setCurrentStage('Loading growth_ensemble.pkl...');
      await runGrowthInference(resumeText);

      setCurrentStage('Loading personality_model.pkl...');
      await runTeamFitInference(resumeText);
      
      setCurrentStage('Generating Skill Knowledge Graph...');
      const graphData = await Server.pipelines.generateSkillGraph(apiKey, resumeText);
      setSkillGraph(graphData);

      setCurrentStage('Aggregating Results via Gemini...');
      const data = await performDeepDiveAnalysis(apiKey, resumeText);
      setResult(data);
    } catch (e) {
      console.error(e);
      alert("Analysis failed. Check console.");
    } finally {
      setLoading(false);
      setCurrentStage('');
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold dark:text-white text-slate-800 flex items-center gap-2">
            <Search className={styles.primaryText} />
            Deep Dive Forensics
          </h2>
          <p className="dark:text-slate-400 text-slate-500">Powered by <span className={`font-mono ${styles.primaryText} bg-opacity-10 ${styles.primaryBg} px-1 rounded`}>ml_models/</span> directory.</p>
        </div>
        
        {!result && (
            <button 
            onClick={handleAnalyze}
            disabled={loading || !resumeText}
            className="bg-slate-900 dark:bg-slate-700 text-white px-6 py-2 rounded-lg font-medium hover:bg-slate-800 disabled:opacity-50 flex items-center gap-2"
            >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <Flame size={18} />}
            Run Deep Analysis
            </button>
        )}
      </div>

      {!result && (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Paste Candidate Resume / CV</label>
          <textarea
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            className={`w-full h-64 p-4 border rounded-lg focus:ring-2 outline-none resize-none font-mono text-sm ${styles.ringColor} dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200 bg-white border-slate-300`}
            placeholder="Paste raw resume text here for forensic analysis..."
          />
        </div>
      )}

      {loading && (
        <div className="py-20 text-center space-y-6">
            <div className="relative w-24 h-24 mx-auto">
                 <div className="absolute inset-0 border-4 border-slate-100 dark:border-slate-800 rounded-full"></div>
                 <div className={`absolute inset-0 border-4 ${styles.borderColor} rounded-full border-t-transparent animate-spin`}></div>
                 <Cpu className={`absolute inset-0 m-auto ${styles.primaryText}`} size={32} />
            </div>
            <div>
                <h3 className="text-lg font-medium text-slate-800 dark:text-white font-mono">{currentStage}</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Executing inference on backend/ml_models/...</p>
            </div>
        </div>
      )}

      {skillGraph && result && (
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 animate-fade-in w-full min-h-[400px]">
              <div className="flex items-center gap-2 mb-6 border-b border-slate-100 dark:border-slate-700 pb-4">
                  <Share2 className="text-blue-500" size={24} />
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-white text-lg">Skill Knowledge Graph</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">pipeline: skill_graph_generator.py</p>
                  </div>
              </div>
              
              {/* Simple SVG Rendering of Graph Nodes */}
              <div className="w-full h-[300px] border border-slate-100 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-900 relative overflow-hidden flex items-center justify-center">
                   {/* This is a visual simulation of a force-graph. In a real app we'd use D3 or React-Flow */}
                   <div className="relative w-full h-full p-10">
                       <svg width="100%" height="100%" viewBox="0 0 400 200">
                          {/* Links */}
                          {skillGraph.links.map((link, i) => {
                              // Find coords (mocked for visualization)
                              const sourceNode = skillGraph.nodes.find(n => n.id === link.source);
                              const targetNode = skillGraph.nodes.find(n => n.id === link.target);
                              if(!sourceNode || !targetNode) return null;
                              
                              // Simple pseudorandom position based on index
                              const sx = 50 + (parseInt(sourceNode.id) * 40) % 300;
                              const sy = 50 + (parseInt(sourceNode.id) * 30) % 100;
                              const tx = 50 + (parseInt(targetNode.id) * 40) % 300;
                              const ty = 50 + (parseInt(targetNode.id) * 30) % 100;

                              return (
                                <line 
                                    key={i} 
                                    x1={sx} y1={sy} x2={tx} y2={ty} 
                                    stroke="#475569"
                                    strokeOpacity="0.3"
                                    strokeWidth={link.value} 
                                />
                              );
                          })}
                          
                          {/* Nodes */}
                          {skillGraph.nodes.map((node, i) => {
                              // Mock positions
                              const cx = 50 + (parseInt(node.id) * 40) % 300;
                              const cy = 50 + (parseInt(node.id) * 30) % 100;
                              
                              const color = node.group === 'core' ? '#4f46e5' : node.group === 'soft' ? '#10b981' : '#f59e0b';
                              
                              return (
                                  <g key={i}>
                                      <circle cx={cx} cy={cy} r={node.value * 1.5} fill={color} opacity={0.8} />
                                      <text x={cx} y={cy + node.value * 2 + 5} fontSize="8" textAnchor="middle" fill="#94a3b8">{node.label}</text>
                                  </g>
                              );
                          })}
                       </svg>
                       <div className="absolute top-2 right-2 flex flex-col gap-1">
                           <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-indigo-600"></span><span className="text-[10px] text-slate-500 dark:text-slate-400">Core</span></div>
                           <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500"></span><span className="text-[10px] text-slate-500 dark:text-slate-400">Soft</span></div>
                           <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500"></span><span className="text-[10px] text-slate-500 dark:text-slate-400">Tool</span></div>
                       </div>
                   </div>
              </div>
          </div>
      )}

      {result && (
        <div className="animate-fade-in space-y-6">
          {/* Top Row: Truth & Burnout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Truth Detection */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden w-full min-h-[250px]">
                <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900">
                    <div className="flex items-center gap-2">
                        <ShieldAlert className={result.truth.trustScore > 80 ? 'text-green-600' : 'text-amber-500'} size={20} />
                        <div>
                            <h3 className="font-bold text-slate-800 dark:text-white">Truth & Consistency Audit</h3>
                            <p className="text-[10px] text-slate-400 font-mono">model: truth_detector.pkl</p>
                        </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                        result.truth.trustScore > 90 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 
                        result.truth.trustScore > 70 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                    }`}>
                        {result.truth.trustScore}% Verified
                    </span>
                </div>
                <div className="p-6">
                    {result.truth.flags.length === 0 ? (
                        <div className="flex flex-col items-center py-6 text-green-600 dark:text-green-400">
                            <CheckCircle2 size={40} className="mb-2" />
                            <p className="font-medium">No inconsistencies detected.</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {result.truth.flags.map((flag, idx) => (
                                <div key={idx} className="flex gap-3 p-3 bg-red-50 dark:bg-red-900/10 rounded-lg border border-red-100 dark:border-red-900/30">
                                    <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={18} />
                                    <div>
                                        <p className="text-sm font-bold text-red-800 dark:text-red-300">{flag.type} <span className="text-xs font-normal opacity-75">({flag.severity})</span></p>
                                        <p className="text-sm text-red-700 dark:text-red-400">{flag.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Burnout Prediction */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden w-full min-h-[250px]">
                <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900">
                    <div className="flex items-center gap-2">
                        <Flame className={result.burnout.riskLevel === 'High' ? 'text-red-500' : 'text-orange-400'} size={20} />
                        <div>
                            <h3 className="font-bold text-slate-800 dark:text-white">Burnout & Flight Risk</h3>
                            <p className="text-[10px] text-slate-400 font-mono">model: stress_model.pkl</p>
                        </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                        result.burnout.riskLevel === 'Low' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 
                        result.burnout.riskLevel === 'Medium' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'
                    }`}>
                        {result.burnout.riskLevel} Risk
                    </span>
                </div>
                <div className="p-6 flex flex-col justify-between h-[calc(100%-60px)]">
                    <div className="space-y-4">
                         <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-4 overflow-hidden">
                            <div 
                                className={`h-full rounded-full ${
                                    result.burnout.score < 40 ? 'bg-green-500' : 
                                    result.burnout.score < 70 ? 'bg-orange-500' : 'bg-red-500'
                                }`} 
                                style={{ width: `${result.burnout.score}%` }}
                            ></div>
                         </div>
                         <div>
                            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">Risk Factors Identified</p>
                            <div className="flex flex-wrap gap-2">
                                {result.burnout.riskFactors.map((f, i) => (
                                    <span key={i} className="px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs rounded border border-slate-200 dark:border-slate-600">
                                        {f}
                                    </span>
                                ))}
                            </div>
                         </div>
                    </div>
                    <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 text-xs rounded-lg border border-blue-100 dark:border-blue-900/30 italic">
                        "Recommendation: {result.burnout.mitigation}"
                    </div>
                </div>
            </div>

          </div>

          {/* Bottom Row: Growth & Fit */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Growth Vector Chart */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 w-full min-h-[300px]">
                <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <TrendingUp className={styles.primaryText} size={20} />
                        <div>
                             <h3 className="font-bold text-slate-800 dark:text-white">Career Growth Vector</h3>
                             <p className="text-[10px] text-slate-400 font-mono">model: career_trajectory_model.pkl</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-slate-500 dark:text-slate-400">Predicted Level (3Y)</p>
                        <p className={`text-sm font-bold ${styles.primaryText}`}>{result.growth.predictedLevel3Years}</p>
                    </div>
                </div>
                <div className="p-6">
                    <div className="h-64 w-full min-h-[256px]">
                         <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={result.growth.yearlyProjection}>
                                <defs>
                                    <linearGradient id="colorLevel" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.3} />
                                <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                                <YAxis hide domain={[0, 100]} />
                                <RechartsTooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                                <Area type="monotone" dataKey="levelScore" stroke="#6366f1" fillOpacity={1} fill="url(#colorLevel)" />
                            </AreaChart>
                         </ResponsiveContainer>
                    </div>
                    <p className="mt-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        <span className="font-semibold text-slate-800 dark:text-white">Analysis:</span> {result.growth.reasoning}
                    </p>
                </div>
            </div>

            {/* Team Fit Radar */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 w-full min-h-[300px]">
                <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
                    <Users className="text-purple-600" size={20} />
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-white">Psychometric Fit</h3>
                        <p className="text-[10px] text-slate-400 font-mono">model: personality_model.pkl</p>
                    </div>
                </div>
                <div className="p-4 flex flex-col items-center">
                    <div className="h-56 w-full min-h-[224px]">
                         <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={result.teamFit.traits}>
                                <PolarGrid stroke="#e2e8f0" strokeOpacity={0.3} />
                                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                                <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
                                <RadarGraph name="Candidate" dataKey="A" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.5} />
                                <RechartsTooltip />
                            </RadarChart>
                         </ResponsiveContainer>
                    </div>
                    <div className="mt-2 text-center">
                         <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Culture Match Score</p>
                         <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">{result.teamFit.cultureScore}/100</p>
                    </div>
                    <p className="text-xs text-center text-slate-500 dark:text-slate-400 mt-2 px-2">
                        {result.teamFit.summary}
                    </p>
                </div>
            </div>

          </div>

          <div className="flex justify-end">
             <button 
               onClick={() => { setResult(null); setSkillGraph(null); }}
               className="text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white underline"
             >
               Analyze Another Candidate
             </button>
          </div>
        </div>
      )}
    </div>
  );
};
