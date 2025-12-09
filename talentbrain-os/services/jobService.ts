

import { JobProfile, JobPosting, JobType, JobSearchFilters } from '../types';

/**
 * Simulates backend/controllers/jd_controller.py & backend/routes/job_routes.py
 * Manages the persistence of Job Descriptions and Job Board Data.
 */

const STORAGE_KEY_JOBS = 'talentbrain_jobs';

// --- MOCK JOB BOARD DATA ---
const MOCK_JOB_BOARD: JobPosting[] = [
  // IT Roles
  {
    id: 'jp1',
    title: 'Senior React Developer',
    company: 'TechCorp Solutions',
    logo: 'TC',
    location: 'New York, United States',
    type: JobType.FULL_TIME,
    experienceLevel: 'Senior (5+ Years)',
    salaryRange: '$120k - $150k',
    postedDate: '2 days ago',
    description: 'We are looking for a React expert to lead our frontend team...',
    skills: ['React', 'TypeScript', 'Redux']
  },
  {
    id: 'jp2',
    title: 'Python Backend Engineer',
    company: 'DataFlow Systems',
    logo: 'DF',
    location: 'San Francisco, United States',
    type: JobType.CONTRACT,
    experienceLevel: 'Mid (2-4 Years)',
    salaryRange: '$90k - $110k',
    postedDate: '1 week ago',
    description: 'Join our data team to build robust APIs using FastAPI...',
    skills: ['Python', 'FastAPI', 'PostgreSQL']
  },
  {
    id: 'jp5',
    title: 'DevOps Engineer',
    company: 'CloudScale Inc',
    logo: 'CS',
    location: 'Berlin, Germany',
    type: JobType.FULL_TIME,
    experienceLevel: 'Senior (5+ Years)',
    salaryRange: '€70k - €90k',
    postedDate: '5 days ago',
    description: 'Manage our Kubernetes clusters and CI/CD pipelines...',
    skills: ['AWS', 'Kubernetes', 'Docker']
  },
  // Non-IT Roles
  {
    id: 'jp8',
    title: 'Registered Nurse',
    company: 'City General Hospital',
    logo: 'GH',
    location: 'London, United Kingdom',
    type: JobType.FULL_TIME,
    experienceLevel: 'Mid (2-5 Years)',
    salaryRange: '£35k - £45k',
    postedDate: '2 days ago',
    description: 'Seeking compassionate Registered Nurses for our ICU department.',
    skills: ['Patient Care', 'ICU', 'Medical Records']
  },
  {
    id: 'jp9',
    title: 'Senior Accountant',
    company: 'FinServe Global',
    logo: 'FG',
    location: 'Toronto, Canada',
    type: JobType.FULL_TIME,
    experienceLevel: 'Senior (5+ Years)',
    salaryRange: 'CAD 80k - 100k',
    postedDate: '3 days ago',
    description: 'Manage financial audits and tax preparation for corporate clients.',
    skills: ['Accounting', 'Tax', 'Excel', 'QuickBooks']
  },
  {
    id: 'jp10',
    title: 'Marketing Manager',
    company: 'GrowthBrand',
    logo: 'GB',
    location: 'Sydney, Australia',
    type: JobType.FULL_TIME,
    experienceLevel: 'Mid (3-5 Years)',
    salaryRange: 'AUD 90k - 110k',
    postedDate: '1 day ago',
    description: 'Lead our digital marketing campaigns and brand strategy.',
    skills: ['SEO', 'Content Strategy', 'Social Media', 'Analytics']
  },
  {
    id: 'jp11',
    title: 'Construction Project Manager',
    company: 'BuildRight Construction',
    logo: 'BR',
    location: 'Dubai, United Arab Emirates',
    type: JobType.CONTRACT,
    experienceLevel: 'Senior (7+ Years)',
    salaryRange: 'AED 20k - 25k / Month',
    postedDate: '1 week ago',
    description: 'Oversee commercial building projects from planning to completion.',
    skills: ['Project Management', 'Safety Compliance', 'Budgeting']
  },
  {
    id: 'jp12',
    title: 'Human Resources Specialist',
    company: 'PeopleFirst',
    logo: 'PF',
    location: 'Singapore',
    type: JobType.FULL_TIME,
    experienceLevel: 'Mid (2-4 Years)',
    salaryRange: 'SGD 4k - 6k / Month',
    postedDate: '4 days ago',
    description: 'Handle employee relations, onboarding, and benefits administration.',
    skills: ['HRIS', 'Recruiting', 'Employee Relations']
  }
];

export const searchJobs = (filters: JobSearchFilters): JobPosting[] => {
  return MOCK_JOB_BOARD.filter(job => {
    // Keyword Filter (Title or Company)
    if (filters.keyword) {
      const lowerKey = filters.keyword.toLowerCase();
      const matches = job.title.toLowerCase().includes(lowerKey) || job.company.toLowerCase().includes(lowerKey);
      if (!matches) return false;
    }

    // Location Filter (City or Country)
    if (filters.location) {
       const lowerLoc = filters.location.toLowerCase();
       if (!job.location.toLowerCase().includes(lowerLoc)) return false;
    }

    // Type Filter
    if (filters.type && filters.type !== '') {
       if (job.type !== filters.type) return false;
    }

    // Experience Filter
    if (filters.experience && filters.experience !== '') {
        // Simple string matching for simulation
        if (!job.experienceLevel.includes(filters.experience)) return false;
    }

    return true;
  });
};

// --- EXISTING JD PROFILE CRUD ---

export const getJobs = (): JobProfile[] => {
  const data = localStorage.getItem(STORAGE_KEY_JOBS);
  return data ? JSON.parse(data) : [];
};

export const getJobById = (id: string): JobProfile | undefined => {
  return getJobs().find(j => j.id === id);
};

export const createJob = (title: string, description: string): JobProfile => {
  const jobs = getJobs();
  const newJob: JobProfile = {
    id: crypto.randomUUID(),
    title: title || 'Untitled Position',
    description: description,
    updatedAt: new Date().toISOString()
  };
  jobs.push(newJob);
  localStorage.setItem(STORAGE_KEY_JOBS, JSON.stringify(jobs));
  return newJob;
};

export const updateJob = (id: string, description: string): void => {
  const jobs = getJobs();
  const index = jobs.findIndex(j => j.id === id);
  if (index !== -1) {
    jobs[index].description = description;
    jobs[index].updatedAt = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY_JOBS, JSON.stringify(jobs));
  }
};

export const deleteJob = (id: string): void => {
  const jobs = getJobs();
  const filtered = jobs.filter(j => j.id !== id);
  localStorage.setItem(STORAGE_KEY_JOBS, JSON.stringify(filtered));
};