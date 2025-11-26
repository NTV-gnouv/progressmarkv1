const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const authenticate = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createProjectSchema,
  updateProjectSchema,
  addDocumentSchema,
} = require('../validators/projectValidator');

// Project routes
router.post('/', authenticate, validate(createProjectSchema), projectController.createProject);
router.get('/', authenticate, projectController.getProjects);
router.get('/:projectId', authenticate, projectController.getProjectById);
router.patch('/:projectId', authenticate, validate(updateProjectSchema), projectController.updateProject);
router.delete('/:projectId', authenticate, projectController.deleteProject);

// Document routes
router.post('/:projectId/documents', authenticate, validate(addDocumentSchema), projectController.addDocument);
router.delete('/:projectId/documents/:docId', authenticate, projectController.deleteDocument);

// Members routes
router.get('/:projectId/members', authenticate, projectController.getProjectMembers);

module.exports = router;
