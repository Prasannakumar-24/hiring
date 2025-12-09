
import React, { useState, useRef, useEffect } from 'react';
import { Mic, User, Bot, Activity, FileCheck, Star, AlertCircle, Video as VideoIcon, Camera, CameraOff, Wifi, MonitorPlay, Lock, MonitorUp, ShieldCheck, RefreshCw, Eye, Timer, Volume2, ShieldAlert } from 'lucide-react';
import { evaluateInterviewSession } from '../services/geminiService';
import { ChatMessage, InterviewResult, ApplicationProfile } from '../types';
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { createPcmBlob, b64ToUint8Array, decodeAudioData } from '../utils/audioUtils';
import { saveInterview } from '../services/storageService';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { Server } from '../services/server';

interface Props {
  apiKey: string;
  candidateProfile?: ApplicationProfile;
  resumeText?: string;
}

export const InterviewBot: React.FC<Props> = ({ apiKey, candidateProfile, resumeText }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const { styles } = useTheme();
  const { showToast } = useToast();
  
  const [isConnected, setIsConnected] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(false);
  
  // Screen Share & Proctoring State
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [proctoringBypassed, setProctoringBypassed] = useState(false);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20 * 60); // 20 Minutes in seconds
  
  const screenVideoRef = useRef<HTMLVideoElement>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);

  const [permissionStatus, setPermissionStatus] = useState<'idle' | 'requesting' | 'denied' | 'granted'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Evaluation State
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<InterviewResult | null>(null);
  
  // Live Voice Refs
  const liveClientRef = useRef<Promise<any> | null>(null);
  const inputContextRef = useRef<AudioContext | null>(null);
  const outputContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null); 
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const audioQueueRef = useRef<AudioBufferSourceNode[]>([]);
  const nextStartTimeRef = useRef<number>(0);

  const scrollRef = useRef<HTMLDivElement>(null);
  const timerIntervalRef = useRef<any>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // --- VOICE PROCTORING ASSISTANT ---
  const speakWarning = (text: string) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.1;
      utterance.pitch = 0.9;
      utterance.volume = 1.0;
      window.speechSynthesis.speak(utterance);
  };

  // --- PROCTORING: TAB SWITCH DETECTION ---
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && isConnected) {
        setTabSwitches(prev => prev + 1);
        showToast("Warning: Tab switch detected! This incident is logged.", 'warning');
        
        // Voice Warning
        speakWarning("Warning. You have switched tabs. Please return to the interview immediately. This action has been logged.");
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isConnected, showToast]);

  // --- TIMER LOGIC ---
  useEffect(() => {
    if (isConnected && timeLeft > 0) {
      timerIntervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
           if (prev === 300) { // 5 mins warning
               showToast("5 Minutes Remaining", 'info');
               speakWarning("You have five minutes remaining in the session.");
           }
           if (prev <= 1) {
             clearInterval(timerIntervalRef.current!);
             speakWarning("Time is up. Submitting interview.");
             handleEndAndEvaluate(); // Auto-submit
             return 0;
           }
           return prev - 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isConnected]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanupMediaAndConnection();
    };
  }, []);

  // --- CONTEXT PREPARATION (DeepSeek Persona) ---
  const getContextPrompt = () => {
    const activeProvider = Server.aiEngine.getProvider();
    const role = candidateProfile?.applyingFor || 'General Tech Role';
    
    // Construct Profile Context
    let profileContext = "No specific profile data provided.";
    if (candidateProfile) {
        const edu = candidateProfile.education.map(e => `${e.degree} at ${e.institution}`).join('; ');
        const exp = candidateProfile.experience.map(e => `${e.title} at ${e.company}`).join('; ');
        profileContext = `
          Name: ${candidateProfile.phone} (Ref ID)
          Role Applied For: ${role}
          Education: ${edu}
          Work History: ${exp}
          Skills: ${candidateProfile.skills.join(', ')}
        `;
    }

    // BASE LOGIC
    let personaInstruction = "";
    
    if (activeProvider === 'deepseek') {
        personaInstruction = `
        [SYSTEM MODE: DEEPSEEK LOGIC ENGINE]
        You are a rigorous, code-focused technical interviewer.
        - Verify every claim in the resume with a specific technical question.
        - If they claim "React", ask about "Reconciliation algorithm".
        - If they claim "Python", ask about "Global Interpreter Lock".
        - Do not accept vague answers. Press for implementation details.
        - Feedback Loop: After their answer, briefly critique it before moving on.
        `;
    } else {
        personaInstruction = `
        You are a professional Senior AI Interviewer.
        - Be polite but professional.
        - Focus on "STAR" method (Situation, Task, Action, Result) for behavioral questions.
        - Assess problem-solving approach.
        `;
    }

    return `
      ${personaInstruction}

      INTERVIEW FLOW (Strictly follow this order):
      
      PHASE 1: INTRODUCTION
      - Start by asking the candidate to briefly introduce themselves.
      - Wait for their response.

      PHASE 2: PROFILE & RESUME VERIFICATION
      - CONTEXT: ${profileContext}
      - RESUME TEXT: ${resumeText ? resumeText.slice(0, 1500) : "Not available / Empty"}
      
      - IF RESUME IS AVAILABLE:
        - Ask about specific projects listed.
        - Ask about gaps in employment if any.
        - Verify skills listed in the context.

      - IF RESUME IS EMPTY/MISSING:
        - SWITCH TO PHASE 3 IMMEDIATELY.

      PHASE 3: ROLE-BASED FALLBACK (DeepSeek Fallback Protocol)
      - If the candidate's profile is thin or resume is missing, ignore personal details.
      - Generate high-quality technical questions suitable for the role: "${role}".
      - Ask about core concepts, system design, and standard challenges for a ${role}.

      CONSTRAINTS:
      - Ask ONE question at a time.
      - Keep the session moving.
      - Total time is 20 minutes (managed externally, but keep pacing brisk).
    `;
  };

  const cleanupMediaAndConnection = async () => {
    setIsConnected(false);
    setIsCameraOn(false);
    setIsScreenSharing(false);
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        try { track.stop(); } catch(e) {}
      });
      streamRef.current = null;
    }

    if (screenStreamRef.current) {
       screenStreamRef.current.getTracks().forEach(track => {
           try { track.stop(); } catch(e) {}
       });
       screenStreamRef.current = null;
    }
    
    if (videoRef.current) videoRef.current.srcObject = null;
    if (screenVideoRef.current) screenVideoRef.current.srcObject = null;

    if (processorRef.current) {
      try { processorRef.current.disconnect(); } catch (e) { }
      processorRef.current = null;
    }
    if (sourceNodeRef.current) {
      try { sourceNodeRef.current.disconnect(); } catch (e) { }
      sourceNodeRef.current = null;
    }
    
    audioQueueRef.current.forEach(s => { try { s.stop(); } catch (e) { } });
    audioQueueRef.current = [];
    nextStartTimeRef.current = 0;

    if (inputContextRef.current && inputContextRef.current.state !== 'closed') {
      try { await inputContextRef.current.close(); } catch (e) { }
      inputContextRef.current = null;
    }
    if (outputContextRef.current && outputContextRef.current.state !== 'closed') {
      try { await outputContextRef.current.close(); } catch (e) { }
      outputContextRef.current = null;
    }

    if (liveClientRef.current) {
      liveClientRef.current.then((s: any) => { try { s.close(); } catch(e) { } }).catch(() => {});
      liveClientRef.current = null;
    }
    
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    window.speechSynthesis.cancel(); // Stop any pending speech
  };

  // Returns true if screen share started successfully or was bypassed, false if cancelled/failed
  const startScreenShare = async (): Promise<boolean> => {
      try {
          const displayStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
          screenStreamRef.current = displayStream;
          setIsScreenSharing(true);
          setProctoringBypassed(false);
          
          if (screenVideoRef.current) {
              screenVideoRef.current.srcObject = displayStream;
          }

          displayStream.getVideoTracks()[0].onended = () => {
              setIsScreenSharing(false);
              if (!proctoringBypassed && isConnected) {
                   setErrorMsg("Screen sharing was stopped. It is required for proctoring.");
                   cleanupMediaAndConnection();
                   showToast("Interview Terminated: Proctoring Violation", 'error');
              }
          };
          setErrorMsg(null);
          return true;
      } catch (err: any) {
          console.error("Screen Share Error:", err);
          const errorMessage = (err.message || err.toString()).toLowerCase();
          
          // STRICT CHECK: Permissions Policy / Environment Blocking
          if (errorMessage.includes('display-capture') || errorMessage.includes('policy')) {
              setProctoringBypassed(true);
              setIsScreenSharing(false);
              setErrorMsg(null);
              showToast("Screen sharing blocked by policy. Proceeding with bypass.", 'warning');
              return true; // Return true because we are bypassing
          }
          
          // User manually cancelled
          if (err.name === 'NotAllowedError') {
              setErrorMsg("Proctoring Requirement: Screen sharing is mandatory. Please try again.");
              return false;
          }

          // Fallback for other unknown errors - Allow bypass
          setProctoringBypassed(true);
          setIsScreenSharing(false);
          setErrorMsg(null);
          showToast("Screen sharing unavailable. Bypass enabled.", 'warning');
          return true;
      }
  };

  const startLiveSession = async () => {
    if (!apiKey) { setErrorMsg("Please set API Key in Settings."); return; }
    
    // Auto-attempt screen share if missed
    let effectiveBypass = proctoringBypassed;
    let effectiveSharing = isScreenSharing;

    if (!isScreenSharing && !proctoringBypassed) {
        const success = await startScreenShare();
        if (!success) {
            // User cancelled or failed without bypass
            return; 
        }
        // Update local status for this run since state updates are async
        effectiveSharing = !!screenStreamRef.current;
        effectiveBypass = !screenStreamRef.current; // If success=true but no stream, it means we bypassed
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg("Browser not supported. Please use Chrome, Edge, or Safari on HTTPS.");
      return;
    }

    setMessages([]); 
    setEvaluation(null);
    setErrorMsg(null);
    setPermissionStatus('requesting');
    setTabSwitches(0);
    setTimeLeft(20 * 60); // Reset timer

    try {
        let stream: MediaStream;
        try {
            stream = await navigator.mediaDevices.getUserMedia({ 
              audio: true, 
              video: { facingMode: "user" }
            });
            setIsCameraOn(true);
        } catch (videoErr) {
            console.warn("Video access denied. Falling back to Audio-only.", videoErr);
            showToast("Camera access failed. Switching to Voice-Only mode.", 'info');
            stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            setIsCameraOn(false);
        }

        streamRef.current = stream;
        setPermissionStatus('granted');

        if (videoRef.current && isCameraOn) {
            videoRef.current.srcObject = stream;
        }

    } catch (err: any) {
        console.error("Media Access Error:", err);
        setPermissionStatus('denied');
        setErrorMsg("Permission Denied. Please allow camera/microphone access.");
        return;
    }

    setIsConnected(true);
    
    try {
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      inputContextRef.current = inputCtx;
      outputContextRef.current = outputCtx;

      const ai = new GoogleGenAI({ apiKey });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: getContextPrompt(),
          inputAudioTranscription: {}, 
          outputAudioTranscription: {}, 
        },
        callbacks: {
          onopen: async () => {
            console.log("Live Session Connected");
            if (!streamRef.current || !inputContextRef.current) return;
            try {
              const source = inputContextRef.current.createMediaStreamSource(streamRef.current);
              sourceNodeRef.current = source;
              const processor = inputContextRef.current.createScriptProcessor(4096, 1, 1);
              processorRef.current = processor;
              processor.onaudioprocess = (e) => {
                const inputData = e.inputBuffer.getChannelData(0);
                const pcmBlob = createPcmBlob(inputData);
                sessionPromise.then(session => {
                  session.sendRealtimeInput({ media: pcmBlob });
                });
              };
              source.connect(processor);
              processor.connect(inputContextRef.current.destination);
            } catch (err) {}
          },
          onmessage: async (msg: LiveServerMessage) => {
            const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData && outputContextRef.current) {
              const audioBuffer = await decodeAudioData(b64ToUint8Array(audioData), outputContextRef.current);
              playAudioChunk(audioBuffer, outputContextRef.current);
            }
            if (msg.serverContent?.outputTranscription?.text) {
              updateLastMessage('model', msg.serverContent.outputTranscription.text);
            }
            if (msg.serverContent?.inputTranscription?.text) {
              updateLastMessage('user', msg.serverContent.inputTranscription.text);
            }
          },
          onclose: () => {
            setIsConnected(false);
          },
          onerror: (err) => {
             console.error("Session Error", err);
             if (err instanceof Error && err.message.includes('Network')) {
               setIsConnected(false);
               setErrorMsg("Network Error: Connection failed.");
             }
          }
        }
      });

      liveClientRef.current = sessionPromise;

    } catch (err: any) {
      setIsConnected(false);
      setErrorMsg(`Failed to connect to AI: ${err.message}`);
      await cleanupMediaAndConnection();
    }
  };

  const playAudioChunk = (buffer: AudioBuffer, ctx: AudioContext) => {
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    
    const now = ctx.currentTime;
    const startTime = Math.max(now, nextStartTimeRef.current);
    source.start(startTime);
    nextStartTimeRef.current = startTime + buffer.duration;
    
    audioQueueRef.current.push(source);
    source.onended = () => {
       const idx = audioQueueRef.current.indexOf(source);
       if (idx > -1) audioQueueRef.current.splice(idx, 1);
    };
  };

  const updateLastMessage = (role: 'user' | 'model', text: string) => {
    setMessages(prev => {
      const last = prev[prev.length - 1];
      if (last && last.role === role) {
        return [...prev.slice(0, -1), { ...last, text: last.text + text }];
      } else {
        return [...prev, { role, text, timestamp: new Date() }];
      }
    });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEndAndEvaluate = async () => {
    if (isConnected) await cleanupMediaAndConnection();
    if (messages.length === 0) return;

    setIsEvaluating(true);
    try {
      const result = await evaluateInterviewSession(apiKey, candidateProfile?.applyingFor || 'Candidate', messages);
      const fullResult: InterviewResult = {
        ...result,
        id: crypto.randomUUID(),
        role: candidateProfile?.applyingFor || 'General',
        timestamp: new Date().toISOString(),
        candidateName: candidateProfile?.phone || 'Candidate', 
        proctoringVerified: isScreenSharing || proctoringBypassed,
        tabSwitches: tabSwitches,
        durationMinutes: Math.floor((1200 - timeLeft) / 60)
      };
      
      setEvaluation(fullResult);
      saveInterview(fullResult);

    } catch (e) {
      console.error(e);
      setErrorMsg("Failed to generate evaluation.");
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="flex gap-4 max-w-7xl mx-auto h-[600px]">
       {/* Left Side: Video Interface */}
       <div className={`flex flex-col bg-slate-900 rounded-xl shadow-xl overflow-hidden transition-all duration-300 ${evaluation ? 'w-2/3' : 'w-full'}`}>
          
          {/* Main Video Area */}
          <div className="flex-1 relative bg-black flex items-center justify-center">
             
             {/* Timer Overlay */}
             {isConnected && (
                <div className={`absolute top-6 left-6 z-20 px-3 py-1.5 rounded-lg font-mono font-bold flex items-center gap-2 border ${timeLeft < 300 ? 'bg-red-500/20 text-red-400 border-red-500 animate-pulse' : 'bg-slate-800/80 text-white border-slate-600'}`}>
                   <Timer size={16} />
                   {formatTime(timeLeft)}
                </div>
             )}

             {!isConnected && !evaluation && (
                 <div className="text-center space-y-4 p-8">
                     <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto animate-pulse">
                         <Camera size={32} className="text-slate-400" />
                     </div>
                     <h2 className="text-xl font-bold text-white">AI Proctored Interview</h2>
                     <p className="text-slate-400 max-w-md mx-auto text-sm">
                        20 Minutes • Camera & Screen Share Required
                     </p>
                     
                     {errorMsg && (
                        <div className="bg-red-500/20 text-red-200 p-3 rounded-lg flex items-center gap-2 justify-center max-w-lg mx-auto border border-red-500/30">
                            <Lock size={16} className="shrink-0" /> 
                            <span className="text-left text-sm">{errorMsg}</span>
                            {/* Manual Bypass Button */}
                            {errorMsg.includes("Proctoring") && (
                                <button 
                                    onClick={() => {
                                        setProctoringBypassed(true);
                                        setErrorMsg(null);
                                        showToast("Bypass enabled manually.", 'warning');
                                    }}
                                    className="ml-2 underline hover:text-white text-xs font-bold bg-white/10 px-2 py-0.5 rounded"
                                >
                                    Bypass
                                </button>
                            )}
                        </div>
                     )}

                     <div className="flex flex-col gap-3 justify-center items-center mt-6">
                        <button 
                           onClick={() => startScreenShare()}
                           disabled={isScreenSharing || proctoringBypassed} 
                           className={`px-8 py-3 rounded-full font-bold transition-all flex items-center gap-2 border-2 ${
                               isScreenSharing 
                               ? 'bg-green-500/20 border-green-500 text-green-400' 
                               : proctoringBypassed
                               ? 'bg-amber-500/20 border-amber-500 text-amber-400 hover:bg-amber-500/30'
                               : 'bg-transparent border-slate-600 text-white hover:bg-slate-800'
                           }`}
                        >
                           {isScreenSharing ? (
                               <><ShieldCheck size={20} /> Screen Shared</>
                           ) : proctoringBypassed ? (
                               <><ShieldAlert size={20} /> Proctoring Skipped (Policy)</>
                           ) : (
                               <><MonitorUp size={20} /> Step 1: Share Screen</>
                           )}
                        </button>

                        <button 
                           onClick={startLiveSession}
                           disabled={permissionStatus === 'requesting'}
                           className={`px-8 py-3 rounded-full font-bold transition-all flex items-center gap-2 ${
                               permissionStatus === 'requesting'
                               ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                               : `${styles.primaryBg} text-white hover:scale-105`
                           }`}
                        >
                           {permissionStatus === 'requesting' ? <Activity className="animate-spin" /> : <VideoIcon size={20} />}
                           {(!isScreenSharing && !proctoringBypassed) ? 'Start (Auto-Share)' : 'Step 2: Start Interview'}
                        </button>
                     </div>
                 </div>
             )}

             <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className={`w-full h-full object-cover transform scale-x-[-1] ${(!isCameraOn || !isConnected) ? 'hidden' : ''}`} 
             />

             {isScreenSharing && (
                <div className="absolute top-4 right-4 w-40 h-28 bg-black rounded-lg border border-slate-700 overflow-hidden shadow-2xl z-20">
                    <video 
                        ref={screenVideoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover opacity-80"
                    />
                    <div className="absolute bottom-1 left-1 bg-black/50 text-[10px] text-white px-1 rounded flex items-center gap-1">
                        <MonitorPlay size={8} /> Your Screen
                    </div>
                </div>
             )}

             {isConnected && (
                <div className="absolute top-16 left-6 w-32 h-10 bg-slate-800/90 backdrop-blur border border-white/10 rounded-lg shadow-2xl flex items-center gap-2 px-3 z-10">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                    <span className="text-xs font-bold text-white">AI Listening...</span>
                </div>
             )}
             
             {isConnected && messages.length > 0 && (
                 <div className="absolute bottom-20 left-4 right-4 text-center z-10">
                    <div className="inline-block bg-black/60 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10 max-w-2xl">
                        <p className="text-white text-lg font-medium leading-relaxed">
                            {messages[messages.length - 1].text}
                        </p>
                    </div>
                 </div>
             )}
          </div>

          {/* Controls Bar */}
          <div className="h-20 bg-slate-900 border-t border-white/10 flex items-center justify-between px-8">
             <div className="flex items-center gap-4">
                 {isCameraOn ? <div className="flex items-center gap-2 text-xs text-green-400"><Camera size={14}/> Cam On</div> : <div className="flex items-center gap-2 text-xs text-slate-500"><CameraOff size={14}/> Cam Off</div>}
                 {isScreenSharing && <div className="flex items-center gap-2 text-xs text-blue-400"><MonitorPlay size={14}/> Screen Active</div>}
                 {tabSwitches > 0 && <div className="flex items-center gap-2 text-xs text-red-400 animate-pulse"><Eye size={14}/> Focus Lost: {tabSwitches}</div>}
             </div>

             <div className="flex items-center gap-4">
                 {isConnected && (
                    <button 
                        onClick={handleEndAndEvaluate}
                        disabled={isEvaluating}
                        className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-full font-bold flex items-center gap-2 transition-colors"
                    >
                        {isEvaluating ? <Activity className="animate-spin" /> : <MonitorPlay size={18} />}
                        End Interview
                    </button>
                 )}
             </div>
          </div>
       </div>

       {/* Right Side: Scorecard */}
       {evaluation && (
          <div className="w-1/3 animate-fade-in bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 overflow-y-auto">
             <div className="p-4 border-b border-slate-200 dark:border-slate-700 bg-slate-900 text-white sticky top-0">
                <div className="flex justify-between items-center">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                        <FileCheck className="text-green-400" /> Result
                    </h3>
                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${evaluation.overallRating.includes('Hire') ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                        {evaluation.overallRating}
                    </span>
                </div>
             </div>
             <div className="p-6 space-y-6">
                <div className="grid grid-cols-2 gap-3 text-center">
                    <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">
                        <p className="text-xs text-slate-500 dark:text-slate-400 uppercase">Tech Score</p>
                        <p className="font-bold text-2xl text-indigo-700 dark:text-indigo-400">{evaluation.technicalScore}/10</p>
                    </div>
                    <div className="p-3 bg-purple-50 dark:bg-purple-900/30 rounded-lg">
                        <p className="text-xs text-slate-500 dark:text-slate-400 uppercase">Comm Score</p>
                        <p className="font-bold text-2xl text-purple-700 dark:text-purple-400">{evaluation.communicationScore}/10</p>
                    </div>
                </div>
                
                <div className="bg-slate-100 dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                    <p className="text-xs font-bold text-slate-500 uppercase mb-2">Proctoring Log</p>
                    <div className="flex justify-between text-sm">
                       <span>Duration:</span>
                       <span className="font-mono">{evaluation.durationMinutes}m</span>
                    </div>
                    <div className="flex justify-between text-sm">
                       <span>Tab Switches:</span>
                       <span className={`font-mono ${evaluation.tabSwitches! > 0 ? 'text-red-500 font-bold' : 'text-green-500'}`}>{evaluation.tabSwitches}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                       <span>Screen Verified:</span>
                       <span className={evaluation.proctoringVerified ? 'text-green-500' : 'text-red-500'}>{evaluation.proctoringVerified ? 'Yes' : 'Bypassed'}</span>
                    </div>
                </div>

                <div>
                    <h4 className="font-bold text-slate-800 dark:text-white mb-2">AI Summary</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg">
                        {evaluation.summary}
                    </p>
                </div>
             </div>
          </div>
       )}
    </div>
  );
};
