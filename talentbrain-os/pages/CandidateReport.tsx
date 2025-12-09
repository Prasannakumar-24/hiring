import React, { useState } from 'react';
import { generateCandidateReport } from '../services/geminiService';
import { FileDown, Loader2, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Props {
  apiKey: string;
}

export const CandidateReport: React.FC<Props> = ({ apiKey }) => {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<string>('');
  
  // Dummy candidate data for generation
  const dummyCandidate = {
    name: "Alex Rivera",
    role: "Senior Product Manager",
    skills: ["Agile", "SQL", "Roadmapping", "Stakeholder Management"],
    experience: "7 Years",
    interviewScore: "8.5/10",
    notes: "Strong strategic thinker but weak on technical architecture details."
  };

  const handleGenerate = async () => {
    if (!apiKey) {
      alert("Missing API Key");
      return;
    }
    setLoading(true);
    try {
      const text = await generateCandidateReport(apiKey, dummyCandidate);
      setReport(text || "Failed to generate report.");
    } catch (e) {
      console.error(e);
      setReport("Error generating report.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
         <h2 className="text-2xl font-bold text-slate-800">Candidate Intelligence Report</h2>
         <button 
          onClick={handleGenerate}
          disabled={loading}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
          Generate AI Report
         </button>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-lg border border-slate-200 min-h-[500px]">
        {!report && !loading && (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 py-20">
            <FileDown size={48} className="mb-4 opacity-50" />
            <p>Select a candidate to generate a deep-dive analysis report.</p>
            <p className="text-xs mt-2 text-slate-300">Uses Gemini Pro for reasoning</p>
          </div>
        )}

        {loading && (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
             <Loader2 className="animate-spin text-indigo-600" size={40} />
             <p className="text-slate-600">Compiling behavioral profile and salary benchmarks...</p>
          </div>
        )}

        {report && (
          <div className="prose prose-slate max-w-none">
             {/* We use a simple whitespace renderer or just display plain text for now if no markdown lib, 
                 but since we can use standard libs, assume text is MD formatted. 
                 For safety in this strict XML, I'll just render formatted text container.
             */}
             <div className="whitespace-pre-wrap font-sans text-slate-700 leading-relaxed">
               {report}
             </div>
          </div>
        )}
      </div>
    </div>
  );
};