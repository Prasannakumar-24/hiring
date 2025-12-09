
export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'SUCCESS';
  module: string;
  message: string;
}

const logs: LogEntry[] = [];
const listeners: ((log: LogEntry) => void)[] = [];

export const log = (level: LogEntry['level'], module: string, message: string) => {
  const entry: LogEntry = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString().split('T')[1].replace('Z', ''),
    level,
    module,
    message
  };
  
  logs.unshift(entry);
  if (logs.length > 1000) logs.pop(); // Keep last 1000 logs

  // Notify listeners (for real-time terminal updates)
  listeners.forEach(l => l(entry));
  
  // Console fallback
  console.log(`[${level}] [${module}] ${message}`);
  
  return entry;
};

export const getLogs = () => logs;

export const subscribeToLogs = (callback: (log: LogEntry) => void) => {
  listeners.push(callback);
  return () => {
    const idx = listeners.indexOf(callback);
    if (idx > -1) listeners.splice(idx, 1);
  };
};

export const clearLogs = () => {
  logs.length = 0;
};
