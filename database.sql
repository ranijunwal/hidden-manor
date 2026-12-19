-- Hidden Manor — MySQL Database Setup for XAMPP

CREATE DATABASE IF NOT EXISTS dhundho_toh_jaano
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE dhundho_toh_jaano;

CREATE TABLE IF NOT EXISTS scores (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  player_name VARCHAR(20) NOT NULL,
  level TINYINT UNSIGNED NOT NULL,
  score INT UNSIGNED NOT NULL,
  time_remaining SMALLINT UNSIGNED NOT NULL,
  time_taken SMALLINT UNSIGNED NOT NULL,
  stars TINYINT UNSIGNED NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_leaderboard (score DESC, level DESC, time_remaining DESC, created_at ASC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
