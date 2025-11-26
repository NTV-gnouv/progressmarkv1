const projectService = require('../services/projectService');

class ProjectController {
  async createProject(req, res, next) {
    try {
      const result = await projectService.createProject(req.user.id, req.body);
      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getProjects(req, res, next) {
    try {
      const { scope, search, page, limit } = req.query;
      const result = await projectService.getProjects(req.user.id, {
        scope,
        search,
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20,
      });
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getProjectById(req, res, next) {
    try {
      const result = await projectService.getProjectById(req.user.id, req.params.projectId);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateProject(req, res, next) {
    try {
      const result = await projectService.updateProject(req.user.id, req.params.projectId, req.body);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteProject(req, res, next) {
    try {
      const result = await projectService.deleteProject(req.user.id, req.params.projectId);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async addDocument(req, res, next) {
    try {
      const result = await projectService.addDocument(req.user.id, req.params.projectId, req.body);
      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteDocument(req, res, next) {
    try {
      const result = await projectService.deleteDocument(
        req.user.id,
        req.params.projectId,
        req.params.docId
      );
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getProjectMembers(req, res, next) {
    try {
      const result = await projectService.getProjectMembers(req.user.id, req.params.projectId);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ProjectController();
