const { Queue, Worker } = require('bullmq');
const Redis = require('ioredis');

const connection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

// Email Queue
const emailQueue = new Queue('email', { connection });

// AI Scoring Queue
const aiScoringQueue = new Queue('ai-scoring', { connection });

module.exports = {
  connection,
  emailQueue,
  aiScoringQueue,
};
