const db = require('../database/db');

class ProfileRepository {
  /**
   * Save or update a profile along with its computed analysis in a MySQL transaction.
   */
  async saveOrUpdateProfile(profileData, analysisData) {
    const connection = await db.pool.getConnection();
    try {
      await connection.beginTransaction();

      // 1. Insert or Update Basic Profile
      const upsertProfileSql = `
        INSERT INTO profiles (
          username, name, bio, public_repos, followers, following, 
          github_created_at, profile_url, avatar_url
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          name = VALUES(name),
          bio = VALUES(bio),
          public_repos = VALUES(public_repos),
          followers = VALUES(followers),
          following = VALUES(following),
          profile_url = VALUES(profile_url),
          avatar_url = VALUES(avatar_url),
          updated_at = CURRENT_TIMESTAMP
      `;

      const profileParams = [
        profileData.username,
        profileData.name || null,
        profileData.bio || null,
        profileData.public_repos || 0,
        profileData.followers || 0,
        profileData.following || 0,
        profileData.github_created_at,
        profileData.profile_url,
        profileData.avatar_url || null
      ];

      await connection.execute(upsertProfileSql, profileParams);

      // Get profile ID
      const [rows] = await connection.execute(
        'SELECT id FROM profiles WHERE username = ?', 
        [profileData.username]
      );
      const profileId = rows[0].id;

      // 2. Insert or Update Profile Analysis
      const upsertAnalysisSql = `
        INSERT INTO profile_analysis (
          profile_id, total_repositories, total_stars_received, total_forks_received,
          most_starred_repo, average_stars_per_repo, average_forks_per_repo,
          most_used_language, language_distribution, repos_updated_last_6_months,
          account_age_years, followers_to_following_ratio, last_analyzed_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        ON DUPLICATE KEY UPDATE
          total_repositories = VALUES(total_repositories),
          total_stars_received = VALUES(total_stars_received),
          total_forks_received = VALUES(total_forks_received),
          most_starred_repo = VALUES(most_starred_repo),
          average_stars_per_repo = VALUES(average_stars_per_repo),
          average_forks_per_repo = VALUES(average_forks_per_repo),
          most_used_language = VALUES(most_used_language),
          language_distribution = VALUES(language_distribution),
          repos_updated_last_6_months = VALUES(repos_updated_last_6_months),
          account_age_years = VALUES(account_age_years),
          followers_to_following_ratio = VALUES(followers_to_following_ratio),
          last_analyzed_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      `;

      const analysisParams = [
        profileId,
        analysisData.total_repositories || 0,
        analysisData.total_stars_received || 0,
        analysisData.total_forks_received || 0,
        analysisData.most_starred_repo || null,
        analysisData.average_stars_per_repo || 0.00,
        analysisData.average_forks_per_repo || 0.00,
        analysisData.most_used_language || null,
        JSON.stringify(analysisData.language_distribution || {}),
        analysisData.repos_updated_last_6_months || 0,
        analysisData.account_age_years || 0.00,
        analysisData.followers_to_following_ratio || 0.00
      ];

      await connection.execute(upsertAnalysisSql, analysisParams);

      await connection.commit();

      // Return complete saved analysis
      return await this.getByUsername(profileData.username, connection);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * Fetch complete profile and analysis by username.
   */
  async getByUsername(username, extConnection = null) {
    const conn = extConnection || db;
    const sql = `
      SELECT 
        p.id as profile_id, p.username, p.name, p.bio, p.public_repos, p.followers, p.following, 
        p.github_created_at, p.profile_url, p.avatar_url, p.created_at as profile_created_at, p.updated_at as profile_updated_at,
        a.id as analysis_id, a.total_repositories, a.total_stars_received, a.total_forks_received,
        a.most_starred_repo, a.average_stars_per_repo, a.average_forks_per_repo,
        a.most_used_language, a.language_distribution, a.repos_updated_last_6_months,
        a.account_age_years, a.followers_to_following_ratio, a.last_analyzed_at
      FROM profiles p
      LEFT JOIN profile_analysis a ON p.id = a.profile_id
      WHERE p.username = ?
    `;
    const rows = await conn.query(sql, [username]);
    if (!rows || rows.length === 0) return null;

    const result = rows[0];
    if (result.language_distribution) {
      try {
        result.language_distribution = typeof result.language_distribution === 'string'
          ? JSON.parse(result.language_distribution)
          : result.language_distribution;
      } catch (e) {
        result.language_distribution = {};
      }
    }
    return result;
  }

  /**
   * Fetch all profiles with sorting and pagination.
   */
  async getAll(options) {
    const { page, limit, sortBy, order } = options;
    const offset = (page - 1) * limit;

    // Use specific columns to avoid conflicts and keep clean outputs
    const allowedSortFields = {
      username: 'p.username',
      name: 'p.name',
      public_repos: 'p.public_repos',
      followers: 'p.followers',
      created_at: 'p.created_at',
      updated_at: 'p.updated_at'
    };

    const sortColumn = allowedSortFields[sortBy] || 'p.updated_at';
    const sortOrder = order === 'ASC' ? 'ASC' : 'DESC';

    const sqlData = `
      SELECT 
        p.id as profile_id, p.username, p.name, p.bio, p.public_repos, p.followers, p.following, 
        p.github_created_at, p.profile_url, p.avatar_url, p.created_at as profile_created_at, p.updated_at as profile_updated_at,
        a.id as analysis_id, a.total_repositories, a.total_stars_received, a.total_forks_received,
        a.most_starred_repo, a.average_stars_per_repo, a.average_forks_per_repo,
        a.most_used_language, a.language_distribution, a.repos_updated_last_6_months,
        a.account_age_years, a.followers_to_following_ratio, a.last_analyzed_at
      FROM profiles p
      LEFT JOIN profile_analysis a ON p.id = a.profile_id
      ORDER BY ${sortColumn} ${sortOrder}
      LIMIT ? OFFSET ?
    `;

    const sqlCount = `
      SELECT COUNT(*) as total FROM profiles
    `;

    const [rows, countRows] = await Promise.all([
      db.query(sqlData, [limit, offset]),
      db.query(sqlCount)
    ]);

    const total = countRows[0].total;
    const totalPages = Math.ceil(total / limit);

    const formattedRows = rows.map(row => {
      if (row.language_distribution) {
        try {
          row.language_distribution = typeof row.language_distribution === 'string'
            ? JSON.parse(row.language_distribution)
            : row.language_distribution;
        } catch (e) {
          row.language_distribution = {};
        }
      }
      return row;
    });

    return {
      profiles: formattedRows,
      pagination: {
        total,
        page,
        limit,
        totalPages
      }
    };
  }

  /**
   * Delete profile by username.
   */
  async deleteByUsername(username) {
    const sql = 'DELETE FROM profiles WHERE username = ?';
    const result = await db.query(sql, [username]);
    return result.affectedRows > 0;
  }

  /**
   * Search profiles by username, name, or bio.
   */
  async search(queryStr) {
    const likeParam = `%${queryStr}%`;
    const sql = `
      SELECT 
        p.id as profile_id, p.username, p.name, p.bio, p.public_repos, p.followers, p.following, 
        p.github_created_at, p.profile_url, p.avatar_url, p.created_at as profile_created_at, p.updated_at as profile_updated_at,
        a.id as analysis_id, a.total_repositories, a.total_stars_received, a.total_forks_received,
        a.most_starred_repo, a.average_stars_per_repo, a.average_forks_per_repo,
        a.most_used_language, a.language_distribution, a.repos_updated_last_6_months,
        a.account_age_years, a.followers_to_following_ratio, a.last_analyzed_at
      FROM profiles p
      LEFT JOIN profile_analysis a ON p.id = a.profile_id
      WHERE p.username LIKE ? OR p.name LIKE ? OR p.bio LIKE ?
      ORDER BY p.updated_at DESC
    `;

    const rows = await db.query(sql, [likeParam, likeParam, likeParam]);

    return rows.map(row => {
      if (row.language_distribution) {
        try {
          row.language_distribution = typeof row.language_distribution === 'string'
            ? JSON.parse(row.language_distribution)
            : row.language_distribution;
        } catch (e) {
          row.language_distribution = {};
        }
      }
      return row;
    });
  }

  /**
   * Get overall profile analysis stats.
   */
  async getStats() {
    const totalCountSql = 'SELECT COUNT(*) as total FROM profiles';
    
    const statsSql = `
      SELECT 
        AVG(p.followers) as avg_followers,
        AVG(a.total_repositories) as avg_repositories
      FROM profiles p
      LEFT JOIN profile_analysis a ON p.id = a.profile_id
    `;

    const commonLanguageSql = `
      SELECT most_used_language, COUNT(*) as count 
      FROM profile_analysis 
      WHERE most_used_language IS NOT NULL 
      GROUP BY most_used_language 
      ORDER BY count DESC 
      LIMIT 1
    `;

    const [totalRows, statsRows, langRows] = await Promise.all([
      db.query(totalCountSql),
      db.query(statsSql),
      db.query(commonLanguageSql)
    ]);

    const totalProfiles = totalRows[0].total;
    const avgFollowers = statsRows[0].avg_followers ? parseFloat(parseFloat(statsRows[0].avg_followers).toFixed(2)) : 0.00;
    const avgRepositories = statsRows[0].avg_repositories ? parseFloat(parseFloat(statsRows[0].avg_repositories).toFixed(2)) : 0.00;
    const mostCommonLanguage = langRows.length > 0 ? langRows[0].most_used_language : null;

    return {
      total_analyzed_profiles: totalProfiles,
      average_followers: avgFollowers,
      average_repositories: avgRepositories,
      most_common_language: mostCommonLanguage
    };
  }
}

module.exports = new ProfileRepository();
