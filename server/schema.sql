-- BabyFoot Manager Database Schema

-- Create games table
CREATE TABLE IF NOT EXISTS games (
    id SERIAL PRIMARY KEY,
    player1_team1 VARCHAR(100) NOT NULL,
    player2_team1 VARCHAR(100),
    player1_team2 VARCHAR(100) NOT NULL,
    player2_team2 VARCHAR(100),
    score_team1 INTEGER DEFAULT 0,
    score_team2 INTEGER DEFAULT 0,
    is_finished BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create chat_messages table for bonus feature
CREATE TABLE IF NOT EXISTS chat_messages (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

--Index
CREATE INDEX IF NOT EXISTS idx_games_is_finished ON games(is_finished);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON chat_messages(created_at);