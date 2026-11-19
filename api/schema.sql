-- Tables for course accounts. The API creates them on its first run; you can also paste this
-- into phpMyAdmin. Works on MySQL 8 and MariaDB 10.4+.

CREATE TABLE IF NOT EXISTS learners (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email VARCHAR(190) NOT NULL,
  name VARCHAR(60) NOT NULL,
  pass_hash VARCHAR(255) NOT NULL,
  role ENUM('learner', 'teacher') NOT NULL DEFAULT 'learner',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_login DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS auth_tokens (
  selector CHAR(18) NOT NULL,
  validator_hash CHAR(64) NOT NULL,
  learner_id INT UNSIGNED NOT NULL,
  expires_at DATETIME NOT NULL,
  PRIMARY KEY (selector),
  KEY ix_learner (learner_id),
  CONSTRAINT fk_tokens_learner FOREIGN KEY (learner_id) REFERENCES learners (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS course_progress (
  learner_id INT UNSIGNED NOT NULL,
  course VARCHAR(40) NOT NULL,
  data MEDIUMTEXT NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (learner_id, course),
  CONSTRAINT fk_progress_learner FOREIGN KEY (learner_id) REFERENCES learners (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS auth_attempts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  kind VARCHAR(16) NOT NULL,
  ip_hash CHAR(64) NOT NULL,
  email VARCHAR(190) NULL,
  at DATETIME NOT NULL,
  PRIMARY KEY (id),
  KEY ix_ip (kind, ip_hash, at),
  KEY ix_email (kind, email, at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
