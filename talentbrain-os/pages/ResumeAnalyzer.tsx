
import React, { useState, useEffect } from 'react';
import { Upload, FileText, CheckCircle, AlertTriangle, Loader2, Wand2, Users, Trophy, Plus, Trash2, Database, BrainCircuit, Save, FolderOpen, X } from 'lucide-react';
import { Server } from '../services/server';
import { AnalysisResult, RankingResult, Candidate, JobProfile } from '../types';
import { extractTextFromFile } from '../utils/fileHelpers';
import { estimateTokenCount, formatTokenCount } from '../utils/tokenUtils';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';

interface Props {
  apiKey: string;
}

export const ResumeAnalyzer: React.FC<Props> = ({ apiKey }) => {
  const [mode, setMode] = useState<'single' | 'bulk'>('single');
  const { showToast } = useToast();
  const { styles } = useTheme();
  
  // Shared State
  const [jobDescription, setJobDescription] = useState(`We are looking for a Senior React Developer with 5+ years of experience. 
Must have strong TypeScript skills, experience with Tailwind CSS, and knowledge of backend integration (Node.js/Python). 
The ideal candidate is a problem solver, good communicator, and familiar with Agile methodologies.`);
  const [jobTitle, setJobTitle] = useState('Senior React Developer');
  
  // Job Management State
  const [savedJobs, setSavedJobs] = useState<JobProfile[]>([]);
  const [showLoadJob, setShowLoadJob] = useState(false);

  const [optimizingJd, setOptimizingJd] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Single Mode State
  const [resumeText, setResumeText] = useState('');
  const [singleLoading, setSingleLoading] = useState(false);
  const [singleResult, setSingleResult] = useState<AnalysisResult | null>(null);

  // Bulk Mode State
  const [bulkCandidates, setBulkCandidates] = useState<{id: string, name: string, text: string}[]>([
    { id: '1', name: 'Candidate A', text: '' },
    { id: '2', name: 'Candidate B', text: '' }
  ]);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkResult, setBulkResult] = useState<RankingResult | null>(null);

  useEffect(() => {
    refreshJobs();
  }, []);

  const refreshJobs = () => {
    setSavedJobs(Server.jobs.list());
  };

  // --- Handlers ---

  const handleSaveJob = () => {
    if (!jobTitle) return;
    Server.jobs.create(jobTitle, jobDescription);
    Server.logger.log('SUCCESS', 'JobService', `Saved job profile: ${jobTitle}`);
    refreshJobs();
    showToast("Job Profile Saved to Backend!", 'success');
  };

  const handleLoadJob = (job: JobProfile) => {
    setJobTitle(job.title);
    setJobDescription(job.description);
    setShowLoadJob(false);
    Server.logger.log('INFO', 'JobService', `Loaded job profile: ${job.title}`);
  };

  const handleOptimizeJD = async () => {
    if (!apiKey) { showToast("API Key Missing", 'error'); return; }
    setOptimizingJd(true);
    Server.logger.log('INFO', 'Optimizer', 'Starting JD optimization pipeline...');
    try {
        const improved = await Server.utils.optimizeJd(apiKey, jobDescription);
        setJobDescription(improved);
        Server.logger.log('SUCCESS', 'Optimizer', 'JD optimization complete');
        showToast("Job Description Optimized!", 'success');
    } catch (e: any) {
        setError(e.message);
        Server.logger.log('ERROR', 'Optimizer', e.message);
    } finally {
        setOptimizingJd(false);
    }
  };

  const handleSingleAnalyze = async () => {
    if (!resumeText.trim()) { setError("Please enter resume text."); return; }
    if (!apiKey) { setError("API Key is missing."); return; }

    setSingleLoading(true);
    setError(null);
    Server.logger.log('INFO', 'ResumeAnalyzer', 'Analyzing single candidate...');
    
    try {
      const analysis = await Server.candidates.analyze(apiKey, resumeText, jobDescription);
      setSingleResult(analysis);

      // Save to "DB"
      const candidateToSave: Candidate = {
        id: crypto.randomUUID(),
        name: analysis.candidateName || "Unknown Candidate",
        score: analysis.matchScore,
        status: analysis.recommendation === 'Strong Hire' ? 'Interview' : 'Screening',
        skills: analysis.keyStrengths,
        resumeText: resumeText,
        analysis: analysis,
        dateAdded: new Date().toISOString()
      };
      Server.candidates.save(candidateToSave);
      Server.logger.log('SUCCESS', 'ResumeAnalyzer', `Analysis complete for ${candidateToSave.name}. Saved to DB.`);
      showToast("Candidate Analyzed & Saved", 'success');

    } catch (err: any) {
      setError(err.message || "Analysis failed");
      Server.logger.log('ERROR', 'ResumeAnalyzer', err.message);
      showToast("Analysis Failed", 'error');
    } finally {
      setSingleLoading(false);
    }
  };

  const handleBulkRank = async () => {
    if (bulkCandidates.some(c => !c.text.trim())) { setError("Please fill in resume text for all candidates."); return; }
    if (!apiKey) { setError("API Key is missing."); return; }

    setBulkLoading(true);
    setError(null);
    Server.logger.log('INFO', 'Ranker', `Starting bulk rank for ${bulkCandidates.length} candidates...`);

    try {
      const ranking = await Server.candidates.rankBulk(apiKey, bulkCandidates, jobDescription);
      setBulkResult(ranking);

      // Save all ranked candidates to DB
      ranking.rankedCandidates.forEach(rc => {
         const original = bulkCandidates.find(bc => bc.id === rc.id);
         if (original) {
            const candidateToSave: Candidate = {
                id: rc.id,
                name: rc.name,
                score: rc.matchScore,
                status: 'Screening',
                skills: rc.pros,
                resumeText: original.text,
                dateAdded: new Date().toISOString()
            };
            Server.candidates.save(candidateToSave);
         }
      });
      Server.logger.log('SUCCESS', 'Ranker', `Ranking complete. Top pick: ${ranking.rankedCandidates[0].name}`);
      showToast("Candidates Ranked Successfully", 'success');

    } catch (err: any) {
      setError(err.message || "Ranking failed");
      Server.logger.log('ERROR', 'Ranker', err.message);
    } finally {
      setBulkLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, index?: number) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      try {
        const text = await extractTextFromFile(file);
        if (mode === 'single') {
          setResumeText(text);
          Server.logger.log('INFO', 'FileParser', `Parsed ${file.name} (${formatTokenCount(estimateTokenCount(text))})`);
        } else if (index !== undefined) {
          const updated = [...bulkCandidates];
          updated[index].text = text;
          updated[index].name = file.name.split('.')[0];
          setBulkCandidates(updated);
          Server.logger.log('INFO', 'FileParser', `Parsed ${file.name} into slot ${index}`);
        }
      } catch (err: any) {
        console.error(err);
        setError("Failed to read file.");
        Server.logger.log('ERROR', 'FileParser', err.message);
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold dark:text-white text-slate-800">Resume Ranker & Analyzer</h2>
          <p className="dark:text-slate-400 text-slate-500">AI-powered skill extraction with <span className={`font-semibold ${styles.primaryText}`}>Hybrid Search (Vector + LLM)</span></p>
        </div>
        
        <div className="dark:bg-slate-800 dark:border-slate-700 bg-white p-1 rounded-lg border border-slate-200 flex">
          <button 
            onClick={() => setMode('single')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${mode === 'single' ? `${styles.primaryBg} bg-opacity-10 ${styles.primaryText}` : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-700'}`}
          >
            Single Analysis
          </button>
          <button 
            onClick={() => setMode('bulk')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${mode === 'bulk' ? `${styles.primaryBg} bg-opacity-10 ${styles.primaryText}` : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-700'}`}
          >
            Bulk Ranking
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Job Description Column (Always Visible) */}
        <div className="lg:col-span-4 space-y-6">
           <div className="dark:bg-slate-800 dark:border-slate-700 bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-full flex flex-col relative">
            
            <div className="flex justify-between items-center mb-3">
                <h3 className="font-semibold dark:text-white text-slate-800 flex items-center gap-2">
                   <BriefcaseIcon /> Job Description
                </h3>
                <div className="flex gap-2">
                    <button 
                       onClick={() => setShowLoadJob(!showLoadJob)}
                       className="text-xs flex items-center gap-1 bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 px-2 py-1 rounded transition-colors"
                       title="Load Saved JD"
                    >
                       <FolderOpen size={12} />
                    </button>
                    <button 
                       onClick={handleSaveJob}
                       className={`text-xs flex items-center gap-1 ${styles.primaryBg} bg-opacity-10 ${styles.primaryText} hover:bg-opacity-20 px-2 py-1 rounded transition-colors`}
                       title="Save Current JD"
                    >
                       <Save size={12} />
                    </button>
                </div>
            </div>

            {showLoadJob && (
                <div className="absolute top-12 left-2 right-2 z-10 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl rounded-lg p-2 max-h-48 overflow-y-auto animate-fade-in">
                    <div className="flex justify-between items-center mb-2 px-2">
                        <span className="text-xs font-bold text-slate-500">Saved Profiles</span>
                        <button onClick={() => setShowLoadJob(false)}><X size={12} className="text-slate-400"/></button>
                    </div>
                    {savedJobs.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-2">No saved jobs found.</p>
                    ) : (
                        savedJobs.map(job => (
                            <button 
                                key={job.id}
                                onClick={() => handleLoadJob(job)}
                                className="w-full text-left text-xs p-2 hover:bg-slate-50 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300 truncate border-b border-slate-50 dark:border-slate-700 last:border-none"
                            >
                                {job.title}
                            </button>
                        ))
                    )}
                </div>
            )}

            <input 
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className={`w-full mb-3 text-sm font-medium border-b border-slate-200 dark:border-slate-700 py-1 outline-none bg-transparent dark:text-white ${styles.borderColor} focus:border-opacity-100`}
              placeholder="Job Title (e.g. Senior Dev)"
            />

            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className={`w-full flex-1 p-3 border rounded-lg text-sm focus:ring-2 focus:border-transparent outline-none resize-none ${styles.ringColor} dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200 bg-white border-slate-300`}
              placeholder="Paste job description here..."
            />
            
            <div className="mt-3 flex justify-between items-center">
               <span className="text-xs text-slate-400">~{formatTokenCount(estimateTokenCount(jobDescription))}</span>
               <button 
                    onClick={handleOptimizeJD}
                    disabled={optimizingJd}
                    className={`text-xs flex items-center gap-1 ${styles.primaryText} hover:opacity-80 font-medium disabled:opacity-50`}
                >
                    {optimizingJd ? <Loader2 size={12} className="animate-spin"/> : <Wand2 size={12} />}
                    AI Optimize
                </button>
            </div>
          </div>
        </div>

        {/* Input & Results Column */}
        <div className="lg:col-span-8 space-y-6">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-lg flex items-center gap-3 border border-red-200 dark:border-red-800">
              <AlertTriangle size={20} />
              {error}
            </div>
          )}

          {/* SINGLE MODE */}
          {mode === 'single' && (
            <>
              <div className="dark:bg-slate-800 dark:border-slate-700 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="font-semibold dark:text-white text-slate-800 mb-3 flex items-center gap-2">
                  <Upload size={18} className="text-slate-500" /> Candidate Resume
                </h3>
                <div className="relative mb-4">
                   <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg p-8 text-center hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                      <input 
                          type="file" 
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                          onChange={(e) => handleFileUpload(e)}
                      />
                      <p className="text-sm text-slate-500 dark:text-slate-400">Drag & drop or click to upload</p>
                   </div>
                </div>
                <textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  className={`w-full h-40 p-3 border rounded-lg text-sm focus:ring-2 outline-none resize-none font-mono ${styles.ringColor} dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200 bg-white border-slate-300`}
                  placeholder="Or paste resume text..."
                />
                <div className="flex justify-between items-center mt-2">
                    <span className="text-xs text-slate-400">{formatTokenCount(estimateTokenCount(resumeText))}</span>
                    <button 
                      onClick={handleSingleAnalyze}
                      disabled={singleLoading}
                      className={`${styles.primaryBg} text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 disabled:opacity-50 hover:opacity-90`}
                    >
                      {singleLoading ? <Loader2 className="animate-spin" size={18} /> : <FileText size={18} />}
                      Analyze & Save
                    </button>
                </div>
              </div>

              {singleResult && (
                 <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 overflow-hidden animate-fade-in">
                    <div className={`p-6 border-b border-slate-100 dark:border-slate-700 bg-gradient-to-r ${styles.primaryBg.replace('bg-', 'from-')} to-purple-600 text-white`}>
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                             <h3 className="text-xl font-bold">{singleResult.candidateName || 'Candidate Analysis'}</h3>
                             <span className="bg-white/20 text-xs px-2 py-0.5 rounded flex items-center gap-1">
                                <Save size={10} /> Saved to DB
                             </span>
                          </div>
                          <p className="text-indigo-100 opacity-90">{singleResult.summary}</p>
                        </div>
                        <div className="text-center bg-white/20 p-3 rounded-lg backdrop-blur-sm">
                          <p className="text-xs uppercase tracking-wider font-semibold opacity-80">Match Score</p>
                          <p className="text-3xl font-bold">{singleResult.matchScore}%</p>
                        </div>
                      </div>
                    </div>
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">Strengths</h4>
                            <ul className="space-y-1">
                                {singleResult.keyStrengths.map((s,i) => <li key={i} className="text-sm text-green-700 dark:text-green-400 flex gap-2"><CheckCircle size={14} className="mt-0.5"/> {s}</li>)}
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">Gaps</h4>
                            <ul className="space-y-1">
                                {singleResult.skillGaps.map((s,i) => <li key={i} className="text-sm text-red-600 dark:text-red-400 flex gap-2"><AlertTriangle size={14} className="mt-0.5"/> {s}</li>)}
                            </ul>
                        </div>
                    </div>
                 </div>
              )}
            </>
          )}

          {/* BULK MODE */}
          {mode === 'bulk' && (
             <div className="space-y-6">
                {!bulkResult && (
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                        <div className="flex justify-between items-center mb-4">
                           <h3 className="font-semibold text-slate-800 dark:text-white">Candidate Pool</h3>
                           <button 
                             onClick={() => setBulkCandidates([...bulkCandidates, { id: Date.now().toString(), name: `Candidate ${bulkCandidates.length + 1}`, text: '' }])}
                             className="text-xs flex items-center gap-1 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 px-2 py-1 rounded"
                           >
                              <Plus size={14} /> Add Candidate
                           </button>
                        </div>
                        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                           {bulkCandidates.map((candidate, idx) => (
                               <div key={candidate.id} className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-900">
                                   <div className="flex justify-between mb-2">
                                       <input 
                                          value={candidate.name}
                                          onChange={(e) => {
                                              const updated = [...bulkCandidates];
                                              updated[idx].name = e.target.value;
                                              setBulkCandidates(updated);
                                          }}
                                          className={`font-medium bg-transparent border-b border-transparent focus:border-indigo-400 outline-none text-slate-800 dark:text-white w-1/2`}
                                          placeholder="Candidate Name"
                                       />
                                       <div className="flex gap-2">
                                          <label className="cursor-pointer text-slate-400 hover:text-indigo-600">
                                              <Upload size={16} />
                                              <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, idx)} />
                                          </label>
                                          {bulkCandidates.length > 1 && (
                                              <button onClick={() => setBulkCandidates(bulkCandidates.filter((_, i) => i !== idx))} className="text-slate-400 hover:text-red-500">
                                                  <Trash2 size={16} />
                                              </button>
                                          )}
                                       </div>
                                   </div>
                                   <textarea 
                                      value={candidate.text}
                                      onChange={(e) => {
                                          const updated = [...bulkCandidates];
                                          updated[idx].text = e.target.value;
                                          setBulkCandidates(updated);
                                      }}
                                      className={`w-full h-20 text-xs p-2 border rounded focus:ring-1 outline-none resize-none ${styles.ringColor} dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 bg-white border-slate-200`}
                                      placeholder="Paste resume content..."
                                   />
                                   <div className="text-right mt-1">
                                      <span className="text-[10px] text-slate-400">{formatTokenCount(estimateTokenCount(candidate.text))}</span>
                                   </div>
                               </div>
                           ))}
                        </div>
                        <div className="mt-4 flex justify-between items-center">
                            <span className="text-xs text-slate-500 flex items-center gap-1">
                                <Database size={12}/> Uses <span className="font-semibold">Text-Embedding-004</span> for semantic matching
                            </span>
                            <button 
                                onClick={handleBulkRank}
                                disabled={bulkLoading}
                                className={`${styles.primaryBg} text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 disabled:opacity-50 hover:opacity-90`}
                            >
                                {bulkLoading ? <Loader2 className="animate-spin" size={18} /> : <Trophy size={18} />}
                                Rank Candidates
                            </button>
                        </div>
                    </div>
                )}

                {bulkResult && (
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 overflow-hidden animate-fade-in">
                         <div className="p-6 border-b border-slate-100 dark:border-slate-700 bg-slate-900 text-white">
                             <div className="flex justify-between items-center">
                                <h3 className="text-lg font-bold flex items-center gap-2">
                                    <Trophy className="text-yellow-400" /> Ranking Results
                                </h3>
                                <span className="text-xs bg-white/10 px-2 py-1 rounded flex items-center gap-1">
                                   <Save size={10} /> Saved to Pool
                                </span>
                             </div>
                             <p className="text-slate-400 text-sm mt-1">{bulkResult.summary}</p>
                         </div>
                         <div className="overflow-x-auto">
                             <table className="w-full text-sm text-left">
                                 <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700">
                                     <tr>
                                         <th className="px-6 py-3">Rank</th>
                                         <th className="px-6 py-3">Candidate</th>
                                         <th className="px-6 py-3">Hybrid Score</th>
                                         <th className="px-6 py-3">Analysis</th>
                                     </tr>
                                 </thead>
                                 <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                     {bulkResult.rankedCandidates.map((c) => (
                                         <tr key={c.id} className={`${c.rank === 1 ? 'bg-indigo-50/50 dark:bg-indigo-900/10' : 'bg-white dark:bg-slate-900'}`}>
                                             <td className="px-6 py-4 font-bold text-slate-700 dark:text-slate-200">#{c.rank}</td>
                                             <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{c.name}</td>
                                             <td className="px-6 py-4">
                                                 <div className="flex flex-col gap-1">
                                                     <div className="flex items-center gap-2" title="AI Reasoning Score">
                                                         <BrainCircuit size={14} className={styles.primaryText} />
                                                         <div className="w-16 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                                             <div className={`h-full ${styles.primaryBg}`} style={{width: `${c.matchScore}%`}}></div>
                                                         </div>
                                                         <span className="font-bold dark:text-slate-200">{c.matchScore}</span>
                                                     </div>
                                                     {c.semanticScore !== undefined && (
                                                         <div className="flex items-center gap-2 opacity-70" title="Vector Math Score">
                                                             <Database size={14} className="text-green-600" />
                                                             <div className="w-16 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                                                 <div className="h-full bg-green-600" style={{width: `${c.semanticScore}%`}}></div>
                                                             </div>
                                                             <span className="text-xs font-mono dark:text-slate-400">{c.semanticScore}</span>
                                                         </div>
                                                     )}
                                                 </div>
                                             </td>
                                             <td className="px-6 py-4">
                                                 <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">{c.reason}</p>
                                                 <div className="flex flex-wrap gap-1">
                                                     {c.pros.slice(0, 2).map((p, i) => <span key={i} className="text-[10px] bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-1.5 py-0.5 rounded">{p}</span>)}
                                                 </div>
                                             </td>
                                         </tr>
                                     ))}
                                 </tbody>
                             </table>
                         </div>
                         <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-700 flex justify-end">
                             <button onClick={() => setBulkResult(null)} className={`text-sm ${styles.primaryText} font-medium hover:underline`}>
                                 Start New Ranking
                             </button>
                         </div>
                    </div>
                )}
             </div>
          )}

        </div>
      </div>
    </div>
  );
};

const BriefcaseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-500"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
);
