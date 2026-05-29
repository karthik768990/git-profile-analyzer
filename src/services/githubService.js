const axios = require('axios');
const NodeCache = require('node-cache');
const config = require('../config');

// Initialize cache with 15 mins TTL
const apiCache = new NodeCache(config.cache);

class GithubService {
  constructor() {
    this.client = axios.create({
      baseURL: config.github.baseUrl,
      headers: {
        Accept: 'application/vnd.github.v3+json',
        ...(config.github.token && { Authorization: `token ${config.github.token}` })
      },
      timeout: 10000 // 10s timeout
    });
  }

  /**
   * Fetch GitHub User Profile
   */
  async getUserProfile(username) {
    const cacheKey = `profile:${username.toLowerCase()}`;
    const cachedData = apiCache.get(cacheKey);

    if (cachedData) {
      console.log(`Cache hit for user profile: ${username}`);
      return cachedData;
    }

    try {
      const response = await this.client.get(`/users/${username}`);
      const data = response.data;
      apiCache.set(cacheKey, data);
      return data;
    } catch (error) {
      this.handleApiError(error, username);
    }
  }

  /**
   * Fetch all user repositories (handles pagination up to 100 repositories per page, or fetches all)
   */
  async getUserRepos(username) {
    const cacheKey = `repos:${username.toLowerCase()}`;
    const cachedData = apiCache.get(cacheKey);

    if (cachedData) {
      console.log(`Cache hit for user repositories: ${username}`);
      return cachedData;
    }

    try {
      let page = 1;
      let repos = [];
      let fetchMore = true;

      // GitHub API supports pagination, let's fetch all public repositories
      while (fetchMore) {
        const response = await this.client.get(`/users/${username}/repos`, {
          params: {
            per_page: 100,
            page: page,
            type: 'owner' // only repos owned by the user
          }
        });

        const pageRepos = response.data;
        repos = repos.concat(pageRepos);

        if (pageRepos.length < 100) {
          fetchMore = false;
        } else {
          page++;
        }
      }

      apiCache.set(cacheKey, repos);
      return repos;
    } catch (error) {
      this.handleApiError(error, username);
    }
  }

  /**
   * Clear cache for a specific user (useful for re-analysis)
   */
  clearUserCache(username) {
    const key = username.toLowerCase();
    apiCache.del(`profile:${key}`);
    apiCache.del(`repos:${key}`);
    console.log(`Cleared GitHub API cache for: ${username}`);
  }

  /**
   * Centralized GitHub API error mapping
   */
  handleApiError(error, username) {
    if (error.response) {
      if (error.response.status === 404) {
        const err = new Error(`GitHub user '${username}' not found.`);
        err.status = 404;
        throw err;
      }
      const err = new Error(`GitHub API error: ${error.response.data.message || error.message}`);
      err.status = error.response.status;
      throw err;
    } else if (error.request) {
      const err = new Error('No response received from GitHub API.');
      err.status = 503;
      throw err;
    } else {
      const err = new Error(error.message);
      err.status = 500;
      throw err;
    }
  }
}

module.exports = new GithubService();
