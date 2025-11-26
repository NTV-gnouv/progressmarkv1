const { Worker } = require('bullmq');
const { connection } = require('../config/queue');
const taskService = require('../services/taskService');

const aiScoringWorker = new Worker(
  'ai-scoring',
  async (job) => {
    const { taskId } = job.data;
    
    console.log(`Processing AI scoring for task ${taskId}`);
    
    try {
      await taskService.computeAIScore(BigInt(taskId));
      console.log(`AI scoring completed for task ${taskId}`);
    } catch (error) {
      console.error(`AI scoring failed for task ${taskId}:`, error);
      throw error;
    }
  },
  {
    connection,
    concurrency: 2,
    limiter: {
      max: 10,
      duration: 60000, // 10 requests per minute
    },
  }
);

aiScoringWorker.on('completed', (job) => {
  console.log(`Job ${job.id} completed`);
});

aiScoringWorker.on('failed', (job, err) => {
  console.error(`Job ${job.id} failed:`, err.message);
});

module.exports = aiScoringWorker;
