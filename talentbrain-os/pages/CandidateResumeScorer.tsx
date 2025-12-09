
import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, AlertTriangle, Loader2, Sparkles, AlertOctagon, TrendingUp, Search } from 'lucide-react';
import { critiqueResume } from '../services/geminiService';
import { ResumeCritique } from '../types';
import { extractTextFromFile } from '../utils/fileHelpers';
import { estimateTokenCount, formatTokenCount } from '../utils/tokenUtils';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { GLOBAL_JOB_ROLES } from '../utils/constants';

interface Props {
  apiKey: string;
}

export const CandidateResumeScorer: React.FC<Props> = ({ apiKey }) => {
  const { showToast } = useToast();
  const { styles, mode } = useTheme();

  const [resumeText, setResumeText] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ResumeCritique | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      try {
        const text = await extractTextFromFile(file);
        setResumeText(text);
        showToast("Resume parsed successfully", 'success');
      } catch (err: any) {
        showToast("Failed to read file", 'error');
      }
    }
  };

  const handleAnalyze = async () => {
    if (!resumeText.trim()) {
      showToast("Please upload or paste your resume", 'error');
      return;
    }
    if (!targetRole) {
      showToast("Please select a target job role", 'error');
      return;
    }
    if (!apiKey) {
      showToast("API Key is missing. Contact Admin.", 'error');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const critique = await critiqueResume(apiKey, resumeText, targetRole);
      setResult(critique);
      showToast("Analysis Complete!", 'success');
    } catch (e: any) {
      showToast(e.message || "Failed to analyze resume", 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in p-2">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">AI Resume Coach</h1>
        <p className="text-slate-500 dark:text-slate-400">
          Get instant, AI-powered feedback on your resume. Improve your score to get hired faster.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* INPUT SECTION */}
        <div className="space-y-6">
          <div className={`p-6 rounded-xl shadow-sm border ${mode === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <h3 className="font-bold text-lg mb-4 text-slate-800 dark:text-white flex items-center gap-2">
              <Upload className={styles.primaryText} size={20} /> 1. Upload Resume
            </h3>
            
            <div className="mb-4">
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Target Role</label>
                <input 
                    list="roles-list"
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g. Frontend Developer"
                    className={`w-full p-2 border rounded-lg outline-none ${styles.ringColor} focus:ring-2 dark:bg-slate-900 dark:border-slate-600 dark:text-white`}
                />
                <datalist id="roles-list">
                    {GLOBAL_JOB_ROLES.map((r, i) => <option key={i} value={r} />)}
                </datalist>
            </div>

            <div className="relative mb-4">
              <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg p-8 text-center hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                <input 
                  type="file" 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                  onChange={handleFileUpload}
                />
                <p className="text-sm text-slate-500 dark:text-slate-400">Drag & drop PDF/TXT or click to upload</p>
              </div>
            </div>

            <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              className={`w-full h-48 p-3 border rounded-lg text-sm focus:ring-2 outline-none resize-none font-mono ${styles.ringColor} dark:bg-slate-900 dark:border-slate-600 dark:text-slate-200 bg-white border-slate-300`}
              placeholder="Or paste resume text here..."
            />
            
            <div className="flex justify-between items-center mt-3">
               <span className="text-xs text-slate-400">{formatTokenCount(estimateTokenCount(resumeText))}</span>
               <button 
                  onClick={handleAnalyze}
                  disabled={loading}
                  className={`w-full md:w-auto px-8 py-2 rounded-lg text-white font-bold flex items-center justify-center gap-2 ${styles.primaryBg} hover:opacity-90 disabled:opacity-50`}
               >
                  {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
                  Check My Score
               </button>
            </div>
          </div>
        </div>

        {/* RESULTS SECTION */}
        <div className="space-y-6">
          {!result && (
             <div className={`h-full flex flex-col items-center justify-center p-8 rounded-xl border-2 border-dashed ${mode === 'dark' ? 'border-slate-700 bg-slate-800/50' : 'border-slate-200 bg-slate-50'}`}>
                 <FileText size={48} className="text-slate-300 mb-4" />
                 <p className="text-slate-400 text-center">Your personalized AI feedback report will appear here.</p>
             </div>
          )}

          {result && (
            <div className={`animate-fade-in p-6 rounded-xl shadow-lg border ${mode === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                {/* Score Header */}
                <div className="flex items-center justify-between mb-6 pb-6 border-b border-slate-100 dark:border-slate-700">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Resume Score</h2>
                        <p className={`text-sm ${result.score > 70 ? 'text-green-600' : 'text-amber-500'}`}>
                            {result.score > 80 ? 'Excellent! You are ready to apply.' : 
                             result.score > 60 ? 'Good, but needs improvement.' : 'Needs significant work.'}
                        </p>
                    </div>
                    <div className={`relative w-20 h-20 flex items-center justify-center rounded-full border-4 text-2xl font-bold
                        ${result.score > 80 ? 'border-green-500 text-green-600' : 
                          result.score > 60 ? 'border-amber-500 text-amber-600' : 'border-red-500 text-red-600'}`
                    }>
                        {result.score}
                    </div>
                </div>

                {/* Summary */}
                <div className="mb-6 bg-slate-50 dark:bg-slate-900 p-4 rounded-lg text-sm text-slate-700 dark:text-slate-300 italic border-l-4 border-indigo-500">
                    "{result.summary}"
                </div>

                <div className="space-y-6">
                    {/* Critical Mistakes */}
                    {result.contentMistakes.length > 0 && (
                        <div>
                            <h4 className="font-bold text-red-600 flex items-center gap-2 mb-2">
                                <AlertOctagon size={18} /> Critical Fixes Needed
                            </h4>
                            <ul className="space-y-2">
                                {result.contentMistakes.map((m, i) => (
                                    <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                                        <AlertTriangle size={14} className="text-red-500 mt-0.5 shrink-0" /> {m}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Impact Improvements */}
                    <div>
                        <h4 className="font-bold text-amber-600 flex items-center gap-2 mb-2">
                            <TrendingUp size={18} /> Impact Boosters
                        </h4>
                        <ul className="space-y-2">
                            {result.impactImprovements.map((m, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                                    <Sparkles size={14} className="text-amber-500 mt-0.5 shrink-0" /> {m}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Missing Keywords */}
                    <div>
                        <h4 className="font-bold text-blue-600 flex items-center gap-2 mb-2">
                            <Search size={18} /> Missing Keywords (ATS)
                        </h4>
                        <div className="flex flex-wrap gap-2">
                            {result.missingKeywords.map((k, i) => (
                                <span key={i} className="px-2 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-xs border border-blue-100 dark:border-blue-800">
                                    {k}
                                </span>
                            ))}
                        </div>
                    </div>
                    
                    {/* Formatting */}
                    {result.formattingIssues.length > 0 && (
                        <div>
                            <h4 className="font-bold text-slate-600 dark:text-slate-400 flex items-center gap-2 mb-2">
                                <FileText size={18} /> Formatting Check
                            </h4>
                            <ul className="space-y-1">
                                {result.formattingIssues.map((m, i) => (
                                    <li key={i} className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full"></span> {m}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className="pt-4 border-t border-slate-100 dark:border-slate-700 flex justify-between items-center">
                        <span className="text-xs text-slate-500">ATS Compatibility: </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            result.atsCompatibility === 'High' ? 'bg-green-100 text-green-800' :
                            result.atsCompatibility === 'Medium' ? 'bg-amber-100 text-amber-800' :
                            'bg-red-100 text-red-800'
                        }`}>
                            {result.atsCompatibility}
                        </span>
                    </div>
                </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
