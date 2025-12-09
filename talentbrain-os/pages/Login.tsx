
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrainCircuit, Lock, Mail, ArrowRight, Loader2, UserCog, UserPlus, LogIn, User, AlertTriangle, Eye, EyeOff, RefreshCcw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { UserRole } from '../types';

export const Login: React.FC = () => {
  const [modeType, setModeType] = useState<'login' | 'register' | 'reset'>('login');
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  
  const [role, setRole] = useState<UserRole>('admin');
  const [loading, setLoading] = useState(false);
  
  const { login, register, resetPassword, isAuthenticated, user } = useAuth();
  const { styles, mode } = useTheme();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated && user) {
        if (user.role === 'admin') {
            navigate('/dashboard', { replace: true });
        } else {
            navigate('/portal', { replace: true });
        }
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    
    // Basic Validation
    if (!email) {
        setError("Email is required.");
        return;
    }

    if (modeType === 'login' && !password) {
        setError("Password is required.");
        return;
    }

    if (modeType === 'register') {
        if (!password || !name) {
             setError("All fields are required.");
             return;
        }
        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }
    }

    if (modeType === 'reset') {
        if (!password || !confirmPassword) {
            setError("Please enter and confirm your new password.");
            return;
        }
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }
    }
    
    setLoading(true);
    
    try {
        // Simulate network delay
        await new Promise(r => setTimeout(r, 800));

        if (modeType === 'register') {
            const user = await register(name, email, password, role);
            if (user.role === 'user') navigate('/portal');
            else navigate('/dashboard');
        } else if (modeType === 'login') {
            const user = await login(email, password, role);
            if (user.role === 'user') navigate('/portal');
            else navigate('/dashboard');
        } else if (modeType === 'reset') {
            await resetPassword(email, password);
            setSuccessMsg("Password reset successfully! Please log in.");
            setModeType('login');
            setPassword('');
            setConfirmPassword('');
        }
        
    } catch (err: any) {
        setError(err.message || "Operation failed.");
    } finally {
        setLoading(false);
    }
  };

  // Determine dynamic colors for the header/buttons
  const currentPrimaryBg = role === 'admin' ? styles.primaryBg : 'bg-blue-600';
  const currentPrimaryText = role === 'admin' ? styles.primaryText : 'text-blue-600';

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 transition-colors ${mode === 'dark' ? 'bg-slate-900' : 'bg-slate-100'}`}>
      <div className={`rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col ${mode === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
        <div className={`p-8 text-center transition-colors ${currentPrimaryBg}`}>
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/20 mb-4 backdrop-blur-sm">
            <BrainCircuit className="text-white w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">TalentBrain OS</h1>
          <p className="text-white/80 text-sm mt-2">
            {modeType === 'register' ? 'Create your account' : 
             modeType === 'reset' ? 'Reset your password' :
             (role === 'admin' ? 'Administrator Access' : 'User Portal')}
          </p>
        </div>
        
        <div className="p-8">
          {error && (
             <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-lg text-sm flex items-center gap-2">
                <AlertTriangle size={16} />
                {error}
             </div>
          )}

          {successMsg && (
             <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 rounded-lg text-sm flex items-center gap-2">
                <RefreshCcw size={16} />
                {successMsg}
             </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Role Toggle - Only show in Login/Register modes */}
            {modeType !== 'reset' && (
                <div className={`grid grid-cols-2 gap-2 p-1 rounded-lg mb-4 ${mode === 'dark' ? 'bg-slate-700' : 'bg-slate-100'}`}>
                    <button
                        type="button"
                        onClick={() => setRole('admin')}
                        className={`flex items-center justify-center gap-1 py-2 text-xs font-medium rounded-md transition-all ${
                            role === 'admin' 
                            ? `bg-white dark:bg-slate-600 shadow ${currentPrimaryText} dark:text-white` 
                            : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                        }`}
                    >
                        <UserCog size={14} /> Admin
                    </button>
                    <button
                        type="button"
                        onClick={() => setRole('user')}
                        className={`flex items-center justify-center gap-1 py-2 text-xs font-medium rounded-md transition-all ${
                            role === 'user' 
                            ? 'bg-white dark:bg-slate-600 shadow text-blue-600 dark:text-blue-300' 
                            : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                        }`}
                    >
                        <User size={14} /> User
                    </button>
                </div>
            )}

            {modeType === 'register' && (
                <div>
                  <label className={`block text-sm font-medium mb-2 ${mode === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="text" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg outline-none transition-all text-sm ${styles.ringColor} focus:ring-2 ${mode === 'dark' ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500' : 'bg-white border-slate-200 text-slate-900'}`}
                      placeholder="Jane Doe"
                      required={modeType === 'register'}
                    />
                  </div>
                </div>
            )}

            <div>
              <label className={`block text-sm font-medium mb-2 ${mode === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg outline-none transition-all text-sm ${styles.ringColor} focus:ring-2 ${mode === 'dark' ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500' : 'bg-white border-slate-200 text-slate-900'}`}
                  placeholder="user@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 ${mode === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                  {modeType === 'reset' ? 'New Password' : 'Password'}
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full pl-10 pr-10 py-3 border rounded-lg outline-none transition-all text-sm ${styles.ringColor} focus:ring-2 ${mode === 'dark' ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500' : 'bg-white border-slate-200 text-slate-900'}`}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {(modeType === 'register' || modeType === 'reset') && (
                <div>
                  <label className={`block text-sm font-medium mb-2 ${mode === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={`w-full pl-10 pr-10 py-3 border rounded-lg outline-none transition-all text-sm ${styles.ringColor} focus:ring-2 ${mode === 'dark' ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500' : 'bg-white border-slate-200 text-slate-900'}`}
                      placeholder="••••••••"
                      required
                    />
                     <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                      >
                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                  </div>
                </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className={`w-full text-white py-3 rounded-lg font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-70 ${currentPrimaryBg}`}
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : (
                <>
                  {modeType === 'register' ? 'Create Account' : 
                   modeType === 'reset' ? 'Reset Password' :
                   'Sign In'} <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Links Section */}
          <div className="mt-6 flex flex-col gap-3 text-center">
             {modeType === 'login' && (
                 <>
                    <button 
                        type="button"
                        onClick={() => {
                            setModeType('reset');
                            setError(null);
                            setSuccessMsg(null);
                        }}
                        className={`text-sm ${mode === 'dark' ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                        Forgot your password?
                    </button>

                    <button 
                        type="button"
                        onClick={() => {
                            setModeType('register');
                            setPassword('');
                            setConfirmPassword('');
                            setError(null);
                            setSuccessMsg(null);
                        }}
                        className={`text-sm font-medium hover:opacity-80 flex items-center justify-center gap-1 mx-auto ${currentPrimaryText} dark:text-indigo-400`}
                    >
                        <UserPlus size={16} /> New user? Create an account
                    </button>
                 </>
             )}

             {modeType === 'register' && (
                <button 
                    type="button"
                    onClick={() => {
                        setModeType('login');
                        setPassword('');
                        setConfirmPassword('');
                        setError(null);
                        setSuccessMsg(null);
                    }}
                    className={`text-sm font-medium hover:opacity-80 flex items-center justify-center gap-1 mx-auto ${currentPrimaryText} dark:text-indigo-400`}
                >
                    <LogIn size={16} /> Already have an account? Sign In
                </button>
             )}

             {modeType === 'reset' && (
                 <button 
                    type="button"
                    onClick={() => {
                        setModeType('login');
                        setPassword('');
                        setConfirmPassword('');
                        setError(null);
                        setSuccessMsg(null);
                    }}
                    className={`text-sm font-medium hover:opacity-80 flex items-center justify-center gap-1 mx-auto ${currentPrimaryText} dark:text-indigo-400`}
                >
                    <ArrowRight size={16} className="rotate-180" /> Back to Login
                </button>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};
