
import { MLModelMetadata } from '../types';

/**
 * Simulates the backend ML Model Registry.
 * This service manages the "loading" state of hypothetical .pkl files
 * and maps their inference calls to Gemini operations.
 */

// Simulated File System State
export const AVAILABLE_MODELS: MLModelMetadata[] = [
  // Resume Ranker
  { id: 'm1', filename: 'vectorizer.pkl', category: 'Resume', status: 'Unloaded', size: '450MB', accuracy: '98.5%', lastTrained: '2023-11-15', description: 'TF-IDF Vectorizer for text normalization' },
  { id: 'm2', filename: 'skill_classifier.pkl', category: 'Resume', status: 'Unloaded', size: '1.2GB', accuracy: '94.2%', lastTrained: '2023-11-18', description: 'Multi-label classifier for tech skills' },
  { id: 'm3', filename: 'experience_model.pkl', category: 'Resume', status: 'Unloaded', size: '890MB', accuracy: '91.0%', lastTrained: '2023-11-20', description: 'Regression model for experience years' },

  // Interview Models
  { id: 'm4', filename: 'sentiment_model.pkl', category: 'Interview', status: 'Unloaded', size: '2.4GB', accuracy: '96.8%', lastTrained: '2023-12-01', description: 'BERT-based sentiment analysis' },
  { id: 'm5', filename: 'speech_tone_model.pkl', category: 'Interview', status: 'Unloaded', size: '3.1GB', accuracy: '89.5%', lastTrained: '2023-12-05', description: 'Audio frequency analysis for tone' },
  { id: 'm6', filename: 'stress_model.pkl', category: 'Interview', status: 'Unloaded', size: '1.8GB', accuracy: '93.4%', lastTrained: '2023-12-10', description: 'Burnout & flight risk predictor' },
  { id: 'm7', filename: 'truth_detector.pkl', category: 'Interview', status: 'Unloaded', size: '4.5GB', accuracy: '99.1%', lastTrained: '2023-12-12', description: 'Cross-reference engine for fact checking' },

  // Growth Vector
  { id: 'm8', filename: 'future_skill_predictor.pkl', category: 'Growth', status: 'Unloaded', size: '5.6GB', accuracy: '88.7%', lastTrained: '2024-01-05', description: 'LSTM for skill trajectory prediction' },
  { id: 'm9', filename: 'career_trajectory_model.pkl', category: 'Growth', status: 'Unloaded', size: '2.2GB', accuracy: '90.3%', lastTrained: '2024-01-08', description: 'Predicts promotion velocity' },

  // Team Fit
  { id: 'm10', filename: 'personality_model.pkl', category: 'Team Fit', status: 'Unloaded', size: '1.5GB', accuracy: '95.0%', lastTrained: '2024-01-15', description: 'Big 5 Personality Extractor' },
  { id: 'm11', filename: 'compatibility_model.pkl', category: 'Team Fit', status: 'Unloaded', size: '980MB', accuracy: '92.1%', lastTrained: '2024-01-16', description: 'Cosine similarity for team culture' },
];

let modelState = [...AVAILABLE_MODELS];

export const getModels = () => modelState;

export const loadModel = async (id: string): Promise<void> => {
  // Simulate network/disk latency for loading a large pickle file
  const modelIndex = modelState.findIndex(m => m.id === id);
  if (modelIndex === -1) return;

  modelState[modelIndex].status = 'Loading';
  
  // Random latency between 1-3 seconds
  await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
  
  modelState[modelIndex].status = 'Active';
};

export const unloadModel = (id: string) => {
  const modelIndex = modelState.findIndex(m => m.id === id);
  if (modelIndex !== -1) {
    modelState[modelIndex].status = 'Unloaded';
  }
};

export const loadAllModels = async () => {
    const promises = modelState.filter(m => m.status === 'Unloaded').map(m => loadModel(m.id));
    await Promise.all(promises);
}

// --- Inference Simulators ---

/**
 * Checks if the required model is loaded. If not, auto-loads it.
 */
const ensureModelLoaded = async (filename: string) => {
    const model = modelState.find(m => m.filename === filename);
    if (model && model.status !== 'Active') {
        console.log(`[Auto-Loader] Loading ${filename}...`);
        await loadModel(model.id);
    }
};

/**
 * Wrappers that act as the interface to the Python Backend Models.
 * These would technically be calling `advancedGeminiService` under the hood in this simulation,
 * but logically they represent the execution of the specific .pkl model.
 */

export const runBurnoutInference = async (resumeText: string) => {
    await ensureModelLoaded('stress_model.pkl');
    // Actual inference logic is handled by the shared Gemini service, 
    // but this function represents the specific model pipeline.
    return { model: 'stress_model.pkl', status: 'Inference Complete' };
};

export const runTruthInference = async (resumeText: string) => {
    await ensureModelLoaded('truth_detector.pkl');
    return { model: 'truth_detector.pkl', status: 'Inference Complete' };
};

export const runGrowthInference = async (resumeText: string) => {
    await ensureModelLoaded('career_trajectory_model.pkl');
    await ensureModelLoaded('future_skill_predictor.pkl');
    return { model: 'growth_vector_ensemble', status: 'Inference Complete' };
};

export const runTeamFitInference = async (resumeText: string) => {
    await ensureModelLoaded('personality_model.pkl');
    await ensureModelLoaded('compatibility_model.pkl');
    return { model: 'team_fit_ensemble', status: 'Inference Complete' };
};
