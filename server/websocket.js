// WebSocket manager for real-time communication

class WebSocketManager {
  constructor() {
    this.clients = new Set();
  }

  // Add a client to the WebSocket server
  addClient(ws) {
    this.clients.add(ws);
    
    // Remove client when disconnected
    ws.on('close', () => {
      this.clients.delete(ws);
    });
    
    // Handle errors
    ws.on('error', () => {
      this.clients.delete(ws);
    });
  }

  // Broadcast message to all connected clients
  broadcast(message) {
    const data = typeof message === 'string' ? message : JSON.stringify(message);
    
    this.clients.forEach(client => {
      if (client.readyState === 1) { // WebSocket.OPEN
        client.send(data);
      }
    });
  }

  // Send message to a specific client
  sendToClient(ws, message) {
    if (ws.readyState === 1) { // WebSocket.OPEN
      const data = typeof message === 'string' ? message : JSON.stringify(message);
      ws.send(data);
    }
  }
}

module.exports = WebSocketManager;