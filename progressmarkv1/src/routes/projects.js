const express = require('express');
const projectController = require('../controllers/projectController');
const { verifyToken } = require('../middleware/auth');
const { commonRules, projectRules } = require('../middleware/validation');
const { handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// Apply authentication to all project routes
router.use(verifyToken);

// GET /projects - Get user's projects
router.get('/',
  projectController.getUserProjects
);

// GET /groups/:gid/projects - Get group projects
router.get('/groups/:gid',
  commonRules.id,
  handleValidationErrors,
  projectController.getGroupProjects
);

// GET /projects/:pid - Get project by ID
router.get('/:pid',
  commonRules.id,
  handleValidationErrors,
  projectController.getProjectById
);

// POST /projects - Create new project
router.post('/',
  projectRules.create,
  handleValidationErrors,
  projectController.createProject
);

// PATCH /projects/:pid - Update project
router.patch('/:pid',
  commonRules.id,
  projectRules.update,
  handleValidationErrors,
  projectController.updateProject
);

// DELETE /projects/:pid - Delete project
router.delete('/:pid',
  commonRules.id,
  handleValidationErrors,
  projectController.deleteProject
);

// GET /projects/:pid/members - Get project members
router.get('/:pid/members',
  commonRules.id,
  handleValidationErrors,
  projectController.getProjectMembers
);

// POST /projects/:pid/members - Add member to project
router.post('/:pid/members',
  commonRules.id,
  projectRules.addMember,
  handleValidationErrors,
  projectController.addProjectMember
);

// PATCH /projects/:pid/members/:memberId - Update member role
router.patch('/:pid/members/:memberId',
  commonRules.id,
  projectRules.updateMemberRole,
  handleValidationErrors,
  projectController.updateMemberRole
);

// DELETE /projects/:pid/members/:memberId - Remove member from project
router.delete('/:pid/members/:memberId',
  commonRules.id,
  handleValidationErrors,
  projectController.removeProjectMember
);

module.exports = router;
