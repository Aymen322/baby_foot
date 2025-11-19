// Game model for BabyFoot Manager

class Game {
  constructor(data) {
    this.id = data.id;
    this.player1_team1 = data.player1_team1;
    this.player2_team1 = data.player2_team1;
    this.player1_team2 = data.player1_team2;
    this.player2_team2 = data.player2_team2;
    this.score_team1 = data.score_team1 || 0;
    this.score_team2 = data.score_team2 || 0;
    this.is_finished = data.is_finished || false;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  // Get all games
  static async getAll() {
    const db = require('../db');
    const result = await db.query('SELECT * FROM games ORDER BY created_at DESC');
    return result.rows.map(row => new Game(row));
  }

  // Get game by ID
  static async getById(id) {
    const db = require('../db');
    const result = await db.query('SELECT * FROM games WHERE id = $1', [id]);
    return result.rows.length ? new Game(result.rows[0]) : null;
  }

  // Create a new game
  static async create(gameData) {
    const db = require('../db');
    const query = `
      INSERT INTO games 
      (player1_team1, player2_team1, player1_team2, player2_team2, score_team1, score_team2, is_finished)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const values = [
      gameData.player1_team1,
      gameData.player2_team1,
      gameData.player1_team2,
      gameData.player2_team2,
      gameData.score_team1 || 0,
      gameData.score_team2 || 0,
      gameData.is_finished || false
    ];
    
    const result = await db.query(query, values);
    return new Game(result.rows[0]);
  }

  // Update a game
  static async update(id, gameData) {
    const db = require('../db');
    const query = `
      UPDATE games 
      SET player1_team1 = $1, player2_team1 = $2, player1_team2 = $3, player2_team2 = $4, 
          score_team1 = $5, score_team2 = $6, is_finished = $7, updated_at = CURRENT_TIMESTAMP
      WHERE id = $8
      RETURNING *
    `;
    const values = [
      gameData.player1_team1,
      gameData.player2_team1,
      gameData.player1_team2,
      gameData.player2_team2,
      gameData.score_team1,
      gameData.score_team2,
      gameData.is_finished,
      id
    ];
    
    const result = await db.query(query, values);
    return result.rows.length ? new Game(result.rows[0]) : null;
  }

  // Delete a game
  static async delete(id) {
    const db = require('../db');
    const result = await db.query('DELETE FROM games WHERE id = $1 RETURNING *', [id]);
    return result.rows.length ? new Game(result.rows[0]) : null;
  }

  // Get count of ongoing games
  static async getOngoingCount() {
    const db = require('../db');
    const result = await db.query('SELECT COUNT(*) FROM games WHERE is_finished = false');
    return parseInt(result.rows[0].count);
  }
}

module.exports = Game;