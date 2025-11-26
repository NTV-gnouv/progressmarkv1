const { z } = require('zod');

const createTaskSchema = z.object({
  body: z.object({
    title: z.string().min(2, 'Task title must be at least 2 characters').max(200),
    description: z.string().optional(),
    priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
    dueAt: z.string().optional(),
    assignees: z.array(z.number()).optional(),
  }),
});

const updateTaskSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(200).optional(),
    description: z.string().optional(),
    status: z.enum(['todo', 'in_progress', 'review', 'done', 'blocked']).optional(),
    priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
    dueAt: z.string().optional(),
    resultText: z.string().optional(),
    mentorScore: z.number().min(0).max(10).optional(),
    mentorFeedback: z.string().optional(),
  }),
});

const leaderReviewSchema = z.object({
  body: z.object({
    leaderScore: z.number().min(0).max(10),
    leaderFeedback: z.string().optional(),
  }),
});

const mentorReviewSchema = z.object({
  body: z.object({
    mentorScore: z.number().min(0).max(10).optional(),
    mentorFeedback: z.string().optional(),
  }),
});

const addAssigneeSchema = z.object({
  body: z.object({
    userId: z.number(),
  }),
});

module.exports = {
  createTaskSchema,
  updateTaskSchema,
  leaderReviewSchema,
  mentorReviewSchema,
  addAssigneeSchema,
};
