const swaggerJSDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const config = require('./index');

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'GitHub Profile Analyzer API',
    version: '1.0.0',
    description: 'A production-ready Node.js REST API that fetches, computes, and stores rich analytics for GitHub user profiles, repos, and activity insights in a MySQL database.',
    contact: {
      name: 'Backend Support Team',
      email: 'support@example.com'
    }
  },
  servers: [
    {
      url: `http://localhost:${config.port}`,
      description: 'Development server'
    }
  ],
  components: {
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: false
          },
          message: {
            type: 'string',
            example: 'Error message description here'
          }
        }
      },
      ValidationErrorResponse: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: false
          },
          message: {
            type: 'string',
            example: 'Validation error'
          },
          errors: {
            type: 'array',
            items: {
              type: 'string'
            },
            example: ['Username is required.']
          }
        }
      },
      ProfileAnalysis: {
        type: 'object',
        properties: {
          profile_id: { type: 'integer', example: 1 },
          username: { type: 'string', example: 'octocat' },
          name: { type: 'string', example: 'The Octocat' },
          bio: { type: 'string', example: 'All things GitHub' },
          public_repos: { type: 'integer', example: 8 },
          followers: { type: 'integer', example: 9823 },
          following: { type: 'integer', example: 9 },
          github_created_at: { type: 'string', format: 'date-time', example: '2011-01-25T18:44:36.000Z' },
          profile_url: { type: 'string', example: 'https://github.com/octocat' },
          avatar_url: { type: 'string', example: 'https://avatars.githubusercontent.com/u/5832347?v=4' },
          profile_created_at: { type: 'string', format: 'date-time', example: '2026-05-29T16:00:00.000Z' },
          profile_updated_at: { type: 'string', format: 'date-time', example: '2026-05-29T16:00:00.000Z' },
          analysis_id: { type: 'integer', example: 1 },
          total_repositories: { type: 'integer', example: 8 },
          total_stars_received: { type: 'integer', example: 3410 },
          total_forks_received: { type: 'integer', example: 2110 },
          most_starred_repo: { type: 'string', example: 'Spoon-Knife' },
          average_stars_per_repo: { type: 'number', format: 'float', example: 426.25 },
          average_forks_per_repo: { type: 'number', format: 'float', example: 263.75 },
          most_used_language: { type: 'string', example: 'HTML' },
          repos_updated_last_6_months: { type: 'integer', example: 2 },
          account_age_years: { type: 'number', format: 'float', example: 15.35 },
          followers_to_following_ratio: { type: 'number', format: 'float', example: 1091.44 },
          last_analyzed_at: { type: 'string', format: 'date-time', example: '2026-05-29T16:00:00.000Z' },
          language_distribution: {
            type: 'object',
            additionalProperties: {
              type: 'object',
              properties: {
                count: { type: 'integer', example: 5 },
                percentage: { type: 'number', format: 'float', example: 62.5 }
              }
            }
          }
        }
      }
    }
  }
};

const options = {
  swaggerDefinition,
  // We specify paths to the files where we document endpoints
  apis: ['./src/routes/*.js', './src/config/swagger.js']
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = {
  swaggerUi,
  swaggerSpec
};

/**
 * @openapi
 * /api/profiles/analyze/{username}:
 *   post:
 *     summary: Analyze and store a GitHub profile
 *     description: Fetches live profile and repository data from the GitHub REST API, calculates statistics, and transactions-saves the records in MySQL.
 *     tags:
 *       - Profiles
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *         description: GitHub username to analyze
 *     responses:
 *       200:
 *         description: Analysis complete
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: "Profile analyzed successfully" }
 *                 data: { $ref: '#/components/schemas/ProfileAnalysis' }
 *       400:
 *         description: Invalid username format or request input
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ValidationErrorResponse' }
 *       404:
 *         description: GitHub user not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 * 
 * /api/profiles:
 *   get:
 *     summary: Get all analyzed profiles
 *     description: Retrieve all stored user profiles with configurable sorting and cursor-based pagination parameters.
 *     tags:
 *       - Profiles
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page index number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page (Max 100)
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [username, name, public_repos, followers, created_at, updated_at]
 *           default: updated_at
 *         description: Sort field
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *           default: DESC
 *         description: Sort order
 *     responses:
 *       200:
 *         description: List of profiles retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: "Profiles retrieved successfully" }
 *                 data:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/ProfileAnalysis' }
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     total: { type: integer, example: 1 }
 *                     page: { type: integer, example: 1 }
 *                     limit: { type: integer, example: 10 }
 *                     totalPages: { type: integer, example: 1 }
 * 
 * /api/profiles/{username}:
 *   get:
 *     summary: Retrieve single stored profile analysis
 *     description: Returns the detailed profile analytics cached in the local MySQL database.
 *     tags:
 *       - Profiles
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *         description: Username to look up
 *     responses:
 *       200:
 *         description: Profile found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: "Profile retrieved successfully" }
 *                 data: { $ref: '#/components/schemas/ProfileAnalysis' }
 *       404:
 *         description: Profile not analyzed/found in database
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *   delete:
 *     summary: Delete analyzed profile
 *     description: Purges a profile and its cascade analytics from database tables.
 *     tags:
 *       - Profiles
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *         description: Username to delete
 *     responses:
 *       200:
 *         description: Deletion confirmation
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: "Profile 'octocat' deleted successfully" }
 * 
 * /api/profiles/reanalyze/{username}:
 *   put:
 *     summary: Force update a stored profile
 *     description: Evicts API cache and triggers full re-fetch from GitHub REST API, calculating and saving refreshed stats.
 *     tags:
 *       - Profiles
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *         description: Username to re-analyze
 *     responses:
 *       200:
 *         description: Re-analysis complete
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: "Profile re-analyzed and updated successfully" }
 *                 data: { $ref: '#/components/schemas/ProfileAnalysis' }
 * 
 * /api/profiles/search:
 *   get:
 *     summary: Fuzzy search stored profiles
 *     description: Performs search filters matching query parameter against username, name, or bio details.
 *     tags:
 *       - Profiles
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Fuzzy matching search term
 *     responses:
 *       200:
 *         description: Results retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: "Profiles matching search terms retrieved successfully" }
 *                 data:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/ProfileAnalysis' }
 * 
 * /api/stats:
 *   get:
 *     summary: Get analytical overview statistics
 *     description: Computes aggregate averages of followers, repositories, profile counts, and language occurrences across all analyzed users.
 *     tags:
 *       - Analytics
 *     responses:
 *       200:
 *         description: Stats summary
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: "Analytical summary stats retrieved successfully" }
 *                 data:
 *                   type: object
 *                   properties:
 *                     total_analyzed_profiles: { type: integer, example: 5 }
 *                     average_followers: { type: number, format: 'float', example: 1984.22 }
 *                     average_repositories: { type: number, format: 'float', example: 12.44 }
 *                     most_common_language: { type: string, example: 'JavaScript' }
 */
