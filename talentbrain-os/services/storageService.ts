


import { Candidate, InterviewResult, RankingResult, User, UserStats } from '../types';

/**
 * Simulates a Database Service.
 * In a real backend (backend/app.py), this would connect to PostgreSQL/MongoDB.
 * Here, we use localStorage to persist data across reloads.
 */

const STORAGE_KEYS = {
  CANDIDATES: 'talentbrain_candidates',
  INTERVIEWS: 'talentbrain_interviews',
  RANKINGS: 'talentbrain_rankings',
  USERS: 'talentbrain_users'
};

// --- USERS (Auth) ---

// Helper to access raw stored users (including passwords)
const getRawUsers = (): any[] => {
  const data = localStorage.getItem(STORAGE_KEYS.USERS);
  return data ? JSON.parse(data) : [];
};

export const saveUser = (user: User, password?: string): void => {
  const users = getRawUsers();
  const index = users.findIndex(u => u.email === user.email);
  
  if (index >= 0) {
    // In a strict registration flow, we should NOT overwrite existing users via saveUser.
    // This function now assumes the caller has checked for existence if it's a new registration.
    // However, for profile updates, we might use updateUser instead.
    users[index] = { 
        ...user, 
        password: password || users[index].password 
    };
  } else {
    // New User
    users.push({ 
        ...user, 
        password: password
    });
  }
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
};

export const updateUser = (userId: string, updates: Partial<User>, newPassword?: string): User | null => {
  const users = getRawUsers();
  const index = users.findIndex(u => u.id === userId);
  
  if (index === -1) return null;

  const existing = users[index];
  
  // Update fields
  const updatedUser = {
      ...existing,
      ...updates,
      password: newPassword || existing.password
  };

  users[index] = updatedUser;
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

  // Return safe user object (no password)
  const { password, ...safeUser } = updatedUser;
  return safeUser as User;
};

export const resetPassword = (email: string, newPassword: string): boolean => {
  const users = getRawUsers();
  const index = users.findIndex(u => u.email === email);

  if (index === -1) return false;

  users[index].password = newPassword;
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  return true;
};

export const getUser = (email: string): User | undefined => {
  const rawUsers = getRawUsers();
  const found = rawUsers.find(u => u.email === email);
  if (!found) return undefined;
  
  // Return user without password
  const { password, ...userSafe } = found;
  return userSafe as User;
};

export const verifyCredentials = (email: string, passwordAttempt: string): User | null => {
    const rawUsers = getRawUsers();
    const found = rawUsers.find(u => u.email === email);
    
    if (!found) return null;
    
    // In a real app, we would use bcrypt.compare here.
    if (found.password === passwordAttempt) {
        const { password, ...userSafe } = found;
        return userSafe as User;
    }
    
    return null;
}

export const getUsers = (): User[] => {
  const rawUsers = getRawUsers();
  return rawUsers.map(({ password, ...u }) => u as User);
};

// --- CANDIDATES ---

export const saveCandidate = (candidate: Candidate): void => {
  const existing = getCandidates();
  // Check if update or new
  const index = existing.findIndex(c => c.id === candidate.id);
  if (index >= 0) {
    existing[index] = candidate;
  } else {
    existing.push(candidate);
  }
  localStorage.setItem(STORAGE_KEYS.CANDIDATES, JSON.stringify(existing));
};

export const getCandidates = (): Candidate[] => {
  const data = localStorage.getItem(STORAGE_KEYS.CANDIDATES);
  return data ? JSON.parse(data) : [];
};

export const getCandidateById = (id: string): Candidate | undefined => {
  return getCandidates().find(c => c.id === id);
};

// --- INTERVIEWS ---

export const saveInterview = (interview: InterviewResult): void => {
  const existing = getInterviews();
  existing.push(interview);
  localStorage.setItem(STORAGE_KEYS.INTERVIEWS, JSON.stringify(existing));
};

export const getInterviews = (): InterviewResult[] => {
  const data = localStorage.getItem(STORAGE_KEYS.INTERVIEWS);
  return data ? JSON.parse(data) : [];
};

// --- DASHBOARD STATS ---

export const getDashboardStats = () => {
  const candidates = getCandidates();
  const interviews = getInterviews();

  // Basic stats
  const activeCandidates = candidates.length;
  const totalInterviews = interviews.length;
  const hires = interviews.filter(i => i.overallRating.includes('Hire')).length;
  const avgScore = interviews.length > 0 
    ? (interviews.reduce((acc, curr) => acc + curr.technicalScore, 0) / interviews.length).toFixed(1)
    : '0';

  // Calculate trends (mock logic for "Last 7 Days" based on real data timestamp)
  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  
  const recentCandidates = candidates.filter(c => new Date(c.dateAdded) > oneWeekAgo).length;

  return {
    activeCandidates,
    totalInterviews,
    hires,
    avgScore,
    recentCandidates
  };
};

// --- USER SPECIFIC DASHBOARD STATS ---

export const getUserStats = (userId: string): UserStats => {
  const candidates = getCandidates();
  const myApplications = candidates.filter(c => c.id === userId);
  
  // Calculate specific metrics
  
  if (myApplications.length === 0) {
    return {
      totalApplied: 0,
      aiInterviewsDone: 0,
      shortlisted: 0,
      zoomInvites: 0,
      selected: 0,
      rejected: 0,
      recentActivity: [],
      performanceHistory: []
    };
  }

  const status = myApplications[0].status; // Assuming single active application for demo simplicity
  
  // Logic to determine counts based on progression through stages
  const totalApplied = myApplications.length;
  
  // AI Interview Done: Reached 'Interview' stage or beyond
  const aiInterviewsDone = myApplications.filter(c => 
    ['Interview', 'Zoom Scheduled', 'Offer', 'Rejected'].includes(c.status)
  ).length;

  // Shortlisted: Passed initial screening
  const shortlisted = myApplications.filter(c => 
    ['Screening', 'Interview', 'Zoom Scheduled', 'Offer'].includes(c.status)
  ).length;

  // Zoom Invites (Interview Mail): Reached Zoom stage
  const zoomInvites = myApplications.filter(c => 
    ['Zoom Scheduled', 'Offer'].includes(c.status)
  ).length;

  // Selected: Offer stage
  const selected = myApplications.filter(c => c.status === 'Offer').length;
  
  // Rejected
  const rejected = myApplications.filter(c => c.status === 'Rejected').length;

  // Simulate performance history based on current status for visualization
  const perfHistory = [
     { interview: 'Resume Score', score: myApplications[0].score || 65 }
  ];
  if (aiInterviewsDone > 0) {
     perfHistory.push({ interview: 'AI Interview', score: 85 });
  }
  if (zoomInvites > 0) {
     perfHistory.push({ interview: 'Technical Round', score: 90 });
  }

  return {
    totalApplied,
    aiInterviewsDone,
    shortlisted,
    zoomInvites,
    selected,
    rejected,
    recentActivity: [
      { date: new Date().toISOString().split('T')[0], action: 'Status Update', status: status },
      // Mock history for visual fullness
      { date: '2023-11-01', action: 'Application Submitted', status: 'New' }
    ],
    performanceHistory: perfHistory
  };
};

export const clearDatabase = () => {
  localStorage.removeItem(STORAGE_KEYS.CANDIDATES);
  localStorage.removeItem(STORAGE_KEYS.INTERVIEWS);
  localStorage.removeItem(STORAGE_KEYS.RANKINGS);
  localStorage.removeItem(STORAGE_KEYS.USERS);
};