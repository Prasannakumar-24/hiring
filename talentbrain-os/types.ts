

export enum JobType {
  FULL_TIME = 'Full Time',
  PART_TIME = 'Part Time',
  CONTRACT = 'Contract',
  INTERNSHIP = 'Internship',
  REMOTE = 'Remote'
}

// --- Application Profile Types ---

export interface Education {
  degree: string;
  course: string;
  institution: string;
  startDate: string;
  endDate: string;
}

export interface WorkExperience {
  title: string;
  company: string;
  startDate: string;
  endDate: string;
  current: boolean;
}

export interface Project {
  title: string;
  summary: string;
}

export interface ApplicationProfile {
  age?: string;
  gender?: string;
  phone: string;
  summary: string;
  education: Education[];
  experience: WorkExperience[];
  skills: string[];
  projects: Project[];
  certifications: string[];
  languages: string[];
  hobbies: string[];
  currentLocation?: string;
  applyingFor?: string;
}

export interface Candidate {
  id: string;
  name: string;
  email?: string;
  score: number; // 0-100
  status: 'New' | 'Screening' | 'Interview' | 'Zoom Scheduled' | 'Offer' | 'Rejected';
  skills: string[];
  experienceYears?: number;
  resumeText?: string;
  analysis?: AnalysisResult;
  dateAdded: string;
  zoomLink?: string;
  meetingTime?: string;
  // New Detailed Profile
  profile?: ApplicationProfile;
}

export interface JobDescription {
  title: string;
  department: string;
  content: string;
  requiredSkills: string[];
}

export interface JobProfile {
  id: string;
  title: string;
  description: string;
  updatedAt: string;
}

export interface JobPosting {
  id: string;
  title: string;
  company: string;
  logo: string; // URL or placeholder color
  location: string; // "City, Country"
  type: JobType;
  experienceLevel: string; // "Entry", "Mid", "Senior"
  salaryRange: string;
  postedDate: string;
  description: string;
  skills: string[];
}

export interface JobSearchFilters {
  keyword?: string;
  location?: string;
  type?: string;
  experience?: string;
}

export interface AnalysisResult {
  candidateName: string;
  matchScore: number;
  keyStrengths: string[];
  skillGaps: string[];
  culturalFitPrediction: string;
  personalityTraits: string[];
  recommendation: 'Strong Hire' | 'Potential Hire' | 'Reject';
  summary: string;
  timestamp?: string;
}

// --- New Resume Critique Type for Candidates ---
export interface ResumeCritique {
  score: number; // 0-100
  summary: string;
  formattingIssues: string[];
  contentMistakes: string[]; // e.g. "Weak action verbs"
  impactImprovements: string[]; // e.g. "Quantify your sales results"
  missingKeywords: string[];
  atsCompatibility: 'High' | 'Medium' | 'Low';
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

// --- New Deep Dive Types ---

export interface GrowthVector {
  currentLevel: string;
  predictedLevel3Years: string;
  trajectoryScore: number; // 0-100
  reasoning: string;
  yearlyProjection: { year: number; levelScore: number }[];
}

export interface BurnoutRisk {
  riskLevel: 'Low' | 'Medium' | 'High';
  score: number; // 0-100
  riskFactors: string[];
  mitigation: string;
}

export interface TruthAnalysis {
  trustScore: number; // 0-100
  flags: {
    type: string;
    description: string;
    severity: 'Low' | 'Medium' | 'High';
  }[];
}

export interface TeamFit {
  cultureScore: number;
  traits: { subject: string; A: number; fullMark: number }[]; // For Radar Chart
  summary: string;
}

export interface DeepDiveResult {
  growth: GrowthVector;
  burnout: BurnoutRisk;
  truth: TruthAnalysis;
  teamFit: TeamFit;
}

// --- Ranking Types ---

export interface RankedCandidate {
  id: string;
  name: string;
  rank: number;
  matchScore: number; // Generative Score (LLM)
  semanticScore?: number; // Vector Score (Math)
  reason: string;
  pros: string[];
  cons: string[];
}

export interface RankingResult {
  rankedCandidates: RankedCandidate[];
  topPickId: string;
  summary: string;
  timestamp?: string;
}

// --- Interview Evaluation Types ---

export interface InterviewResult {
  id: string;
  candidateName?: string;
  role?: string;
  technicalScore: number; // 0-10
  communicationScore: number; // 0-10
  culturalScore: number; // 0-10
  overallRating: 'Hire' | 'No Hire' | 'Strong Hire' | 'Mixed';
  summary: string;
  redFlags: string[];
  impressivePoints: string[];
  timestamp: string;
  proctoringVerified?: boolean;
  tabSwitches?: number; // New Proctoring Metric
  durationMinutes?: number; // New Proctoring Metric
}

// --- User Analytics Types ---

export interface UserStats {
  totalApplied: number;
  aiInterviewsDone: number;
  shortlisted: number;
  zoomInvites: number; // Interview Mail
  selected: number;
  rejected: number;
  recentActivity: { date: string; action: string; status: string }[];
  performanceHistory: { interview: string; score: number }[];
}

// --- Auth Types ---

export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

// --- Theme Types ---

export type ThemeMode = 'light' | 'dark';
export type ThemeColor = 'indigo' | 'blue' | 'emerald' | 'rose' | 'violet';

// --- ML Model Registry Types ---

export interface MLModelMetadata {
  id: string;
  filename: string;
  category: 'Resume' | 'Interview' | 'Growth' | 'Team Fit';
  status: 'Unloaded' | 'Loading' | 'Active' | 'Error';
  size: string;
  accuracy: string;
  lastTrained: string;
  description: string;
}

// --- AI Engines & Pipelines ---

export type AIEngineProvider = 'gemini' | 'deepseek' | 'openai';

export interface AIEngineConfig {
  activeProvider: AIEngineProvider;
  deepSeekKey?: string;
  openAIKey?: string;
}

export interface SkillGraphNode {
  id: string;
  label: string;
  group: 'core' | 'soft' | 'tool' | 'missing';
  value: number;
}

export interface SkillGraphLink {
  source: string;
  target: string;
  value: number;
}

export interface SkillGraphData {
  nodes: SkillGraphNode[];
  links: SkillGraphLink[];
}

// --- DevOps & Testing Types ---

export interface TestSuite {
  id: string;
  name: string;
  filename: string;
  category: 'Unit' | 'Integration' | 'Performance';
  status: 'Idle' | 'Running' | 'Passed' | 'Failed';
  duration: number;
  code: string;
  logs: string[];
}

export interface InfrastructureConfig {
  filename: string;
  language: 'yaml' | 'dockerfile' | 'hcl' | 'bash';
  content: string;
}

export interface SystemMetric {
  name: string;
  value: number;
  unit: string;
  status: 'Healthy' | 'Warning' | 'Critical';
  history: number[];
}

// --- Data Lake Types ---

export type DatasetCategory = 'resumes' | 'job_descriptions' | 'interview_transcripts' | 'stress_voice_samples' | 'truth_vs_lie_responses' | 'personality_samples' | 'team_fit_examples';

export interface DatasetItem {
  id: string;
  filename: string;
  content: string | object;
  metadata?: {
    size: string;
    format: string;
    labels?: string[];
    dateAdded: string;
  };
}