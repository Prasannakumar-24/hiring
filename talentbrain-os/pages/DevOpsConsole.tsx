
import React, { useState, useEffect, useRef } from 'react';
import { Server } from '../services/server';
import { TestSuite, SystemMetric } from '../types';
import { LogEntry } from '../services/loggerService';
import { 
  Terminal, 
  Play, 
  CheckCircle, 
  XCircle, 
  Server as ServerIcon, 
  Activity, 
  Code, 
  Container, 
  GitBranch, 
  Cpu,
  Clock,
  Box,
  ScrollText
} from 'lucide-react';

export const DevOpsConsole: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'tests' | 'infra' | 'metrics' | 'logs'>('tests');
  const [tests, setTests] = useState<TestSuite[]>([]);
  const [runningTestId, setRunningTestId] = useState<string | null>(null);
  const [selectedTest, setSelectedTest] = useState<TestSuite | null>(null);
  const [metrics, setMetrics] = useState<SystemMetric[]>([]);
  const [systemLogs, setSystemLogs] = useState<LogEntry[]>([]);
  
  const logsEndRef = useRef<HTMLDivElement>(null);

  const infraConfigs = Server.ops.getInfraConfigs();

  useEffect(() => {
    setTests(Server.ops.getTestSuites());
    
    // Metrics polling
    const interval = setInterval(() => {
      setMetrics(Server.ops.getMetrics());
    }, 2000);

    // Initial Logs
    setSystemLogs(Server.logger.getLogs());

    // Subscribe to live logs
    const unsubscribe = Server.logger.subscribe((log: LogEntry) => {
      setSystemLogs(prev => [log, ...prev]);
    });

    return () => {
      clearInterval(interval);
      unsubscribe();
    };
  }, []);

  const handleRunTest = async (test: TestSuite) => {
    setRunningTestId(test.id);
    Server.logger.log('INFO', 'TestRunner', `Starting test suite: ${test.name}`);
    try {
      const result = await Server.ops.runTest(test.id);
      setTests(prev => prev.map(t => t.id === test.id ? result : t));
      if (selectedTest?.id === test.id) setSelectedTest(result);
      
      if (result.status === 'Passed') {
        Server.logger.log('SUCCESS', 'TestRunner', `Test passed: ${test.name}`);
      } else {
        Server.logger.log('ERROR', 'TestRunner', `Test failed: ${test.name}`);
      }
    } catch (e: any) {
      console.error(e);
      Server.logger.log('ERROR', 'TestRunner', `Execution error: ${e.message}`);
    } finally {
      setRunningTestId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Terminal className="text-slate-600" /> DevOps Console
          </h2>
          <p className="text-slate-500">CI/CD Pipelines, Test Runner, and Infrastructure Management</p>
        </div>
        
        <div className="flex bg-white p-1 rounded-lg border border-slate-200 shadow-sm overflow-x-auto">
           {[
             { id: 'tests', label: 'Test Lab', icon: CheckCircle },
             { id: 'logs', label: 'System Logs', icon: ScrollText },
             { id: 'metrics', label: 'System Health', icon: Activity },
             { id: 'infra', label: 'Infrastructure', icon: Container },
           ].map((tab) => (
             <button
               key={tab.id}
               onClick={() => setActiveTab(tab.id as any)}
               className={`px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-all whitespace-nowrap ${
                 activeTab === tab.id ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'
               }`}
             >
               <tab.icon size={16} /> {tab.label}
             </button>
           ))}
        </div>
      </div>

      {activeTab === 'tests' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Test List */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
             <div className="p-4 bg-slate-50 border-b border-slate-200 font-medium text-slate-700">
               Test Suites
             </div>
             <div className="divide-y divide-slate-100">
               {tests.map(test => (
                 <div 
                   key={test.id} 
                   onClick={() => setSelectedTest(test)}
                   className={`p-4 hover:bg-slate-50 cursor-pointer flex items-center justify-between ${selectedTest?.id === test.id ? 'bg-indigo-50/50' : ''}`}
                 >
                   <div>
                     <p className="font-semibold text-slate-800 text-sm">{test.name}</p>
                     <p className="text-xs text-slate-500 font-mono">{test.filename}</p>
                   </div>
                   <div className="flex items-center gap-2">
                     {test.status === 'Passed' && <CheckCircle className="text-green-500" size={18} />}
                     {test.status === 'Failed' && <XCircle className="text-red-500" size={18} />}
                     {test.status === 'Running' && <Activity className="text-indigo-500 animate-spin" size={18} />}
                     {test.status === 'Idle' && <div className="w-2 h-2 rounded-full bg-slate-300"></div>}
                     
                     <button 
                       onClick={(e) => { e.stopPropagation(); handleRunTest(test); }}
                       disabled={runningTestId === test.id}
                       className="p-1 hover:bg-indigo-100 rounded text-indigo-600 disabled:opacity-50"
                     >
                       <Play size={16} />
                     </button>
                   </div>
                 </div>
               ))}
             </div>
          </div>

          {/* Test Details & Logs */}
          <div className="lg:col-span-2 bg-slate-900 rounded-xl shadow-sm border border-slate-700 overflow-hidden flex flex-col h-[500px]">
             {selectedTest ? (
               <>
                 <div className="p-4 bg-slate-800 border-b border-slate-700 flex justify-between items-center text-white">
                    <div className="flex items-center gap-2">
                      <Code size={16} className="text-blue-400" />
                      <span className="font-mono text-sm">{selectedTest.filename}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      selectedTest.status === 'Passed' ? 'bg-green-500/20 text-green-400' : 
                      selectedTest.status === 'Failed' ? 'bg-red-500/20 text-red-400' : 'bg-slate-600 text-slate-300'
                    }`}>
                      {selectedTest.status}
                    </span>
                 </div>
                 
                 <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {/* Source Code View */}
                    <div className="bg-black/30 p-4 rounded-lg">
                      <p className="text-xs text-slate-500 mb-2 font-bold uppercase">Source Code</p>
                      <pre className="text-xs font-mono text-slate-300 whitespace-pre-wrap">{selectedTest.code.trim()}</pre>
                    </div>

                    {/* Logs View */}
                    {selectedTest.logs.length > 0 && (
                      <div className="bg-black/50 p-4 rounded-lg font-mono text-xs">
                        <p className="text-xs text-slate-500 mb-2 font-bold uppercase">Execution Logs</p>
                        {selectedTest.logs.map((log, i) => (
                          <div key={i} className={`mb-1 ${log.includes('[Fail]') || log.includes('Error') ? 'text-red-400' : log.includes('[Pass]') ? 'text-green-400' : 'text-slate-400'}`}>
                            {log}
                          </div>
                        ))}
                      </div>
                    )}
                 </div>
               </>
             ) : (
               <div className="flex flex-col items-center justify-center h-full text-slate-500">
                 <Terminal size={48} className="mb-4 opacity-50" />
                 <p>Select a test suite to view code and execute.</p>
               </div>
             )}
          </div>
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="bg-slate-900 rounded-xl shadow-lg border border-slate-700 overflow-hidden flex flex-col h-[600px]">
          <div className="p-4 bg-slate-800 border-b border-slate-700 flex justify-between items-center">
             <h3 className="text-white font-mono font-bold flex items-center gap-2">
                <ScrollText size={16} className="text-green-400" /> /var/log/talentbrain.log
             </h3>
             <div className="flex items-center gap-3">
               <span className="flex items-center gap-1.5 text-xs text-slate-400">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  Live Stream
               </span>
               <button onClick={() => setSystemLogs([])} className="text-xs text-slate-400 hover:text-white underline">Clear</button>
             </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 font-mono text-xs space-y-1">
             {systemLogs.length === 0 && (
                <div className="text-slate-600 italic p-4 text-center">No logs generated yet. Perform actions to see logs.</div>
             )}
             {systemLogs.map((log) => (
               <div key={log.id} className="flex gap-3 hover:bg-white/5 p-0.5 rounded">
                  <span className="text-slate-500 shrink-0 select-none">{log.timestamp}</span>
                  <span className={`shrink-0 w-16 font-bold ${
                    log.level === 'INFO' ? 'text-blue-400' :
                    log.level === 'WARN' ? 'text-amber-400' :
                    log.level === 'ERROR' ? 'text-red-500' : 'text-green-400'
                  }`}>
                    {log.level}
                  </span>
                  <span className="text-purple-400 shrink-0 w-24 truncate" title={log.module}>[{log.module}]</span>
                  <span className="text-slate-300 break-all">{log.message}</span>
               </div>
             ))}
          </div>
        </div>
      )}

      {activeTab === 'infra' && (
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Object.entries(infraConfigs).map(([filename, content]) => (
              <div key={filename} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                     {filename.includes('docker') ? <Box size={16} className="text-blue-500" /> : <ServerIcon size={16} className="text-indigo-500" />}
                     <span className="font-mono text-sm font-semibold text-slate-700">{filename}</span>
                  </div>
                  <div className="text-xs text-slate-400">Read-Only</div>
                </div>
                <div className="p-4 bg-slate-900 overflow-x-auto">
                  <pre className="text-xs font-mono text-green-400 leading-relaxed">{content.trim()}</pre>
                </div>
              </div>
            ))}
         </div>
      )}

      {activeTab === 'metrics' && (
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {metrics.map((metric, i) => (
              <div key={i} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                 <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                      {metric.name.includes('CPU') ? <Cpu size={20} /> : metric.name.includes('Memory') ? <Box size={20} /> : <Clock size={20} />}
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      metric.value > 80 && metric.name !== 'Memory' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                    }`}>
                      {metric.status}
                    </span>
                 </div>
                 <h3 className="text-slate-500 text-sm font-medium">{metric.name}</h3>
                 <div className="mt-1 flex items-baseline gap-1">
                   <span className="text-2xl font-bold text-slate-800">{metric.value.toFixed(1)}</span>
                   <span className="text-sm text-slate-400">{metric.unit}</span>
                 </div>
                 
                 {/* Mini Sparkline Visualization */}
                 <div className="mt-4 flex items-end gap-1 h-10">
                    {metric.history.map((h, idx) => (
                      <div 
                        key={idx} 
                        className="flex-1 bg-indigo-100 rounded-sm" 
                        style={{ height: `${(h / (Math.max(...metric.history) * 1.2)) * 100}%` }}
                      ></div>
                    ))}
                 </div>
              </div>
            ))}
            
            <div className="md:col-span-2 lg:col-span-4 bg-slate-900 text-white p-6 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-4">
                   <div className="p-3 bg-green-500/20 rounded-full">
                      <GitBranch className="text-green-400" size={24} />
                   </div>
                   <div>
                     <h3 className="font-bold text-lg">Production Deployment Status</h3>
                     <p className="text-slate-400 text-sm">Last deployed: 14 mins ago (commit <span className="font-mono text-white">#a1b2c3</span>)</p>
                   </div>
                </div>
                <div className="flex gap-8">
                   <div className="text-center">
                      <p className="text-2xl font-bold">3/3</p>
                      <p className="text-xs text-slate-400 uppercase">Pods</p>
                   </div>
                   <div className="text-center">
                      <p className="text-2xl font-bold text-green-400">99.9%</p>
                      <p className="text-xs text-slate-400 uppercase">Uptime</p>
                   </div>
                </div>
            </div>
         </div>
      )}
    </div>
  );
};
