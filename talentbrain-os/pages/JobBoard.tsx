

import React, { useState, useEffect } from 'react';
import { Search, MapPin, Briefcase, DollarSign, Clock, Filter, Building2, ArrowRight } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { Server } from '../services/server';
import { JobPosting, JobType } from '../types';
import { useNavigate } from 'react-router-dom';
import { COUNTRIES, GLOBAL_JOB_ROLES } from '../utils/constants';

export const JobBoard: React.FC = () => {
  const { styles, mode } = useTheme();
  const navigate = useNavigate();
  
  // Search State
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  
  // Filters State
  const [selectedType, setSelectedType] = useState<string>('');
  const [selectedExp, setSelectedExp] = useState<string>('');
  
  const [jobs, setJobs] = useState<JobPosting[]>([]);

  useEffect(() => {
    handleSearch();
  }, [selectedType, selectedExp]); // Auto-search on filter change

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const results = Server.jobs.search({
        keyword,
        location,
        type: selectedType,
        experience: selectedExp
    });
    setJobs(results);
  };

  const handleApply = (job: JobPosting) => {
      // Navigate to Candidate Portal with state
      navigate('/portal', { state: { prefilledRole: job.title } });
  };

  return (
    <div className="max-w-7xl mx-auto animate-fade-in space-y-8">
      
      {/* Hero Search Section */}
      <div className={`p-8 rounded-2xl shadow-lg border relative overflow-hidden ${mode === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
         {/* Decorative background blob */}
         <div className={`absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl opacity-20 -mr-16 -mt-16 pointer-events-none ${styles.primaryBg}`}></div>
         
         <div className="relative z-10 text-center max-w-2xl mx-auto mb-8">
            <h1 className={`text-3xl font-bold mb-3 ${mode === 'dark' ? 'text-white' : 'text-slate-800'}`}>
                Find Your Dream Job
            </h1>
            <p className={mode === 'dark' ? 'text-slate-400' : 'text-slate-500'}>
                Browse thousands of job openings from top companies and startups.
            </p>
         </div>

         <form onSubmit={handleSearch} className="relative z-10 max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-4">
             <div className="md:col-span-5 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input 
                    type="text" 
                    list="job-roles-list"
                    placeholder="Job title, keywords, or company"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border outline-none focus:ring-2 transition-all ${styles.ringColor} ${mode === 'dark' ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                />
                <datalist id="job-roles-list">
                    {GLOBAL_JOB_ROLES.map((role, idx) => (
                        <option key={idx} value={role} />
                    ))}
                </datalist>
             </div>
             <div className="md:col-span-4 relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input 
                    type="text" 
                    list="countries-list"
                    placeholder="City, country, or remote"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border outline-none focus:ring-2 transition-all ${styles.ringColor} ${mode === 'dark' ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                />
                <datalist id="countries-list">
                    {COUNTRIES.map((c, idx) => (
                        <option key={idx} value={c} />
                    ))}
                </datalist>
             </div>
             <div className="md:col-span-3">
                 <button type="submit" className={`w-full h-full py-3 rounded-xl font-bold text-white shadow-md hover:opacity-90 transition-opacity flex items-center justify-center gap-2 ${styles.primaryBg}`}>
                    Search Jobs
                 </button>
             </div>
         </form>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Sidebar Filters */}
          <div className="lg:col-span-1 space-y-6">
              <div className={`p-6 rounded-xl border ${mode === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                  <div className="flex items-center gap-2 font-bold mb-4 text-slate-700 dark:text-slate-200">
                      <Filter size={18} /> Filters
                  </div>

                  {/* Job Type */}
                  <div className="mb-6">
                      <h4 className="text-sm font-semibold mb-3 text-slate-900 dark:text-white">Job Type</h4>
                      <div className="space-y-2">
                          {Object.values(JobType).map(type => (
                              <label key={type} className="flex items-center gap-2 cursor-pointer">
                                  <input 
                                    type="radio" 
                                    name="jobType" 
                                    checked={selectedType === type} 
                                    onChange={() => setSelectedType(type)}
                                    className={`accent-indigo-600 w-4 h-4`} 
                                  />
                                  <span className="text-sm text-slate-600 dark:text-slate-400">{type}</span>
                              </label>
                          ))}
                          <label className="flex items-center gap-2 cursor-pointer">
                                <input 
                                type="radio" 
                                name="jobType" 
                                checked={selectedType === ''} 
                                onChange={() => setSelectedType('')}
                                className={`accent-indigo-600 w-4 h-4`} 
                                />
                                <span className="text-sm text-slate-600 dark:text-slate-400">Any</span>
                          </label>
                      </div>
                  </div>

                  {/* Experience */}
                  <div>
                      <h4 className="text-sm font-semibold mb-3 text-slate-900 dark:text-white">Experience Level</h4>
                      <select 
                        value={selectedExp}
                        onChange={(e) => setSelectedExp(e.target.value)}
                        className={`w-full p-2 rounded-lg border text-sm outline-none ${mode === 'dark' ? 'bg-slate-900 border-slate-600 text-white' : 'bg-slate-50 border-slate-300 text-slate-700'}`}
                      >
                          <option value="">Any Experience</option>
                          <option value="Entry">Entry Level (0-2 Yrs)</option>
                          <option value="Mid">Mid Level (2-5 Yrs)</option>
                          <option value="Senior">Senior Level (5+ Yrs)</option>
                      </select>
                  </div>
              </div>
          </div>

          {/* Job Listings */}
          <div className="lg:col-span-3 space-y-4">
              <div className="flex justify-between items-center pb-2">
                  <h2 className="font-bold text-lg text-slate-800 dark:text-white">
                      {jobs.length} {jobs.length === 1 ? 'Job' : 'Jobs'} Found
                  </h2>
                  <span className="text-sm text-slate-500">Sorted by relevance</span>
              </div>

              {jobs.length === 0 ? (
                  <div className="text-center py-20 bg-slate-50 dark:bg-slate-800 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
                      <Briefcase size={48} className="mx-auto text-slate-300 mb-4" />
                      <p className="text-slate-500 dark:text-slate-400">No jobs found matching your criteria.</p>
                      <button onClick={() => { setKeyword(''); setLocation(''); setSelectedType(''); setSelectedExp(''); }} className={`mt-4 text-sm font-medium ${styles.primaryText}`}>
                          Clear Filters
                      </button>
                  </div>
              ) : (
                  jobs.map(job => (
                      <div key={job.id} className={`p-6 rounded-xl border transition-all hover:shadow-md group ${mode === 'dark' ? 'bg-slate-800 border-slate-700 hover:border-slate-600' : 'bg-white border-slate-200 hover:border-indigo-200'}`}>
                          <div className="flex flex-col md:flex-row gap-4 justify-between items-start">
                              <div className="flex gap-4">
                                  <div className={`w-14 h-14 rounded-lg flex items-center justify-center text-xl font-bold bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300`}>
                                      {job.logo}
                                  </div>
                                  <div>
                                      <h3 className="font-bold text-lg text-slate-800 dark:text-white group-hover:text-indigo-600 transition-colors">{job.title}</h3>
                                      <p className="text-slate-500 dark:text-slate-400 text-sm font-medium flex items-center gap-2">
                                          <Building2 size={14} /> {job.company}
                                          <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                          <span className="text-slate-400 font-normal">{job.postedDate}</span>
                                      </p>
                                      
                                      <div className="flex flex-wrap gap-2 mt-3">
                                          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 flex items-center gap-1">
                                              <MapPin size={12} /> {job.location}
                                          </span>
                                          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300 flex items-center gap-1">
                                              <DollarSign size={12} /> {job.salaryRange}
                                          </span>
                                          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 flex items-center gap-1">
                                              <Clock size={12} /> {job.type}
                                          </span>
                                      </div>
                                  </div>
                              </div>
                              
                              <button 
                                onClick={() => handleApply(job)}
                                className={`px-6 py-2 rounded-lg font-medium text-sm transition-colors flex items-center gap-2 whitespace-nowrap ${mode === 'dark' ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}
                              >
                                  Apply Now <ArrowRight size={16} />
                              </button>
                          </div>
                          
                          <p className="mt-4 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                              {job.description}
                          </p>

                          <div className="mt-4 flex flex-wrap gap-2">
                                {job.skills.map((skill, i) => (
                                    <span key={i} className="text-[10px] px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                                        {skill}
                                    </span>
                                ))}
                          </div>
                      </div>
                  ))
              )}
          </div>
      </div>
    </div>
  );
};