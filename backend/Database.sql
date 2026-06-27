CREATE DATABASE job_tracker;

USE job_tracker;

CREATE TABLE applied_jobs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company VARCHAR(255),
  position VARCHAR(255),
  location VARCHAR(255),
  type VARCHAR(100),
  date DATE,
  status VARCHAR(100),
  followUp DATE,
  contact VARCHAR(255),
  salary VARCHAR(255),
  link TEXT,
  notes TEXT
);

CREATE TABLE pending_jobs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company VARCHAR(255),
  position VARCHAR(255),
  location VARCHAR(255),
  type VARCHAR(100),
  deadline DATE,
  salary VARCHAR(255),
  link TEXT,
  priority VARCHAR(100),
  notes TEXT
);