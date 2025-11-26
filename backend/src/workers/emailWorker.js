const { Worker } = require('bullmq');
const { connection } = require('../config/queue');
const { sendEmail } = require('../config/email');

const emailWorker = new Worker(
  'email',
  async (job) => {
    const { to, subject, html, text } = job.data;
    
    console.log(`Sending email to ${to}`);
    
    try {
      await sendEmail({ to, subject, html, text });
      console.log(`Email sent to ${to}`);
    } catch (error) {
      console.error(`Email sending failed to ${to}:`, error);
      throw error;
    }
  },
  {
    connection,
    concurrency: 5,
  }
);

emailWorker.on('completed', (job) => {
  console.log(`Email job ${job.id} completed`);
});

emailWorker.on('failed', (job, err) => {
  console.error(`Email job ${job.id} failed:`, err.message);
});

module.exports = emailWorker;
