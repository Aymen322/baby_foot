// Chat Message model for BabyFoot Manager

class ChatMessage {
  constructor(data) {
    this.id = data.id;
    this.username = data.username;
    this.message = data.message;
    this.created_at = data.created_at;
  }

  // Get all messages
  static async getAll(limit = 50) {
    const db = require('../db');
    const result = await db.query(
      'SELECT * FROM chat_messages ORDER BY created_at DESC LIMIT $1', 
      [limit]
    );
    return result.rows.map(row => new ChatMessage(row)).reverse();
  }

  // Create a new message
  static async create(messageData) {
    const db = require('../db');
    const query = `
      INSERT INTO chat_messages 
      (username, message)
      VALUES ($1, $2)
      RETURNING *
    `;
    const values = [
      messageData.username,
      messageData.message
    ];
    
    const result = await db.query(query, values);
    return new ChatMessage(result.rows[0]);
  }
}

module.exports = ChatMessage;