
import { TestSuite, SystemMetric } from '../types';
import { TEST_FILES } from '../tests/mockTests';

const TEST_SUITES: TestSuite[] = [
  { id: 't1', name: 'Authentication Logic', filename: 'test_auth.py', category: 'Unit', status: 'Idle', duration: 0, code: TEST_FILES['test_auth.py'], logs: [] },
  { id: 't2', name: 'Ranking Algorithm', filename: 'test_ranking_algo.py', category: 'Unit', status: 'Idle', duration: 0, code: TEST_FILES['test_ranking_algo.py'], logs: [] },
  { id: 't3', name: 'ML Inference Check', filename: 'test_ml_inference.py', category: 'Integration', status: 'Idle', duration: 0, code: TEST_FILES['test_ml_inference.py'], logs: [] },
  { id: 't4', name: 'DB Migrations', filename: 'test_db_migrations.py', category: 'Integration', status: 'Idle', duration: 0, code: TEST_FILES['test_db_migrations.py'], logs: [] },
];

export const getTestSuites = () => TEST_SUITES;

export const runTest = async (testId: string): Promise<TestSuite> => {
  const suite = TEST_SUITES.find(t => t.id === testId);
  if (!suite) throw new Error("Test not found");

  // Reset
  suite.status = 'Running';
  suite.logs = ['[Runner] Initializing test environment...', `[Runner] Loading ${suite.filename}...`];
  
  // Simulate Execution Time
  const duration = 500 + Math.random() * 1500;
  await new Promise(r => setTimeout(r, duration));

  // Determine Result (90% pass rate)
  const passed = Math.random() > 0.1;
  suite.status = passed ? 'Passed' : 'Failed';
  suite.duration = duration;
  
  if (passed) {
    suite.logs.push(`[Pass] All assertions passed in ${duration.toFixed(0)}ms.`);
  } else {
    suite.logs.push(`[Fail] Assertion Error: expected True but got False.`);
    suite.logs.push(`[Traceback] line 12 in ${suite.filename}`);
  }

  return { ...suite };
};

export const getSystemMetrics = (): SystemMetric[] => {
  return [
    { name: 'API Latency', value: 45 + Math.random() * 20, unit: 'ms', status: 'Healthy', history: Array(10).fill(0).map(() => 40 + Math.random() * 20) },
    { name: 'CPU Usage', value: 30 + Math.random() * 40, unit: '%', status: 'Healthy', history: Array(10).fill(0).map(() => 30 + Math.random() * 40) },
    { name: 'Memory', value: 512, unit: 'MB', status: 'Healthy', history: Array(10).fill(0).map(() => 500 + Math.random() * 50) },
    { name: 'Error Rate', value: Math.random() * 0.5, unit: '%', status: 'Healthy', history: Array(10).fill(0).map(() => Math.random() * 0.5) },
  ];
};
