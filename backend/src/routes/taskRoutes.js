const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const authenticate = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createTaskSchema,
  updateTaskSchema,
  leaderReviewSchema,
  mentorReviewSchema,
  addAssigneeSchema,
} = require('../validators/taskValidator');

// Get all tasks (across all user's teams)
router.get('/tasks', authenticate, taskController.getAllTasks);

// Task routes for a team
router.post('/teams/:teamId/tasks', authenticate, validate(createTaskSchema), taskController.createTask);
router.get('/teams/:teamId/tasks', authenticate, taskController.getTasks);

// Individual task routes
router.get('/tasks/:taskId', authenticate, taskController.getTaskById);
router.patch('/tasks/:taskId', authenticate, validate(updateTaskSchema), taskController.updateTask);
router.delete('/tasks/:taskId', authenticate, taskController.deleteTask);

// Task assignees
router.post('/tasks/:taskId/assignees', authenticate, validate(addAssigneeSchema), taskController.addAssignee);
router.delete('/tasks/:taskId/assignees/:userId', authenticate, taskController.removeAssignee);

// Task reviews
router.post('/tasks/:taskId/leader-review', authenticate, validate(leaderReviewSchema), taskController.addLeaderReview);
// Reviewer review (a.k.a mentor review)
router.post('/tasks/:taskId/reviewer-review', authenticate, validate(mentorReviewSchema), taskController.addReviewerReview);
router.post('/tasks/:taskId/ai/recompute', authenticate, taskController.recomputeAIScore);

// Task activity
router.get('/tasks/:taskId/activity', authenticate, taskController.getTaskActivity);

module.exports = router;
