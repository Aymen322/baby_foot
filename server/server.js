// Main server file for BabyFoot Manager

require('dotenv').config();
const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const path = require('path');

// Import models and managers
const Game = require('./models/game');
const ChatMessage = require('./models/chatMessage');
const WebSocketManager = require('./websocket');
const { initDatabase } = require('./db');

// Initialize Express app
const app = express();
const server = http.createServer(app);

// Initialize WebSocket server
const wss = new WebSocket.Server({ server });
const wsManager = new WebSocketManager();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client')));

// Initialize database
initDatabase().catch(console.error);

// REST API Routes
app.get('/api/games', async (req, res) => {
  try {
    const games = await Game.getAll();
    res.json(games);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/games', async (req, res) => {
  try {
    const game = await Game.create(req.body);
    // Tell everyone a game was created
    wsManager.broadcast({
      type: 'GAME_CREATED',
      data: game
    });
    res.status(201).json(game);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/games/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const game = await Game.update(id, req.body);
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }
    // Tell everyone a game was updated
    wsManager.broadcast({
      type: 'GAME_UPDATED',
      data: game
    });
    res.json(game);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/games/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const game = await Game.delete(id);
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }
    // Tell everyone a game was deleted
    wsManager.broadcast({
      type: 'GAME_DELETED',
      data: { id: parseInt(id) }
    });
    res.json({ message: 'Game deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/games/ongoing-count', async (req, res) => {
  try {
    const count = await Game.getOngoingCount();
    res.json({ count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Chat routes (bonus feature)
app.get('/api/chat/messages', async (req, res) => {
  try {
    const messages = await ChatMessage.getAll();
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/chat/messages', async (req, res) => {
  try {
    const message = await ChatMessage.create(req.body);
    // Tell everyone about the new message
    wsManager.broadcast({
      type: 'CHAT_MESSAGE',
      data: message
    });
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// WebSocket connection handling
wss.on('connection', (ws) => {
  console.log('New client connected');
  wsManager.addClient(ws);
  
  // Send initial data to the new client
  Game.getAll().then(games => {
    wsManager.sendToClient(ws, {
      type: 'INITIAL_GAMES',
      data: games
    });
  });
  
  ChatMessage.getAll().then(messages => {
    wsManager.sendToClient(ws, {
      type: 'INITIAL_CHAT_MESSAGES',
      data: messages
    });
  });
  
  Game.getOngoingCount().then(count => {
    wsManager.sendToClient(ws, {
      type: 'ONGOING_COUNT',
      data: { count }
    });
  });
  
  // Handle messages from clients
  ws.on('message', async (message) => {
    try {
      const data = JSON.parse(message);
      
      switch (data.type) {
        case 'GET_GAMES':
          const games = await Game.getAll();
          wsManager.sendToClient(ws, {
            type: 'GAMES_LIST',
            data: games
          });
          break;
          
        case 'GET_ONGOING_COUNT':
          const count = await Game.getOngoingCount();
          wsManager.sendToClient(ws, {
            type: 'ONGOING_COUNT',
            data: { count }
          });
          break;
      }
    } catch (err) {
      console.error('Error handling WebSocket message:', err);
    }
  });
});

// Serve the frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`WebSocket server listening on ws://localhost:${PORT}`);
});