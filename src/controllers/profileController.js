const profileService = require('../services/profileService');

class ProfileController {
  /**
   * POST /api/profiles/analyze/:username
   */
  async analyzeProfile(req, res, next) {
    try {
      const { username } = req.params;
      const data = await profileService.analyzeProfile(username);

      res.status(200).json({
        success: true,
        message: 'Profile analyzed successfully',
        data
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/profiles
   */
  async getAllProfiles(req, res, next) {
    try {
      const { page, limit, sortBy, order } = req.query;
      const result = await profileService.getProfiles({ page, limit, sortBy, order });

      res.status(200).json({
        success: true,
        message: 'Profiles retrieved successfully',
        data: result.profiles,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/profiles/:username
   */
  async getSingleProfile(req, res, next) {
    try {
      const { username } = req.params;
      const data = await profileService.getProfileByUsername(username);

      res.status(200).json({
        success: true,
        message: 'Profile retrieved successfully',
        data
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/profiles/reanalyze/:username
   */
  async reanalyzeProfile(req, res, next) {
    try {
      const { username } = req.params;
      const data = await profileService.reanalyzeProfile(username);

      res.status(200).json({
        success: true,
        message: 'Profile re-analyzed and updated successfully',
        data
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/profiles/:username
   */
  async deleteProfile(req, res, next) {
    try {
      const { username } = req.params;
      await profileService.deleteProfile(username);

      res.status(200).json({
        success: true,
        message: `Profile '${username}' deleted successfully`
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/profiles/search
   */
  async searchProfiles(req, res, next) {
    try {
      const { q } = req.query;
      const data = await profileService.searchProfiles(q);

      res.status(200).json({
        success: true,
        message: `Profiles matching search terms retrieved successfully`,
        data
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/stats
   */
  async getStats(req, res, next) {
    try {
      const data = await profileService.getStats();

      res.status(200).json({
        success: true,
        message: 'Analytical summary stats retrieved successfully',
        data
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ProfileController();
