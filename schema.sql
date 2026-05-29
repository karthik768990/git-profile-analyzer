-- Create database if not exists
CREATE DATABASE IF NOT EXISTS github_profile_analyzer;
USE github_profile_analyzer;

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  name VARCHAR(150),
  bio TEXT,
  public_repos INT DEFAULT 0,
  followers INT DEFAULT 0,
  following INT DEFAULT 0,
  github_created_at DATETIME,
  profile_url VARCHAR(255) NOT NULL,
  avatar_url VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_username (username)
) ENGINE=InnoDB;

-- Create profile_analysis table
CREATE TABLE IF NOT EXISTS profile_analysis (
  id INT AUTO_INCREMENT PRIMARY KEY,
  profile_id INT UNIQUE NOT NULL,
  
  -- Repository Insights
  total_repositories INT DEFAULT 0,
  total_stars_received INT DEFAULT 0,
  total_forks_received INT DEFAULT 0,
  most_starred_repo VARCHAR(255),
  average_stars_per_repo DECIMAL(10,2) DEFAULT 0.00,
  average_forks_per_repo DECIMAL(10,2) DEFAULT 0.00,
  
  -- Activity Insights
  most_used_language VARCHAR(50),
  language_distribution JSON,
  repos_updated_last_6_months INT DEFAULT 0,
  
  -- Profile Insights
  account_age_years DECIMAL(5,2) DEFAULT 0.00,
  followers_to_following_ratio DECIMAL(10,2) DEFAULT 0.00,
  
  -- Metadata
  last_analyzed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  INDEX idx_last_analyzed (last_analyzed_at)
) ENGINE=InnoDB;
