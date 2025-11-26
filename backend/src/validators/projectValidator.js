const { z } = require('zod');

const createProjectSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Project name must be at least 2 characters').max(160),
    description: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    teamId: z.number().optional(),
    documents: z.array(z.object({
      title: z.string().min(1).max(160),
      url: z.string().url('Invalid URL'),
    })).optional(),
  }),
});

const updateProjectSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(160).optional(),
    description: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
  }),
});

const addDocumentSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required').max(160),
    url: z.string().url('Invalid URL'),
  }),
});

module.exports = {
  createProjectSchema,
  updateProjectSchema,
  addDocumentSchema,
};
