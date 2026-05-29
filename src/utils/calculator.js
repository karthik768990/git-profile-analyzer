/**
 * Calculate statistical and qualitative insights from profile and repository data.
 */
const calculateInsights = (profile, repos) => {
  const totalRepos = repos.length;
  
  let totalStars = 0;
  let totalForks = 0;
  let mostStarredRepo = null;
  let maxStars = -1;
  
  const languagesMap = {};
  let reposUpdatedLast6Months = 0;
  
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  repos.forEach(repo => {
    // Totals
    totalStars += repo.stargazers_count || 0;
    totalForks += repo.forks_count || 0;

    // Most Starred Repository
    if (repo.stargazers_count > maxStars) {
      maxStars = repo.stargazers_count;
      mostStarredRepo = repo.name;
    }

    // Language tracking
    if (repo.language) {
      languagesMap[repo.language] = (languagesMap[repo.language] || 0) + 1;
    }

    // Updated in last 6 months
    if (repo.updated_at) {
      const updatedAt = new Date(repo.updated_at);
      if (updatedAt >= sixMonthsAgo) {
        reposUpdatedLast6Months++;
      }
    }
  });

  // Average Calculations
  const averageStars = totalRepos > 0 ? parseFloat((totalStars / totalRepos).toFixed(2)) : 0.00;
  const averageForks = totalRepos > 0 ? parseFloat((totalForks / totalRepos).toFixed(2)) : 0.00;

  // Language Distribution
  const languageDistribution = {};
  let mostUsedLanguage = null;
  let maxLanguageCount = 0;

  if (totalRepos > 0) {
    Object.keys(languagesMap).forEach(lang => {
      const count = languagesMap[lang];
      // Percentage of total repositories
      const percentage = parseFloat(((count / totalRepos) * 100).toFixed(2));
      languageDistribution[lang] = {
        count,
        percentage
      };

      if (count > maxLanguageCount) {
        maxLanguageCount = count;
        mostUsedLanguage = lang;
      }
    });
  }

  // Account Age Calculation
  const createdAtDate = new Date(profile.created_at);
  const now = new Date();
  const timeDiff = Math.abs(now.getTime() - createdAtDate.getTime());
  const accountAgeYears = parseFloat((timeDiff / (1000 * 3600 * 24 * 365.25)).toFixed(2));

  // Followers to Following ratio
  const following = profile.following || 0;
  const followers = profile.followers || 0;
  const followersToFollowingRatio = following > 0 
    ? parseFloat((followers / following).toFixed(2)) 
    : parseFloat(followers.toFixed(2)); // avoid division by zero, return followers count as ratio or 0 if both are 0.

  return {
    total_repositories: totalRepos,
    total_stars_received: totalStars,
    total_forks_received: totalForks,
    most_starred_repo: mostStarredRepo,
    average_stars_per_repo: averageStars,
    average_forks_per_repo: averageForks,
    most_used_language: mostUsedLanguage,
    language_distribution: languageDistribution,
    repos_updated_last_6_months: reposUpdatedLast6Months,
    account_age_years: accountAgeYears,
    followers_to_following_ratio: followersToFollowingRatio
  };
};

module.exports = {
  calculateInsights
};
