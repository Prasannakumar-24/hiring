
import { DatasetCategory, DatasetItem } from '../types';

/**
 * Simulates the datasets/ directory.
 * Acts as the Data Warehouse / Data Lake for the application.
 */

const DATASETS: Record<DatasetCategory, DatasetItem[]> = {
  resumes: [
    {
      id: 'r1',
      filename: 'john_doe_cv.txt',
      content: "Senior Python Developer with 8 years of experience in Django and Flask...",
      metadata: { size: '2.4KB', format: 'TXT', dateAdded: '2023-11-01' }
    },
    {
      id: 'r2',
      filename: 'jane_smith_resume.pdf.txt',
      content: "Marketing Manager | Growth Hacking | SEO Specialist...",
      metadata: { size: '3.1KB', format: 'TXT', dateAdded: '2023-11-02' }
    }
  ],
  job_descriptions: [
    {
      id: 'j1',
      filename: 'senior_backend_jd.md',
      content: "# Senior Backend Engineer\n\nWe are looking for...",
      metadata: { size: '1.5KB', format: 'MD', dateAdded: '2023-10-15' }
    },
    {
      id: 'j2',
      filename: 'product_owner.txt',
      content: "Product Owner for FinTech startup. Must know Agile...",
      metadata: { size: '1.2KB', format: 'TXT', dateAdded: '2023-10-20' }
    }
  ],
  interview_transcripts: [
    {
      id: 't1',
      filename: 'interview_candidate_a.json',
      content: {
        candidate: "Candidate A",
        role: "DevOps",
        transcript: [
          { speaker: "AI", text: "Explain Kubernetes architecture." },
          { speaker: "Candidate", text: "K8s consists of a control plane and worker nodes..." }
        ]
      },
      metadata: { size: '4.5KB', format: 'JSON', dateAdded: '2024-01-10' }
    }
  ],
  stress_voice_samples: [
    {
      id: 's1',
      filename: 'stress_high_pitch.wav.meta',
      content: "Metadata: { duration: 12s, avg_pitch: 240Hz, jitter: 0.05, label: 'High Stress' }",
      metadata: { size: '120B', format: 'META', dateAdded: '2024-01-12', labels: ['High Stress'] }
    },
    {
      id: 's2',
      filename: 'stress_calm.wav.meta',
      content: "Metadata: { duration: 15s, avg_pitch: 120Hz, jitter: 0.01, label: 'Low Stress' }",
      metadata: { size: '120B', format: 'META', dateAdded: '2024-01-12', labels: ['Low Stress'] }
    }
  ],
  truth_vs_lie_responses: [
    {
      id: 'l1',
      filename: 'deceptive_gap_explanation.txt',
      content: "Q: Why is there a 2 year gap?\nA: I was... consulting under an NDA. (Micro-tremors detected, vague details)",
      metadata: { size: '0.8KB', format: 'TXT', dateAdded: '2024-01-15', labels: ['Deceptive'] }
    },
    {
      id: 'l2',
      filename: 'truthful_project_failure.txt',
      content: "Q: Tell me about a failure.\nA: I deployed a bug that crashed prod. I rolled back in 5 mins. (Consistent tone)",
      metadata: { size: '0.9KB', format: 'TXT', dateAdded: '2024-01-15', labels: ['Truthful'] }
    }
  ],
  personality_samples: [
    {
      id: 'p1',
      filename: 'openness_high.txt',
      content: "I love exploring new frameworks just for fun. Last weekend I built a compiler...",
      metadata: { size: '0.5KB', format: 'TXT', dateAdded: '2023-12-01', labels: ['Openness', 'Curiosity'] }
    }
  ],
  team_fit_examples: [
    {
      id: 'tf1',
      filename: 'culture_clash_scenario.json',
      content: {
        scenario: "Code Review Conflict",
        response: "I would argue until they prove me right.",
        rating: "Low Fit",
        culture_value: "Humility"
      },
      metadata: { size: '1.1KB', format: 'JSON', dateAdded: '2023-12-05' }
    }
  ]
};

export const getDatasetCategories = (): DatasetCategory[] => {
  return Object.keys(DATASETS) as DatasetCategory[];
};

export const getDatasetItems = (category: DatasetCategory): DatasetItem[] => {
  return DATASETS[category] || [];
};

export const getDatasetItemContent = (category: DatasetCategory, id: string): any => {
  const item = DATASETS[category]?.find(i => i.id === id);
  return item ? item.content : null;
};
