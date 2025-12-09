
import { getCandidates, getInterviews } from './storageService';

/**
 * Simulates backend/controllers/admin_controller.py
 * Aggregates data for the Analytics Dashboard.
 */

export const getSkillHeatmapData = () => {
  const candidates = getCandidates();
  
  // Initialize aggregation buckets
  const skillsMap: Record<string, number> = {
    'Coding': 0,
    'Communication': 0,
    'Problem Solving': 0,
    'Teamwork': 0,
    'Leadership': 0,
    'Technical': 0
  };

  // If no data, return default baseline
  if (candidates.length === 0) {
    return [
      { subject: 'Coding', A: 0, B: 120, fullMark: 150 },
      { subject: 'Communication', A: 0, B: 130, fullMark: 150 },
      { subject: 'Problem Solving', A: 0, B: 130, fullMark: 150 },
      { subject: 'Teamwork', A: 0, B: 100, fullMark: 150 },
      { subject: 'Leadership', A: 0, B: 90, fullMark: 150 },
      { subject: 'Technical', A: 0, B: 85, fullMark: 150 },
    ];
  }

  // Aggregate simulated skill scores based on candidate keywords or scores
  // (In a real app, this would be a complex SQL aggregation)
  candidates.forEach(c => {
    // Normalize score 0-150
    const baseScore = (c.score || 50) * 1.5; 
    
    // Heuristic: If "Manager" in name, boost Leadership
    // If "Senior" in name, boost Technical
    skillsMap['Technical'] += baseScore;
    skillsMap['Coding'] += baseScore * (c.skills.some(s => s.includes('React') || s.includes('Python')) ? 1.1 : 0.9);
    skillsMap['Communication'] += baseScore * 0.9; // Baseline
    skillsMap['Problem Solving'] += baseScore;
    skillsMap['Teamwork'] += baseScore;
    skillsMap['Leadership'] += baseScore * (c.name.includes('Senior') || c.name.includes('Lead') ? 1.2 : 0.7);
  });

  // Calculate Averages
  const count = candidates.length;
  return Object.keys(skillsMap).map(key => ({
    subject: key,
    A: Math.min(150, Math.round(skillsMap[key] / count)),
    B: 120, // Benchmark value (Top Performers)
    fullMark: 150
  }));
};

export const getHiringVelocityData = () => {
  const interviews = getInterviews();
  
  // Default structure for the last 6 months
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  
  // Create mock historical data + real data overlay
  // In a real backend, we would group by created_at date
  return months.map((m, i) => ({
    month: m,
    predicted: 2000 + Math.random() * 2000,
    actual: 1500 + (interviews.length * 100 * (i + 1)) // Fake accumulation for demo
  }));
};

export const getBiasLogs = () => {
  // Simulates fetching logs from backend/logs/bias_audit.log
  return [
    { timestamp: '2023-10-24 14:30', module: 'Resume Ranker', type: 'Gender-coded language', risk: 'Medium', status: 'Resolved' },
    { timestamp: '2023-10-24 10:15', module: 'Interview Bot', type: 'University Prestige Bias', risk: 'Low', status: 'Auto-Corrected' },
    { timestamp: '2023-10-23 09:45', module: 'Team Fit', type: 'Ageism keywords', risk: 'High', status: 'Flagged' },
  ];
};
