const teamService = require('../services/teamService');

class TeamController {
  async createTeam(req, res, next) {
    try {
      const result = await teamService.createTeam(req.user.id, req.body);
      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getTeams(req, res, next) {
    try {
      const { projectId, scope, page, limit } = req.query;
      const result = await teamService.getTeams(req.user.id, {
        projectId,
        scope,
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

  async getTeamById(req, res, next) {
    try {
      const result = await teamService.getTeamById(req.user.id, req.params.teamId);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateTeam(req, res, next) {
    try {
      const result = await teamService.updateTeam(req.user.id, req.params.teamId, req.body);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteTeam(req, res, next) {
    try {
      const result = await teamService.deleteTeam(req.user.id, req.params.teamId);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getTeamMembers(req, res, next) {
    try {
      const result = await teamService.getTeamMembers(req.params.teamId);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getTeamInvitations(req, res, next) {
    try {
      const result = await teamService.getTeamInvitations(req.user.id, req.params.teamId);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async inviteMember(req, res, next) {
    try {
      const result = await teamService.inviteMember(req.user.id, req.params.teamId, req.body);
      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getInvitations(req, res, next) {
    try {
      const result = await teamService.getInvitations(req.user.id);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async acceptInvitation(req, res, next) {
    try {
      const result = await teamService.acceptInvitation(req.user.id, req.params.inviteId);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async declineInvitation(req, res, next) {
    try {
      const result = await teamService.declineInvitation(req.user.id, req.params.inviteId);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateMember(req, res, next) {
    try {
      const result = await teamService.updateMember(
        req.user.id,
        req.params.teamId,
        req.params.userId,
        req.body
      );
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async removeMember(req, res, next) {
    try {
      const result = await teamService.removeMember(
        req.user.id,
        req.params.teamId,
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

  async leaveTeam(req, res, next) {
    try {
      const result = await teamService.leaveTeam(req.user.id, req.params.teamId);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async resendInvitation(req, res, next) {
    try {
      const result = await teamService.resendInvitation(req.user.id, req.params.invitationId);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async cancelInvitation(req, res, next) {
    try {
      const result = await teamService.cancelInvitation(req.user.id, req.params.invitationId);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TeamController();
