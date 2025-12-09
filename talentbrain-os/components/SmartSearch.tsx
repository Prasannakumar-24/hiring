
import React, { useState, useRef, useEffect } from 'react';
import { Search, Loader2, MessageSquare, Database, ArrowRight } from 'lucide-react';
import { Server } from '../services/server';
import { useTheme } from '../context/ThemeContext';

interface Props {
  apiKey: string;
}

export const SmartSearch: React.FC<Props> = ({ apiKey }) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ answer: string, sources: any[] } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { styles, mode } = useTheme();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    if (!apiKey) {
        setResult({ answer: "Please enter your API Key in Settings to use Smart Search.", sources: [] });
        return;
    }

    setLoading(true);
    setResult(null);

    try {
        const response = await Server.chat.queryHr(apiKey, query);
        setResult(response);
    } catch (err) {
        setResult({ answer: "Failed to search knowledge base.", sources: [] });
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="relative w-full max-w-md" ref={containerRef}>
        <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
                type="text" 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setIsOpen(true)}
                placeholder="Ask your talent pool (e.g. 'Who knows Python?')"
                className={`w-full border-none rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-2 transition-all outline-none ${styles.ringColor} ${mode === 'dark' ? 'bg-slate-700 text-white placeholder-slate-400 focus:bg-slate-600' : 'bg-slate-100 text-slate-900 focus:bg-white'}`}
            />
        </div>

        {isOpen && (query || result) && (
            <div className={`absolute top-full left-0 right-0 mt-2 rounded-xl shadow-xl border overflow-hidden z-50 animate-fade-in-up ${mode === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                
                {/* Initial State / Prompt */}
                {!result && !loading && (
                    <div className="p-3 text-xs text-slate-400">
                        <div className="flex items-center gap-2 mb-2 px-2">
                             <Database size={12} /> <span>Searching <b>{Server.db.getVectorStats().resume_embeddings.count}</b> candidates</span>
                        </div>
                        <button onClick={handleSearch} className={`w-full text-left p-2 rounded font-medium flex justify-between items-center group transition-colors ${mode === 'dark' ? 'hover:bg-slate-700 text-indigo-400' : 'hover:bg-slate-50 text-indigo-600'}`}>
                            Search for "{query}" <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform"/>
                        </button>
                    </div>
                )}

                {loading && (
                    <div className="p-6 flex flex-col items-center justify-center text-slate-500 gap-2">
                        <Loader2 className={`animate-spin ${styles.primaryText}`} size={24} />
                        <span className="text-xs font-mono">Querying Vector Index...</span>
                    </div>
                )}

                {result && (
                    <div>
                        <div className={`p-3 border-b flex items-start gap-3 ${mode === 'dark' ? 'bg-indigo-900/20 border-indigo-900/30' : 'bg-indigo-50 border-indigo-100'}`}>
                             <div className={`p-1.5 rounded-full mt-0.5 ${mode === 'dark' ? 'bg-indigo-900 text-indigo-300' : 'bg-indigo-200 text-indigo-700'}`}>
                                <MessageSquare size={14} />
                             </div>
                             <div>
                                 <p className={`text-sm leading-relaxed ${mode === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>{result.answer}</p>
                             </div>
                        </div>
                        {result.sources.length > 0 && (
                            <div className={`p-3 ${mode === 'dark' ? 'bg-slate-800' : 'bg-slate-50'}`}>
                                <p className="text-[10px] uppercase font-bold text-slate-500 mb-2 pl-1">Sources (Vector Matches)</p>
                                <div className="space-y-1">
                                    {result.sources.map((s, i) => (
                                        <div key={i} className={`flex justify-between items-center p-2 rounded border border-transparent transition-colors ${mode === 'dark' ? 'hover:bg-slate-700 hover:border-slate-600' : 'hover:bg-white hover:border-slate-200'}`}>
                                            <span className={`text-xs font-medium ${mode === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>{s.name}</span>
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${mode === 'dark' ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-700'}`}>
                                                {Math.round(s.score * 100)}% Match
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        )}
    </div>
  );
};
