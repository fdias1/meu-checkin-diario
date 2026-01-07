-- Schema for checkins table
-- This can be executed via Vercel dashboard or will be created automatically on first API call

CREATE TABLE IF NOT EXISTS checkins (
  id SERIAL PRIMARY KEY,
  date DATE NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

