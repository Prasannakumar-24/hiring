
import React, { useState, useEffect } from 'react';
import { 
  User, 
  FileText, 
  Video, 
  CheckCircle, 
  Upload, 
  AlertCircle,
  Loader2,
  Calendar,
  Plus,
  Trash2,
  GraduationCap,
  Briefcase,
  Code,
  Award,
  Globe,
  Heart
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { InterviewBot } from './InterviewBot';
import { Server } from '../services/server';
import { extractTextFromFile } from '../utils/fileHelpers';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { Candidate, ApplicationProfile, Education, WorkExperience, Project } from '../types';
import { useLocation } from 'react-router-dom';
import { COUNTRIES, GLOBAL_JOB_ROLES, LANGUAGES, IT_SKILLS, DEGREES } from '../utils/constants';

interface Props {
  apiKey: string;
}

export const CandidatePortal: React.FC<Props> = ({ apiKey }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { styles } = useTheme();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  
  // --- APPLICATION PROFILE STATE ---
  const [profile, setProfile] = useState<ApplicationProfile>({
    phone: '',
    currentLocation: '',
    applyingFor: 'Frontend Developer',
    age: '',
    gender: '',
    summary: '',
    education: [{ degree: '', course: '', institution: '', startDate: '', endDate: '' }],
    experience: [{ title: '', company: '', startDate: '', endDate: '', current: false }],
    projects: [],
    skills: [],
    certifications: [],
    languages: [],
    hobbies: []
  });

  // Temporary state for inputs that add to arrays
  const [newSkill, setNewSkill] = useState('');
  const [newCert, setNewCert] = useState('');
  const [newLang, setNewLang] = useState('');
  const [newHobby, setNewHobby] = useState('');

  // Resume State
  const [resumeText, setResumeText] = useState('');
  const [fileName, setFileName] = useState('');

  // Status State
  const [status, setStatus] = useState<Candidate['status']>('New');
  const [score, setScore] = useState<number | null>(null);
  const [zoomLink, setZoomLink] = useState<string | null>(null);

  // Check for pre-filled role
  useEffect(() => {
    if (location.state && location.state.prefilledRole) {
        setProfile(prev => ({ ...prev, applyingFor: location.state.prefilledRole }));
    }
  }, [location.state]);

  // --- HELPER FUNCTIONS FOR ARRAYS ---
  
  const addEducation = () => {
    setProfile(prev => ({
      ...prev,
      education: [...prev.education, { degree: '', course: '', institution: '', startDate: '', endDate: '' }]
    }));
  };

  const removeEducation = (index: number) => {
    setProfile(prev => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index)
    }));
  };

  const updateEducation = (index: number, field: keyof Education, value: string) => {
    const updated = [...profile.education];
    updated[index] = { ...updated[index], [field]: value };
    setProfile(prev => ({ ...prev, education: updated }));
  };

  const addExperience = () => {
    setProfile(prev => ({
      ...prev,
      experience: [...prev.experience, { title: '', company: '', startDate: '', endDate: '', current: false }]
    }));
  };

  const removeExperience = (index: number) => {
    setProfile(prev => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index)
    }));
  };

  const updateExperience = (index: number, field: keyof WorkExperience, value: any) => {
    const updated = [...profile.experience];
    updated[index] = { ...updated[index], [field]: value };
    setProfile(prev => ({ ...prev, experience: updated }));
  };

  const addProject = () => {
    setProfile(prev => ({
      ...prev,
      projects: [...prev.projects, { title: '', summary: '' }]
    }));
  };

  const removeProject = (index: number) => {
    setProfile(prev => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index)
    }));
  };

  const updateProject = (index: number, field: keyof Project, value: string) => {
    const updated = [...profile.projects];
    updated[index] = { ...updated[index], [field]: value };
    setProfile(prev => ({ ...prev, projects: updated }));
  };

  const addSimpleItem = (listName: 'skills' | 'certifications' | 'languages' | 'hobbies', value: string, setter: (s: string) => void) => {
    if (value && !profile[listName].includes(value)) {
      setProfile(prev => ({ ...prev, [listName]: [...prev[listName], value] }));
      setter('');
    }
  };

  const removeSimpleItem = (listName: 'skills' | 'certifications' | 'languages' | 'hobbies', value: string) => {
    setProfile(prev => ({ ...prev, [listName]: prev[listName].filter(item => item !== value) }));
  };

  // --- SUBMISSION HANDLERS ---

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.phone || !profile.currentLocation) {
      showToast("Please complete mandatory personal fields", 'error');
      return;
    }
    setStep(2);
    window.scrollTo(0, 0);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      setFileName(file.name);
      try {
        const text = await extractTextFromFile(file);
        setResumeText(text);
        showToast("Resume parsed successfully", 'success');
      } catch (err) {
        showToast("Failed to read file", 'error');
      }
    }
  };

  const handleSubmitApplication = async () => {
    if (!apiKey) {
      showToast("System API Key missing", 'error');
      return;
    }
    setLoading(true);
    try {
      // Calculate basic experience years from profile if available
      let expYears = 0;
      if (profile.experience.length > 0) {
        const start = new Date(profile.experience[profile.experience.length - 1].startDate).getFullYear();
        const end = new Date().getFullYear();
        expYears = end - start;
      }

      // Analyze with AI
      const analysis = await Server.candidates.analyze(apiKey, resumeText || profile.summary, `Role: ${profile.applyingFor}.`);
      
      const newCandidate: Candidate = {
        id: user?.id || crypto.randomUUID(),
        name: user?.name || "Candidate",
        email: user?.email,
        score: analysis.matchScore,
        status: 'Interview',
        skills: [...profile.skills, ...analysis.keyStrengths],
        experienceYears: expYears,
        resumeText: resumeText || JSON.stringify(profile),
        analysis: analysis,
        dateAdded: new Date().toISOString(),
        profile: profile // Store the full structured profile
      };

      // Save to "DB"
      Server.candidates.save(newCandidate);
      
      setScore(analysis.matchScore);
      setStatus('Interview');
      setStep(3);
      showToast("Application submitted! Proceeding to Interview.", 'success');
    } catch (e: any) {
      showToast(e.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const checkStatus = () => {
    if (!user) return;
    const candidate = Server.candidates.get(user.id);
    if (candidate) {
      setStatus(candidate.status);
      setScore(candidate.score);
      setZoomLink(candidate.zoomLink || null);
    }
    if (candidate?.status === 'Zoom Scheduled' || candidate?.status === 'Offer' || candidate?.status === 'Rejected') {
      setStep(4);
    }
  };

  // --- RENDER HELPERS ---
  const InputClass = `w-full p-2 border rounded outline-none text-slate-900 bg-white border-slate-300 ${styles.ringColor} focus:ring-2 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder-slate-500`;
  const LabelClass = "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1";

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in p-6">
      
      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Welcome, {user?.name}</h1>
        <p className="text-slate-500 dark:text-slate-400">Complete your application for the <span className={`font-semibold ${styles.primaryText}`}>{profile.applyingFor}</span> position.</p>
        
        {/* Stepper */}
        <div className="flex items-center justify-between mt-8 relative">
          <div className="absolute left-0 top-1/2 w-full h-1 bg-slate-100 dark:bg-slate-700 -z-10"></div>
          {[
            { id: 1, label: 'Profile', icon: User },
            { id: 2, label: 'Resume', icon: FileText },
            { id: 3, label: 'AI Interview', icon: Video },
            { id: 4, label: 'Status', icon: CheckCircle },
          ].map((s) => (
            <div key={s.id} className="flex flex-col items-center gap-2 bg-white dark:bg-slate-800 px-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                step >= s.id ? `${styles.primaryBg} text-white` : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
              }`}>
                <s.icon size={20} />
              </div>
              <span className={`text-xs font-medium ${step >= s.id ? styles.primaryText : 'text-slate-400'}`}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* STEP 1: COMPREHENSIVE PROFILE */}
      {step === 1 && (
        <form onSubmit={handleDetailsSubmit} className="space-y-6">
          
          {/* 1. PERSONAL DETAILS */}
          <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
             <h2 className="text-xl font-bold mb-6 text-slate-800 dark:text-white flex items-center gap-2">
                <User className={styles.primaryText} size={24} /> Personal Details
             </h2>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 <div>
                    <label className={LabelClass}>Full Name</label>
                    <input disabled value={user?.name} className={`${InputClass} opacity-70 cursor-not-allowed`} />
                 </div>
                 <div>
                    <label className={LabelClass}>Email</label>
                    <input disabled value={user?.email} className={`${InputClass} opacity-70 cursor-not-allowed`} />
                 </div>
                 <div>
                    <label className={LabelClass}>Mobile Number <span className="text-red-500">*</span></label>
                    <input required value={profile.phone} onChange={e => setProfile({...profile, phone: e.target.value})} className={InputClass} placeholder="+91 98765 43210" />
                 </div>
                 <div>
                    <label className={LabelClass}>Age</label>
                    <input type="number" value={profile.age} onChange={e => setProfile({...profile, age: e.target.value})} className={InputClass} placeholder="25" />
                 </div>
                 <div>
                    <label className={LabelClass}>Gender</label>
                    <select value={profile.gender} onChange={e => setProfile({...profile, gender: e.target.value})} className={InputClass}>
                        <option value="">Select</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                    </select>
                 </div>
                 <div>
                    <label className={LabelClass}>Current Location <span className="text-red-500">*</span></label>
                    <select required value={profile.currentLocation} onChange={e => setProfile({...profile, currentLocation: e.target.value})} className={InputClass}>
                       <option value="">Select Country</option>
                       {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                 </div>
                 <div className="md:col-span-3">
                    <label className={LabelClass}>Professional Summary</label>
                    <textarea value={profile.summary} onChange={e => setProfile({...profile, summary: e.target.value})} className={`${InputClass} h-24 resize-none`} placeholder="Briefly describe your career goals and key achievements..." />
                 </div>
             </div>
          </div>

          {/* 2. EDUCATION */}
          <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
             <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                    <GraduationCap className={styles.primaryText} size={24} /> Education
                </h2>
                <button type="button" onClick={addEducation} className={`text-xs flex items-center gap-1 ${styles.primaryText} hover:underline`}>
                    <Plus size={14} /> Add Education
                </button>
             </div>
             <div className="space-y-6">
                 {profile.education.map((edu, idx) => (
                    <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 relative group">
                        <button type="button" onClick={() => removeEducation(idx)} className="absolute top-2 right-2 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Trash2 size={16} />
                        </button>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className={LabelClass}>Degree</label>
                                <input list={`degree-list-${idx}`} value={edu.degree} onChange={e => updateEducation(idx, 'degree', e.target.value)} className={InputClass} placeholder="e.g. B.Tech" />
                                <datalist id={`degree-list-${idx}`}>
                                    {DEGREES.map(d => <option key={d} value={d} />)}
                                </datalist>
                            </div>
                            <div>
                                <label className={LabelClass}>Course / Stream</label>
                                <input value={edu.course} onChange={e => updateEducation(idx, 'course', e.target.value)} className={InputClass} placeholder="e.g. Computer Science" />
                            </div>
                            <div>
                                <label className={LabelClass}>Institution / University</label>
                                <input value={edu.institution} onChange={e => updateEducation(idx, 'institution', e.target.value)} className={InputClass} placeholder="e.g. IIT Delhi" />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className={LabelClass}>Start Year</label>
                                    <input type="number" value={edu.startDate} onChange={e => updateEducation(idx, 'startDate', e.target.value)} className={InputClass} placeholder="YYYY" />
                                </div>
                                <div>
                                    <label className={LabelClass}>End Year</label>
                                    <input type="number" value={edu.endDate} onChange={e => updateEducation(idx, 'endDate', e.target.value)} className={InputClass} placeholder="YYYY" />
                                </div>
                            </div>
                        </div>
                    </div>
                 ))}
             </div>
          </div>

          {/* 3. WORK EXPERIENCE */}
          <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
             <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                    <Briefcase className={styles.primaryText} size={24} /> Work Experience
                </h2>
                <button type="button" onClick={addExperience} className={`text-xs flex items-center gap-1 ${styles.primaryText} hover:underline`}>
                    <Plus size={14} /> Add Experience
                </button>
             </div>
             {profile.experience.length === 0 && <p className="text-sm text-slate-500 italic">No experience added. Ideal for freshers.</p>}
             <div className="space-y-6">
                 {profile.experience.map((exp, idx) => (
                    <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 relative group">
                        <button type="button" onClick={() => removeExperience(idx)} className="absolute top-2 right-2 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Trash2 size={16} />
                        </button>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className={LabelClass}>Job Title</label>
                                <input value={exp.title} onChange={e => updateExperience(idx, 'title', e.target.value)} className={InputClass} placeholder="e.g. Senior Developer" />
                            </div>
                            <div>
                                <label className={LabelClass}>Company Name</label>
                                <input value={exp.company} onChange={e => updateExperience(idx, 'company', e.target.value)} className={InputClass} placeholder="e.g. Microsoft" />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className={LabelClass}>Start Date</label>
                                    <input type="month" value={exp.startDate} onChange={e => updateExperience(idx, 'startDate', e.target.value)} className={InputClass} />
                                </div>
                                <div>
                                    <label className={LabelClass}>End Date</label>
                                    <input type="month" disabled={exp.current} value={exp.endDate} onChange={e => updateExperience(idx, 'endDate', e.target.value)} className={`${InputClass} ${exp.current && 'opacity-50'}`} />
                                </div>
                            </div>
                            <div className="flex items-center pt-6">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={exp.current} onChange={e => updateExperience(idx, 'current', e.target.checked)} className="w-4 h-4 rounded accent-indigo-600" />
                                    <span className="text-sm text-slate-700 dark:text-slate-300">Currently Working Here</span>
                                </label>
                            </div>
                        </div>
                    </div>
                 ))}
             </div>
          </div>

          {/* 4. SKILLS & PROJECTS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
             <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                <h2 className="text-xl font-bold mb-6 text-slate-800 dark:text-white flex items-center gap-2">
                    <Code className={styles.primaryText} size={24} /> IT Skills
                </h2>
                <div className="flex gap-2 mb-4">
                    <input list="it-skills-list" value={newSkill} onChange={e => setNewSkill(e.target.value)} className={InputClass} placeholder="Add a skill (e.g. React)" />
                    <datalist id="it-skills-list">
                        {IT_SKILLS.map(s => <option key={s} value={s} />)}
                    </datalist>
                    <button type="button" onClick={() => addSimpleItem('skills', newSkill, setNewSkill)} className={`${styles.primaryBg} text-white px-4 rounded-lg`}>Add</button>
                </div>
                <div className="flex flex-wrap gap-2">
                    {profile.skills.map(s => (
                        <span key={s} className="px-3 py-1 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 rounded-full text-sm flex items-center gap-2 border border-indigo-100 dark:border-indigo-800">
                            {s} <button type="button" onClick={() => removeSimpleItem('skills', s)}><Trash2 size={12} className="hover:text-red-500"/></button>
                        </span>
                    ))}
                </div>
             </div>

             <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <Award className={styles.primaryText} size={24} /> Projects
                    </h2>
                    <button type="button" onClick={addProject} className={`text-xs flex items-center gap-1 ${styles.primaryText} hover:underline`}>
                        <Plus size={14} /> Add
                    </button>
                </div>
                <div className="space-y-4">
                    {profile.projects.map((p, idx) => (
                        <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-700 relative group">
                            <button type="button" onClick={() => removeProject(idx)} className="absolute top-2 right-2 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100">
                                <Trash2 size={14} />
                            </button>
                            <input value={p.title} onChange={e => updateProject(idx, 'title', e.target.value)} className="bg-transparent border-b border-slate-300 dark:border-slate-700 w-full mb-2 outline-none text-sm font-semibold" placeholder="Project Title" />
                            <textarea value={p.summary} onChange={e => updateProject(idx, 'summary', e.target.value)} className="w-full bg-transparent text-xs resize-none outline-none h-12" placeholder="Brief summary of the project..." />
                        </div>
                    ))}
                </div>
             </div>
          </div>

          {/* 5. EXTRAS */}
          <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
              <h2 className="text-xl font-bold mb-6 text-slate-800 dark:text-white flex items-center gap-2">Additional Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Languages */}
                  <div>
                      <label className={`${LabelClass} flex items-center gap-2`}><Globe size={16}/> Languages</label>
                      <div className="flex gap-2 mb-2">
                          <input list="lang-list" value={newLang} onChange={e => setNewLang(e.target.value)} className={InputClass} placeholder="Add Language" />
                          <datalist id="lang-list">{LANGUAGES.map(l => <option key={l} value={l} />)}</datalist>
                          <button type="button" onClick={() => addSimpleItem('languages', newLang, setNewLang)} className={`${styles.primaryBg} text-white px-3 rounded-lg`}>+</button>
                      </div>
                      <div className="flex flex-wrap gap-1">
                          {profile.languages.map(l => (
                              <span key={l} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-xs rounded flex items-center gap-1">
                                  {l} <button onClick={() => removeSimpleItem('languages', l)}>&times;</button>
                              </span>
                          ))}
                      </div>
                  </div>

                  {/* Certifications */}
                  <div>
                      <label className={`${LabelClass} flex items-center gap-2`}><Award size={16}/> Certifications</label>
                      <div className="flex gap-2 mb-2">
                          <input value={newCert} onChange={e => setNewCert(e.target.value)} className={InputClass} placeholder="Add Cert" />
                          <button type="button" onClick={() => addSimpleItem('certifications', newCert, setNewCert)} className={`${styles.primaryBg} text-white px-3 rounded-lg`}>+</button>
                      </div>
                      <div className="flex flex-wrap gap-1">
                          {profile.certifications.map(c => (
                              <span key={c} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-xs rounded flex items-center gap-1">
                                  {c} <button onClick={() => removeSimpleItem('certifications', c)}>&times;</button>
                              </span>
                          ))}
                      </div>
                  </div>

                  {/* Hobbies */}
                  <div>
                      <label className={`${LabelClass} flex items-center gap-2`}><Heart size={16}/> Hobbies</label>
                      <div className="flex gap-2 mb-2">
                          <input value={newHobby} onChange={e => setNewHobby(e.target.value)} className={InputClass} placeholder="Add Hobby" />
                          <button type="button" onClick={() => addSimpleItem('hobbies', newHobby, setNewHobby)} className={`${styles.primaryBg} text-white px-3 rounded-lg`}>+</button>
                      </div>
                      <div className="flex flex-wrap gap-1">
                          {profile.hobbies.map(h => (
                              <span key={h} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-xs rounded flex items-center gap-1">
                                  {h} <button onClick={() => removeSimpleItem('hobbies', h)}>&times;</button>
                              </span>
                          ))}
                      </div>
                  </div>
              </div>
          </div>

          <div className="flex justify-end pt-6">
             <button type="submit" className={`${styles.primaryBg} text-white px-8 py-3 rounded-xl hover:opacity-90 font-bold shadow-lg shadow-indigo-200 dark:shadow-none`}>
                 Save Profile & Continue
             </button>
          </div>
        </form>
      )}

      {/* STEP 2: RESUME */}
      {step === 2 && (
        <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 max-w-2xl mx-auto">
          <h2 className="text-xl font-bold mb-6 text-slate-800 dark:text-white">Upload Resume (Optional)</h2>
          <p className="text-sm text-slate-500 mb-6">You have filled out your profile, but you can also attach a PDF resume for our AI to analyze.</p>
          
          <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-10 text-center hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors relative">
            <input 
                type="file" 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                onChange={handleFileUpload}
            />
            <Upload className="mx-auto text-slate-400 mb-4" size={48} />
            <p className="text-slate-600 dark:text-slate-300 font-medium">Click or Drag & Drop PDF/TXT</p>
            <p className="text-xs text-slate-400 mt-2">Max size 5MB</p>
          </div>

          {fileName && (
            <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-lg flex items-center gap-2">
               <CheckCircle size={20} />
               <span className="font-medium">{fileName} uploaded successfully</span>
            </div>
          )}

          <div className="pt-6 flex justify-between">
             <button onClick={() => setStep(1)} className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-300">Back to Profile</button>
             <button 
                onClick={handleSubmitApplication}
                disabled={loading}
                className={`${styles.primaryBg} text-white px-6 py-2 rounded-lg hover:opacity-90 font-medium disabled:opacity-50 flex items-center gap-2`}
             >
                {loading && <Loader2 className="animate-spin" size={16} />}
                Submit & Start Interview
             </button>
          </div>
        </div>
      )}

      {/* STEP 3: INTERVIEW */}
      {step === 3 && (
        <div className="space-y-4">
           <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-100 dark:border-blue-900 flex justify-between items-center">
              <div className="flex items-center gap-2 text-blue-800 dark:text-blue-300">
                  <Video size={20} />
                  <span className="font-semibold">AI Screening in Progress</span>
              </div>
              <button onClick={() => setStep(4)} className="text-xs underline text-blue-600 dark:text-blue-400 hover:text-blue-800">
                Skip to Results (Debug)
              </button>
           </div>
           {/* Passed Profile Data for DeepSeek Context */}
           <InterviewBot apiKey={apiKey} candidateProfile={profile} resumeText={resumeText} />
        </div>
      )}

      {/* STEP 4: STATUS */}
      {step === 4 && (
        <div className="max-w-2xl mx-auto space-y-6">
           <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 text-center">
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Application Status</h2>
              <p className="text-slate-500 dark:text-slate-400 mb-6">Tracking ID: #{user?.id.slice(0,8)}</p>

              <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-slate-100 dark:bg-slate-700 mb-6 relative">
                 {status === 'Rejected' ? (
                     <AlertCircle size={48} className="text-red-500" />
                 ) : status === 'Zoom Scheduled' ? (
                     <Calendar size={48} className="text-purple-500" />
                 ) : (
                     <CheckCircle size={48} className="text-green-500" />
                 )}
              </div>

              <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">
                {status === 'New' && 'Application Received'}
                {status === 'Screening' && 'Under Review'}
                {status === 'Interview' && 'AI Interview Complete'}
                {status === 'Zoom Scheduled' && 'Final Round Invitation'}
                {status === 'Offer' && 'Offer Extended!'}
                {status === 'Rejected' && 'Application Update'}
              </h3>

              <div className="max-w-md mx-auto bg-slate-50 dark:bg-slate-900 p-4 rounded-lg text-sm text-slate-600 dark:text-slate-300">
                 {status === 'Zoom Scheduled' && zoomLink ? (
                     <div className="space-y-3">
                        <p className="font-semibold text-purple-700 dark:text-purple-400">Congratulations! You've passed the AI screening.</p>
                        <a href={zoomLink} target="_blank" rel="noreferrer" className="block w-full bg-purple-600 text-white py-2 rounded-lg font-bold hover:bg-purple-700">
                           Join Zoom Interview
                        </a>
                        <p className="text-xs">Scheduled for: Tomorrow, 10:00 AM EST</p>
                     </div>
                 ) : status === 'Rejected' ? (
                     <p>Thank you for your interest. Unfortunately, we have decided to move forward with other candidates at this time.</p>
                 ) : (
                     <div className="space-y-2">
                        <p>Your AI Interview score: <span className="font-bold text-slate-900 dark:text-white">{score}/100</span></p>
                        <p>Our team is reviewing your results. You will be notified of next steps.</p>
                        <button onClick={checkStatus} className="text-blue-600 dark:text-blue-400 underline text-xs mt-2">Refresh Status</button>
                     </div>
                 )}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
