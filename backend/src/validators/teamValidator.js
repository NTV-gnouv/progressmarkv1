const { z } = require('zod');

const createTeamSchema = z.object({
  body: z.object({
    projectId: z.string().or(z.number()).optional(),
    name: z.string().min(2, 'Team name must be at least 2 characters').max(160),
    description: z.string().optional(),
    managerUserId: z.string().or(z.number()).optional(),
  }),
});

const updateTeamSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(160).optional(),
    description: z.string().optional(),
    managerUserId: z.string().or(z.number()).optional(),
  }),
});

const addMemberSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    role: z.enum(['admin', 'member', 'reviewer']),
  }),
});

const updateMemberSchema = z.object({
  body: z.object({
    role: z.enum(['admin', 'member', 'reviewer']).optional(),
    status: z.enum(['active', 'removed']).optional(),
  }),
});

module.exports = {
  createTeamSchema,
  updateTeamSchema,
  addMemberSchema,
  updateMemberSchema,
};
