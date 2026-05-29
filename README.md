# GitHub Profile Analyzer API

A robust, production-ready backend service built with Node.js, Express.js, and MySQL. It integrates with the GitHub REST API, calculates rich statistics, stores analytical profiles in a relational schema, and exposes REST endpoints. Perfect for portfolio projects and technical submissions.

---

## Features

- **GitHub Profile Analysis**: Analyzes public user profiles and parses repositories to compute rich analytical insights.
- **Relational MySQL Storage**: Clean, transaction-safe schema with cascading purges and automatic schema mapping.
- **Intelligent API Cache**: Built-in 15-minute memory cache using `node-cache` to mitigate GitHub API rate limits.
- **Search & Filter**: Fuzzy matching search through username, name, or bio details.
- **Analytics Dashboard Aggregation**: Real-time analytical stats across all analyzed profiles.
- **Interactive API Documentation**: Embedded Swagger UI accessible straight from your browser.
- **Consistent Response Formatting**: Unified JSON response structure for success and global error handlers.
- **Validation Middleware**: Strict parsing of query/path parameters using `Joi`.

---

## Technical Architecture

The application adopts **Clean Architecture** patterns to enforce modularity and partition of concerns:

- `src/config/`: System, Swagger, and cache configurations.
- `src/database/`: Shared MySQL connection pool.
- `src/validations/`: Input Joi schemas.
- `src/middleware/`: Global validators and centralized error handling logic.
- `src/routes/`: Router declarations.
- `src/controllers/`: Route action handler logic.
- `src/services/`: External integrations, metric calculations, and business workflows.
- `src/repositories/`: Raw data access object mapping.
- `src/utils/`: Quantitative calculation helpers.

---

## Database Design

### Schema Overview (`schema.sql`)
The service creates two tables with relational integrity and cascade rules:

1. **`profiles`**: Stores static profile details fetched from the API.
2. **`profile_analysis`**: Stores calculated qualitative/quantitative metrics.

#### Structure Visual:
```
  ┌───────────────┐              ┌──────────────────┐
  │   profiles    │              │ profile_analysis │
  ├───────────────┤              ├──────────────────┤
  │ id (PK)       │◄────────────┼│ id (PK)          │
  │ username (UQ) │              │ profile_id (FK)  │
  │ name          │              │ total_repos      │
  │ bio           │              │ total_stars      │
  │ followers     │              │ total_forks      │
  │ following     │              │ language_dist    │
  └───────────────┘              └──────────────────┘
```

---

## Setup & Installation

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+ recommended)
- [MySQL Server](https://www.mysql.com/)

### 1. Clone & Install Dependencies
Navigate into the workspace and run:
```bash
npm install
```

### 2. Configure Environment variables
Create a `.env` file in the root directory (based on `.env.example` provided):
```ini
PORT=5000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=github_profile_analyzer
GITHUB_TOKEN=your_optional_github_token
```
> **Tip:** Adding a `GITHUB_TOKEN` is highly recommended to increase rate limits to 5,000 requests per hour.

### 3. Initialize MySQL Database
Log in to your MySQL terminal or client and execute the contents of `schema.sql`:
```bash
mysql -u root -p < schema.sql
```

### 4. Start the Application
- **Development Mode** (with Nodemon auto-reload):
  ```bash
  npm run dev
  ```
- **Production Mode**:
  ```bash
  npm start
  ```

Once started, the services will run at `http://localhost:5000`.

---

## API Documentation & Example Payloads

### Interactive UI
Once running, open your web browser and navigate to:
👉 **[http://localhost:5000/api-docs](http://localhost:5000/api-docs)**

---

### Core Endpoint Summary

#### 1. Analyze Profile
- **Endpoint**: `POST /api/profiles/analyze/:username`
- **Description**: Triggers a live analysis and saves it.
- **Example Response**:
```json
{
  "success": true,
  "message": "Profile analyzed successfully",
  "data": {
    "profile_id": 1,
    "username": "octocat",
    "name": "The Octocat",
    "bio": "All things GitHub",
    "public_repos": 8,
    "followers": 9823,
    "following": 9,
    "github_created_at": "2011-01-25T18:44:36.000Z",
    "profile_url": "https://github.com/octocat",
    "avatar_url": "https://avatars.githubusercontent.com/u/5832347?v=4",
    "total_repositories": 8,
    "total_stars_received": 3410,
    "total_forks_received": 2110,
    "most_starred_repo": "Spoon-Knife",
    "average_stars_per_repo": 426.25,
    "average_forks_per_repo": 263.75,
    "most_used_language": "HTML",
    "language_distribution": {
      "HTML": {
        "count": 5,
        "percentage": 62.5
      },
      "CSS": {
        "count": 3,
        "percentage": 37.5
      }
    },
    "repos_updated_last_6_months": 2,
    "account_age_years": 15.35,
    "followers_to_following_ratio": 1091.44,
    "last_analyzed_at": "2026-05-29T16:00:00.000Z"
  }
}
```

#### 2. Get All Profiles
- **Endpoint**: `GET /api/profiles`
- **Query Params**:
  - `page`: default `1`
  - `limit`: default `10` (max 100)
  - `sortBy`: default `updated_at` (values: `username`, `name`, `public_repos`, `followers`, `created_at`, `updated_at`)
  - `order`: default `DESC` (values: `ASC`, `DESC`)

#### 3. Search Profiles
- **Endpoint**: `GET /api/profiles/search?q=searchterm`
- **Description**: Fuzzy match on username, name, or bio.

#### 4. Get System Aggregated Stats
- **Endpoint**: `GET /api/stats`
- **Example Response**:
```json
{
  "success": true,
  "message": "Analytical summary stats retrieved successfully",
  "data": {
    "total_analyzed_profiles": 5,
    "average_followers": 1984.22,
    "average_repositories": 12.44,
    "most_common_language": "JavaScript"
  }
}
```

---

## Deployment Instructions

### Render Deployment
1. Log in to **[Render Dashboard](https://dashboard.render.com/)**.
2. Connect your repository (GitHub/GitLab).
3. Create a **Web Service**.
4. Set settings:
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. In **Environment Variables**, insert all keys from `.env` (Except `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` which should point to your hosted MySQL database, e.g., Render MySQL database instance or Aiven MySQL host).

### Railway Deployment
1. Log in to **[Railway.app](https://railway.app/)**.
2. Deploy a **MySQL database service** instance directly in Railway.
3. Deploy your repository by connecting GitHub.
4. Railway will auto-inject the MySQL credentials as environment variables (`MYSQL_URL`). Map these under **Variables** in your Node web service settings.
