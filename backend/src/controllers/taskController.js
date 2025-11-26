const taskService = require('../services/taskService');

class TaskController {
  async getAllTasks(req, res, next) {
    try {
      const result = await taskService.getAllTasks(req.user.id, req.query);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async createTask(req, res, next) {
    try {
      const result = await taskService.createTask(req.user.id, req.params.teamId, req.body);
      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getTasks(req, res, next) {
    try {
      const result = await taskService.getTasks(req.user.id, req.params.teamId, req.query);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getTaskById(req, res, next) {
    try {
      const result = await taskService.getTaskById(req.user.id, req.params.taskId);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateTask(req, res, next) {
    try {
      const result = await taskService.updateTask(req.user.id, req.params.taskId, req.body);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteTask(req, res, next) {
    try {
      const result = await taskService.deleteTask(req.user.id, req.params.taskId);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async addAssignee(req, res, next) {
    try {
      const result = await taskService.addAssignee(
        req.user.id,
        req.params.taskId,
        req.body.userId
      );
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async removeAssignee(req, res, next) {
    try {
      const result = await taskService.removeAssignee(
        req.user.id,
        req.params.taskId,
        req.params.userId
      );
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async addLeaderReview(req, res, next) {
    try {
      const result = await taskService.addLeaderReview(req.user.id, req.params.taskId, req.body);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async addReviewerReview(req, res, next) {
    try {
      const result = await taskService.addReviewerReview(req.user.id, req.params.taskId, req.body);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async recomputeAIScore(req, res, next) {
    try {
      const result = await taskService.computeAIScore(req.params.taskId);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getTaskActivity(req, res, next) {
    try {
      const result = await taskService.getTaskActivity(req.params.taskId);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TaskController();
