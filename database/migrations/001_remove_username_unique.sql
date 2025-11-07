-- Migration: Remove UNIQUE constraint from username column
-- Date: 2025-11-04
-- Description: Allow duplicate usernames (only email must be unique)

USE iconnect;

-- Drop the unique index on username
ALTER TABLE users DROP INDEX username;

-- Add a regular index on username (for performance, but not unique)
ALTER TABLE users ADD INDEX idx_username (username);

