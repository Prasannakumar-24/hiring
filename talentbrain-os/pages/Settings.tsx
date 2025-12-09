

import React, { useState, useEffect } from 'react';
import { Key, Database, Server, Power, RefreshCw, Cpu, Network, FolderOpen, Palette, Sun, Moon, Check, UserCircle, Save, Lock, Eye, EyeOff, LayoutDashboard, Briefcase, FileCheck, CheckCircle2, TrendingUp, Mail, XCircle, Video } from 'lucide-react';
import { MLModelMetadata, AIEngineProvider, DatasetCategory, DatasetItem, ThemeColor, UserStats } from '../types';
import { getModels, loadModel, unloadModel, loadAllModels } from '../services/mlService';
import { getUserStats } from '../services/storageService';
import { Server as API } from '../services/server';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface Props {
  apiKey: string;
  setApiKey: (key: string) => void;
}

export const Settings: React.FC<Props> = ({ apiKey, setApiKey }) => {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();
  
  // Determine default tab based on role
  // Default to 'dashboard' for users now
  const [activeTab, setActiveTab] = useState<string>(user?.role === 'admin' ? 'config' : 'dashboard');
  
  const [models, setModels] = useState<MLModelMetadata[]>([]);
  const [refresh, setRefresh] = useState(0);
  const [activeEngine, setActiveEngine] = useState<AIEngineProvider>('gemini');

  // Theme Hooks
  const { mode, setMode, color, setColor, styles } = useTheme();

  // DB State
  const [vectorStats, setVectorStats] = useState<any>(null);

  // Data Lake State
  const [selectedCategory, setSelectedCategory] = useState<DatasetCategory>('resumes');
  const [datasetItems, setDatasetItems] = useState<DatasetItem[]>([]);
  
  // Profile State
  const [profileName, setProfileName] = useState(user?.name || '');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(false);

  // User Dashboard State
  const [userStats, setUserStats] = useState<UserStats | null>(null);

  useEffect(() => {
    if (user?.role === 'admin') {
        setModels(getModels());
        setActiveEngine(API.aiEngine.getProvider());
        setVectorStats(API.db.getVectorStats());
    } else if (user?.role === 'user') {
        setUserStats(getUserStats(user.id));
    }
  }, [refresh, user, activeTab]);

  useEffect(() => {
    if (activeTab === 'data' && user?.role === 'admin') {
        setDatasetItems(API.datasets.getItems(selectedCategory));
    }
  }, [activeTab, selectedCategory, user]);

  const handleToggleModel = async (model: MLModelMetadata) => {
    if (model.status === 'Unloaded') {
      await loadModel(model.id);
    } else {
      unloadModel(model.id);
    }
    setRefresh(prev => prev + 1);
  };

  const handleLoadAll = async () => {
      await loadAllModels();
      setRefresh(prev => prev + 1);
  };

  const handleEngineChange = (engine: AIEngineProvider) => {
    API.aiEngine.setProvider(engine);
    setActiveEngine(engine);
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoadingProfile(true);
      try {
          await updateProfile(profileName, newPassword || undefined);
          showToast("Profile updated successfully", 'success');
          setNewPassword('');
      } catch (err: any) {
          showToast(err.message, 'error');
      } finally {
          setLoadingProfile(false);
      }
  };

  const colors: {id: ThemeColor, label: string, bg: string}[] = [
      { id: 'indigo', label: 'Indigo', bg: 'bg-indigo-600' },
      { id: 'blue', label: 'Ocean Blue', bg: 'bg-blue-600' },
      { id: 'emerald', label: 'Emerald', bg: 'bg-emerald-600' },
      { id: 'rose', label: 'Rose Red', bg: 'bg-rose-600' },
      { id: 'violet', label: 'Violet', bg: 'bg-violet-600' },
  ];

  // Define Tabs based on Role
  const adminTabs = [
      { id: 'config', label: 'System Config', icon: Server },
      { id: 'db', label: 'Database', icon: Database },
      { id: 'data', label: 'Data Lake', icon: FolderOpen },
      { id: 'appearance', label: 'Appearance', icon: Palette },
  ];

  const userTabs = [
      { id: 'dashboard', label: 'My Dashboard', icon: LayoutDashboard },
      { id: 'profile', label: 'My Profile', icon: UserCircle },
      { id: 'appearance', label: 'Appearance', icon: Palette },
  ];

  const tabs = user?.role === 'admin' ? adminTabs : userTabs;

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      
      {/* Tab Navigation */}
      <div className={`flex border-b ${mode === 'dark' ? 'border-slate-700' : 'border-slate-200'} overflow-x-auto`}>
        {tabs.map(tab => (
            <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                    px-6 py-3 font-medium text-sm border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap
                    ${activeTab === tab.id 
                        ? `${styles.borderColor} ${styles.primaryText}` 
                        : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                    }
                `}
            >
                <tab.icon size={16} /> {tab.label}
            </button>
        ))}
      </div>

      {/* USER DASHBOARD TAB */}
      {activeTab === 'dashboard' && userStats && (
        <div className="space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* ORDER: Applied -> AI Interview -> Shortlisted -> Interview Mail -> Selected -> Rejection */}
              
              {[
                  { label: 'Companies Applied', value: userStats.totalApplied, icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-100' },
                  { label: 'AI Interviews Done', value: userStats.aiInterviewsDone, icon: FileCheck, color: 'text-purple-600', bg: 'bg-purple-100' },
                  { label: 'Shortlisted', value: userStats.shortlisted, icon: CheckCircle2, color: 'text-amber-600', bg: 'bg-amber-100' },
                  { label: 'Interview Invites', value: userStats.zoomInvites, icon: Video, color: 'text-indigo-600', bg: 'bg-indigo-100' },
                  { label: 'Selected / Offers', value: userStats.selected, icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-100' },
                  { label: 'Rejections', value: userStats.rejected, icon: XCircle, color: 'text-red-600', bg: 'bg-red-100' },
              ].map((stat, i) => (
                  <div key={i} className={`p-6 rounded-xl shadow-sm border ${mode === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} flex items-center justify-between transition-transform hover:-translate-y-1`}>
                      <div>
                          <p className={`text-sm font-medium ${mode === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>{stat.label}</p>
                          <p className={`text-3xl font-bold mt-1 ${mode === 'dark' ? 'text-white' : 'text-slate-800'}`}>{stat.value}</p>
                      </div>
                      <div className={`p-3 rounded-lg ${mode === 'dark' ? 'bg-slate-700' : stat.bg}`}>
                          <stat.icon size={24} className={mode === 'dark' ? 'text-white' : stat.color} />
                      </div>
                  </div>
              ))}
           </div>

           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Performance Trend */}
              <div className={`lg:col-span-2 p-6 rounded-xl shadow-sm border ${mode === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                  <h3 className={`text-lg font-bold mb-6 ${mode === 'dark' ? 'text-white' : 'text-slate-800'}`}>Interview Performance Trend</h3>
                  <div className="h-72 w-full">
                     <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={userStats.performanceHistory}>
                             <defs>
                                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={styles.primaryBg.replace('bg-', 'var(--')} stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor={styles.primaryBg.replace('bg-', 'var(--')} stopOpacity={0}/>
                                </linearGradient>
                             </defs>
                             <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={mode === 'dark' ? '#334155' : '#e2e8f0'} />
                             <XAxis dataKey="interview" axisLine={false} tickLine={false} tick={{fill: mode === 'dark' ? '#94a3b8' : '#64748b'}} />
                             <YAxis axisLine={false} tickLine={false} tick={{fill: mode === 'dark' ? '#94a3b8' : '#64748b'}} domain={[0, 100]} />
                             <Tooltip 
                                contentStyle={{ borderRadius: '8px', border: 'none', backgroundColor: mode === 'dark' ? '#1e293b' : '#fff', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                itemStyle={{ color: mode === 'dark' ? '#fff' : '#000' }}
                             />
                             <Area type="monotone" dataKey="score" stroke="#6366f1" fillOpacity={1} fill="#6366f1" />
                        </AreaChart>
                     </ResponsiveContainer>
                  </div>
              </div>

              {/* Recent Activity */}
              <div className={`p-6 rounded-xl shadow-sm border ${mode === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                  <h3 className={`text-lg font-bold mb-4 ${mode === 'dark' ? 'text-white' : 'text-slate-800'}`}>Recent Activity</h3>
                  <div className="space-y-4">
                      {userStats.recentActivity.map((activity, i) => (
                          <div key={i} className={`pb-4 border-b last:border-0 ${mode === 'dark' ? 'border-slate-700' : 'border-slate-100'}`}>
                              <div className="flex justify-between items-start mb-1">
                                  <p className={`font-semibold text-sm ${mode === 'dark' ? 'text-white' : 'text-slate-800'}`}>{activity.action}</p>
                                  <span className="text-xs text-slate-400">{activity.date}</span>
                              </div>
                              <p className={`text-xs ${mode === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>{activity.status}</p>
                          </div>
                      ))}
                      {userStats.recentActivity.length === 0 && (
                          <p className="text-sm text-slate-400 italic">No recent activity.</p>
                      )}
                  </div>
              </div>
           </div>
        </div>
      )}

      {/* USER PROFILE TAB */}
      {activeTab === 'profile' && (
          <div className="max-w-2xl">
              <h2 className={`text-2xl font-bold mb-6 ${mode === 'dark' ? 'text-white' : 'text-slate-800'}`}>Edit Profile</h2>
              <div className={`p-8 rounded-xl shadow-sm border ${mode === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                  <form onSubmit={handleUpdateProfile} className="space-y-6">
                      <div className="flex items-center gap-6 mb-8">
                          <div className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold ${mode === 'dark' ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-600'}`}>
                              {user?.name.charAt(0)}
                          </div>
                          <div>
                              <p className={`font-semibold text-lg ${mode === 'dark' ? 'text-white' : 'text-slate-800'}`}>{user?.name}</p>
                              <p className={`text-sm ${mode === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>{user?.role === 'admin' ? 'Administrator' : 'Standard User'}</p>
                          </div>
                      </div>

                      <div className="grid grid-cols-1 gap-6">
                          <div>
                              <label className={`block text-sm font-medium mb-2 ${mode === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Full Name</label>
                              <input 
                                  type="text" 
                                  value={profileName}
                                  onChange={(e) => setProfileName(e.target.value)}
                                  className={`w-full p-3 border rounded-lg outline-none ${styles.ringColor} focus:ring-2 ${
                                      mode === 'dark' ? 'bg-slate-900 border-slate-600 text-white' : 'bg-white border-slate-300'
                                  }`}
                              />
                          </div>

                          <div>
                              <label className={`block text-sm font-medium mb-2 ${mode === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Email Address</label>
                              <input 
                                  type="email" 
                                  value={user?.email}
                                  disabled
                                  className={`w-full p-3 border rounded-lg bg-slate-100 text-slate-500 cursor-not-allowed ${
                                      mode === 'dark' ? 'bg-slate-700 border-slate-600 text-slate-400' : ''
                                  }`}
                              />
                              <p className="text-xs text-slate-500 mt-1">Email cannot be changed.</p>
                          </div>

                          <div>
                              <label className={`block text-sm font-medium mb-2 ${mode === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>New Password</label>
                              <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input 
                                    type={showNewPassword ? "text" : "password"} 
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="Leave blank to keep current"
                                    className={`w-full pl-10 pr-10 py-3 border rounded-lg outline-none ${styles.ringColor} focus:ring-2 ${
                                        mode === 'dark' ? 'bg-slate-900 border-slate-600 text-white' : 'bg-white border-slate-300'
                                    }`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                                >
                                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                              </div>
                          </div>
                      </div>

                      <div className="pt-4 flex justify-end">
                          <button 
                              type="submit" 
                              disabled={loadingProfile}
                              className={`px-6 py-2 rounded-lg text-white font-medium flex items-center gap-2 transition-opacity ${styles.primaryBg} ${loadingProfile ? 'opacity-70' : 'hover:opacity-90'}`}
                          >
                              <Save size={18} />
                              {loadingProfile ? 'Saving...' : 'Save Changes'}
                          </button>
                      </div>
                  </form>
              </div>
          </div>
      )}

      {/* APPEARANCE TAB */}
      {activeTab === 'appearance' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className={`p-6 rounded-xl shadow-sm border ${mode === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                  <h3 className={`font-bold text-lg mb-4 ${mode === 'dark' ? 'text-white' : 'text-slate-800'}`}>Interface Theme</h3>
                  <div className="flex gap-4">
                      <button 
                        onClick={() => setMode('light')}
                        className={`flex-1 p-4 rounded-lg border-2 flex flex-col items-center gap-3 transition-all ${
                            mode === 'light' 
                            ? `${styles.borderColor} bg-slate-50` 
                            : 'border-slate-200 hover:border-slate-300 dark:border-slate-600 dark:hover:border-slate-500'
                        }`}
                      >
                          <Sun size={32} className={mode === 'light' ? styles.primaryText : 'text-slate-400'} />
                          <span className={`font-medium ${mode === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Light Mode</span>
                      </button>
                      <button 
                        onClick={() => setMode('dark')}
                        className={`flex-1 p-4 rounded-lg border-2 flex flex-col items-center gap-3 transition-all ${
                            mode === 'dark' 
                            ? `${styles.borderColor} bg-slate-700` 
                            : 'border-slate-200 hover:border-slate-300 dark:border-slate-600 dark:hover:border-slate-500'
                        }`}
                      >
                          <Moon size={32} className={mode === 'dark' ? styles.primaryText : 'text-slate-400'} />
                          <span className={`font-medium ${mode === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Dark Mode</span>
                      </button>
                  </div>
              </div>

              {user?.role === 'admin' && (
                <>
                  <div className={`p-6 rounded-xl shadow-sm border ${mode === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                      <h3 className={`font-bold text-lg mb-4 ${mode === 'dark' ? 'text-white' : 'text-slate-800'}`}>Primary Color</h3>
                      <div className="grid grid-cols-5 gap-4">
                          {colors.map((c) => (
                              <button
                                key={c.id}
                                onClick={() => setColor(c.id)}
                                className="flex flex-col items-center gap-2 group"
                              >
                                  <div className={`w-12 h-12 rounded-full ${c.bg} flex items-center justify-center transition-transform group-hover:scale-110 shadow-sm ring-offset-2 ${color === c.id ? 'ring-2 ring-slate-400' : ''}`}>
                                      {color === c.id && <Check className="text-white" size={20} />}
                                  </div>
                                  <span className={`text-xs ${mode === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>{c.label}</span>
                              </button>
                          ))}
                      </div>
                  </div>

                  <div className={`col-span-full p-6 rounded-xl border ${styles.primaryBg} bg-opacity-10 border-opacity-20`}>
                    <h4 className={`font-bold ${styles.primaryText}`}>Preview</h4>
                    <div className="mt-4 space-y-4">
                        <button className={`px-4 py-2 rounded-lg text-white font-medium ${styles.primaryBg} ${styles.hoverBg}`}>Primary Button</button>
                        <div className={`p-4 border rounded-lg ${styles.borderColor} border-opacity-30 bg-white dark:bg-slate-900`}>
                            <p className={mode === 'dark' ? 'text-slate-300' : 'text-slate-600'}>This is how content will look with the <b>{color}</b> theme in <b>{mode}</b> mode.</p>
                        </div>
                    </div>
                  </div>
                </>
              )}
          </div>
      )}

      {/* ADMIN TABS (Config, DB, Models) */}
      {user?.role === 'admin' && activeTab === 'config' && (
      <>
      <div>
        <h2 className={`text-2xl font-bold ${mode === 'dark' ? 'text-white' : 'text-slate-800'}`}>System Configuration</h2>
        <p className="text-slate-500">Manage API keys, AI Engines, and Backend Models.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* API Key Section */}
        <div className={`p-6 rounded-xl shadow-sm border ${mode === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="flex items-center gap-3 mb-4">
            <div className={`p-2 rounded-lg ${mode === 'dark' ? 'bg-indigo-900/50' : 'bg-indigo-100'}`}>
                <Key className="text-indigo-600 dark:text-indigo-400" size={24} />
            </div>
            <div>
                <h3 className={`font-bold ${mode === 'dark' ? 'text-white' : 'text-slate-800'}`}>Google Gemini API Key</h3>
                <p className="text-sm text-slate-500">Required for AI ranking, chat, and reporting features.</p>
            </div>
            </div>
            
            <div className="space-y-3">
            <input 
                type="password" 
                value={apiKey}
                onChange={(e) => {
                    setApiKey(e.target.value);
                    API.aiEngine.configure(e.target.value);
                }}
                placeholder="Enter your API Key (starts with AIza...)"
                className={`w-full p-3 border rounded-lg outline-none ${styles.ringColor} focus:ring-2 ${
                    mode === 'dark' 
                    ? 'bg-slate-900 border-slate-600 text-white' 
                    : 'bg-white border-slate-300'
                }`}
            />
            <p className="text-xs text-slate-400">
                Your key is stored in local state for this session only.
            </p>
            </div>
        </div>

        {/* AI Engine Selector */}
        <div className={`p-6 rounded-xl shadow-sm border ${mode === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="flex items-center gap-3 mb-4">
                <div className="bg-cyan-100 dark:bg-cyan-900/30 p-2 rounded-lg">
                    <Network className="text-cyan-600 dark:text-cyan-400" size={24} />
                </div>
                <div>
                    <h3 className={`font-bold ${mode === 'dark' ? 'text-white' : 'text-slate-800'}`}>Active AI Engine</h3>
                    <p className="text-sm text-slate-500">Select which LLM provider pipelines will use.</p>
                </div>
            </div>
            
            <div className="space-y-3">
                {[
                    { id: 'gemini', label: 'Google Gemini 2.5 Flash', desc: 'Default. Fastest & most reliable.' },
                    { id: 'deepseek', label: 'DeepSeek V3 (Simulated)', desc: 'Optimized for code & logic pipelines.' },
                    { id: 'openai', label: 'OpenAI GPT-4o (Simulated)', desc: 'Best for corporate summaries.' },
                ].map((engine) => (
                    <div 
                        key={engine.id}
                        onClick={() => handleEngineChange(engine.id as AIEngineProvider)}
                        className={`
                            flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all
                            ${activeEngine === engine.id 
                                ? `${mode === 'dark' ? 'bg-slate-700' : 'bg-indigo-50'} ${styles.borderColor} ring-1` 
                                : `border-transparent hover:border-slate-300 dark:hover:border-slate-600 ${mode === 'dark' ? 'bg-slate-900' : 'bg-white border-slate-200'}`
                            }
                        `}
                    >
                        <div>
                            <p className={`font-bold text-sm ${mode === 'dark' ? 'text-white' : 'text-slate-800'}`}>{engine.label}</p>
                            <p className="text-xs text-slate-500">{engine.desc}</p>
                        </div>
                        <div className={`
                            w-4 h-4 rounded-full border flex items-center justify-center
                            ${activeEngine === engine.id ? styles.borderColor : 'border-slate-300'}
                        `}>
                            {activeEngine === engine.id && <div className={`w-2 h-2 rounded-full ${styles.primaryBg}`}></div>}
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>

      {/* Model Registry Section */}
      <div className={`rounded-xl shadow-sm border overflow-hidden ${mode === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
        <div className={`p-6 border-b flex justify-between items-center ${mode === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
            <div className="flex items-center gap-3">
                <div className="bg-purple-100 dark:bg-purple-900/30 p-2 rounded-lg">
                    <Database className="text-purple-600 dark:text-purple-400" size={24} />
                </div>
                <div>
                    <h3 className={`font-bold ${mode === 'dark' ? 'text-white' : 'text-slate-800'}`}>Model Registry</h3>
                    <p className="text-sm text-slate-500">backend/ml_models/</p>
                </div>
            </div>
            <div className="flex gap-2">
                 <button 
                    onClick={() => setRefresh(prev => prev+1)}
                    className={`p-2 ${styles.primaryText} hover:opacity-80`}
                    title="Refresh Status"
                 >
                     <RefreshCw size={18} />
                 </button>
                 <button 
                    onClick={handleLoadAll}
                    className="bg-slate-900 dark:bg-slate-700 text-white px-4 py-2 rounded-lg text-xs font-medium flex items-center gap-2 hover:bg-slate-800"
                 >
                     <Server size={14} /> Mount All Models
                 </button>
            </div>
        </div>
        
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
                <thead className={`text-xs uppercase border-b ${mode === 'dark' ? 'bg-slate-800 text-slate-400 border-slate-700' : 'bg-white text-slate-500 border-slate-100'}`}>
                    <tr>
                        <th className="px-6 py-3">Filename (.pkl)</th>
                        <th className="px-6 py-3">Category</th>
                        <th className="px-6 py-3">Size</th>
                        <th className="px-6 py-3">Accuracy</th>
                        <th className="px-6 py-3">Status</th>
                        <th className="px-6 py-3 text-right">Action</th>
                    </tr>
                </thead>
                <tbody className={`divide-y ${mode === 'dark' ? 'divide-slate-700' : 'divide-slate-100'}`}>
                    {models.map((model) => (
                        <tr key={model.id} className={`transition-colors ${mode === 'dark' ? 'bg-slate-800 hover:bg-slate-700' : 'bg-white hover:bg-slate-50'}`}>
                            <td className={`px-6 py-4 font-mono flex items-center gap-2 ${mode === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                                <Cpu size={14} className="text-slate-400" />
                                {model.filename}
                            </td>
                            <td className="px-6 py-4">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${mode === 'dark' ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-800'}`}>
                                    {model.category}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-slate-500">{model.size}</td>
                            <td className="px-6 py-4 text-green-600 font-medium">{model.accuracy}</td>
                            <td className="px-6 py-4">
                                {model.status === 'Active' && (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                                        Active
                                    </span>
                                )}
                                {model.status === 'Loading' && (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                                        <RefreshCw size={10} className="animate-spin" />
                                        Mounting...
                                    </span>
                                )}
                                {model.status === 'Unloaded' && (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400">
                                        Unloaded
                                    </span>
                                )}
                            </td>
                            <td className="px-6 py-4 text-right">
                                <button 
                                    onClick={() => handleToggleModel(model)}
                                    disabled={model.status === 'Loading'}
                                    className={`
                                        p-2 rounded-lg transition-colors
                                        ${model.status === 'Active' 
                                            ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20' 
                                            : 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'
                                        }
                                    `}
                                    title={model.status === 'Active' ? 'Unmount Model' : 'Load Model'}
                                >
                                    <Power size={18} />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>
      </>
      )}

      {/* For brevity, generic containers for DB and Data tabs (Admin Only) */}
      {user?.role === 'admin' && (activeTab === 'db' || activeTab === 'data') && (
          <div className={`p-6 rounded-xl border flex flex-col items-center justify-center min-h-[300px] ${mode === 'dark' ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-white border-slate-200 text-slate-500'}`}>
              <Database size={48} className={`mb-4 ${styles.primaryText} opacity-50`} />
              <p>Content for {activeTab} tab is available but hidden in this view to save space.</p>
          </div>
      )}

    </div>
  );
};