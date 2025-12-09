

import * as jobService from './jobService';
import * as storageService from './storageService';
import * as mlService from './mlService';
import * as devOpsService from './devOpsService';
import * as loggerService from './loggerService';
import * as datasetService from './datasetService';
import * as aiEngine from './aiEngine';
import * as pipelineService from './pipelineService';
import * as ragService from './ragService';
import { VectorDB } from './vectorDbService';
import { analyzeResumeWithGemini, optimizeJobDescription } from './geminiService';
import { rankCandidatesBulk } from './rankingService';
import { SCHEMA_SQL, MIGRATIONS } from '../database/schema';
import { INFRA_CONFIGS } from '../deployment/configFiles';
import * as validators from '../utils/validators';
import * as security from '../utils/security';
import { getLogger } from '../utils/logger';

export const Server = {
  jobs: {
    list: jobService.getJobs,
    create: jobService.createJob,
    update: jobService.updateJob,
    delete: jobService.deleteJob,
    get: jobService.getJobById,
    search: jobService.searchJobs // Exposed Job Board Search
  },
  candidates: {
    analyze: analyzeResumeWithGemini,
    rankBulk: rankCandidatesBulk,
    save: storageService.saveCandidate,
    list: storageService.getCandidates,
    get: storageService.getCandidateById
  },
  interviews: {
    list: storageService.getInterviews,
    save: storageService.saveInterview
  },
  chat: {
    queryHr: ragService.queryHrKnowledgeBase
  },
  ml: {
    getModels: mlService.getModels,
    loadModel: mlService.loadModel,
    unloadModel: mlService.unloadModel,
    loadAll: mlService.loadAllModels
  },
  ops: {
    getTestSuites: devOpsService.getTestSuites,
    runTest: devOpsService.runTest,
    getMetrics: devOpsService.getSystemMetrics,
    getInfraConfigs: () => INFRA_CONFIGS
  },
  logger: {
    log: loggerService.log,
    getLogs: loggerService.getLogs,
    subscribe: loggerService.subscribeToLogs,
    getLogger: getLogger // Expose the Python-style logger factory
  },
  db: {
    getSqlSchema: () => SCHEMA_SQL,
    getMigrations: () => MIGRATIONS,
    getVectorStats: VectorDB.getStats,
  },
  aiEngine: {
    setProvider: (p: any) => aiEngine.globalAIEngine.setProvider(p),
    getProvider: () => aiEngine.globalAIEngine.getProvider(),
    configure: (key: string) => { /* Validates or sets context if needed */ }
  },
  pipelines: {
    generateSkillGraph: pipelineService.generateSkillGraphPipeline
  },
  datasets: {
    getCategories: datasetService.getDatasetCategories,
    getItems: datasetService.getDatasetItems,
    getContent: datasetService.getDatasetItemContent
  },
  utils: {
    optimizeJd: optimizeJobDescription,
    validators: validators,
    security: security
  }
};