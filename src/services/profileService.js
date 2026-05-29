const githubService = require('./githubService');
const profileRepository = require('../repositories/profileRepository');
const { calculateInsights } = require('../utils/calculator');

class ProfileService {
  /**
   * Fetch, analyze, compute insights, and store profile.
   */
  async analyzeProfile(username) {
    // 1. Fetch user data from GitHub (Uses API Caching internally)
    const githubProfile = await githubService.getUserProfile(username);
    const githubRepos = await githubService.getUserRepos(username);

    // 2. Format profile data for DB insertion
    const profileData = {
      username: githubProfile.login,
      name: githubProfile.name,
      bio: githubProfile.bio,
      public_repos: githubProfile.public_repos,
      followers: githubProfile.followers,
      following: githubProfile.following,
      github_created_at: new Date(githubProfile.created_at),
      profile_url: githubProfile.html_url,
      avatar_url: githubProfile.avatar_url
    };

    // 3. Compute statistical and activity insights
    const analysisData = calculateInsights(githubProfile, githubRepos);

    // 4. Save to Database (Transactional Upsert)
    const savedData = await profileRepository.saveOrUpdateProfile(profileData, analysisData);

    return savedData;
  }

  /**
   * Re-analyze profile (Forces cache bypass by clearing cache first).
   */
  async reanalyzeProfile(username) {
    // Clear caches
    githubService.clearUserCache(username);
    
    // Analyze again
    return await this.analyzeProfile(username);
  }

  /**
   * Get all stored profiles with sorting and pagination.
   */
  async getProfiles(options) {
    return await profileRepository.getAll(options);
  }

  /**
   * Get single stored profile.
   */
  async getProfileByUsername(username) {
    const profile = await profileRepository.getByUsername(username);
    if (!profile) {
      const err = new Error(`Profile for username '${username}' not found in database.`);
      err.status = 404;
      throw err;
    }
    return profile;
  }

  /**
   * Delete stored profile.
   */
  async deleteProfile(username) {
    const deleted = await profileRepository.deleteByUsername(username);
    if (!deleted) {
      const err = new Error(`Profile for username '${username}' not found in database to delete.`);
      err.status = 404;
      throw err;
    }
    return true;
  }

  /**
   * Search profiles fuzzy match.
   */
  async searchProfiles(queryStr) {
    return await profileRepository.search(queryStr);
  }

  /**
   * Get analytical overview statistics.
   */
  async getStats() {
    return await profileRepository.getStats();
  }
}

module.exports = new ProfileService();
