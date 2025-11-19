// BabyFoot Manager Frontend Application

class BabyFootManager {
    constructor() {
        this.games = [];
        this.ws = null;
        this.init();
    }

    init() {
        // Connect to WebSocket server
        this.connectWebSocket();
        
        // Setup form event listeners
        this.setupEventListeners();
        
        // Load initial data
        this.loadInitialData();
    }

    connectWebSocket() {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}`;
        
        this.ws = new WebSocket(wsUrl);
        
        this.ws.onopen = () => {
            console.log('Connected to WebSocket server');
        };
        
        this.ws.onmessage = (event) => {
            const message = JSON.parse(event.data);
            this.handleWebSocketMessage(message);
        };
        
        this.ws.onclose = () => {
            console.log('Disconnected from WebSocket server');
            // Try to reconnect after 3 seconds
            setTimeout(() => this.connectWebSocket(), 3000);
        };
        
        this.ws.onerror = (error) => {
            console.error('WebSocket error:', error);
        };
    }

    handleWebSocketMessage(message) {
        switch (message.type) {
            case 'INITIAL_GAMES':
                this.games = message.data;
                this.renderGames();
                break;
                
            case 'INITIAL_CHAT_MESSAGES':
                this.renderChatMessages(message.data);
                break;
                
            case 'ONGOING_COUNT':
                this.updateOngoingCount(message.data.count);
                break;
                
            case 'GAME_CREATED':
                this.games.unshift(message.data);
                this.renderGames();
                this.updateOngoingCount();
                break;
                
            case 'GAME_UPDATED':
                const index = this.games.findIndex(game => game.id === message.data.id);
                if (index !== -1) {
                    this.games[index] = message.data;
                    this.renderGames();
                    this.updateOngoingCount();
                }
                break;
                
            case 'GAME_DELETED':
                this.games = this.games.filter(game => game.id !== message.data.id);
                this.renderGames();
                this.updateOngoingCount();
                break;
                
            case 'CHAT_MESSAGE':
                this.addChatMessage(message.data);
                break;
                
            case 'GAMES_LIST':
                this.games = message.data;
                this.renderGames();
                break;
        }
    }

    setupEventListeners() {
        // Game form submission
        const gameForm = document.getElementById('game-form');
        gameForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.createGame();
        });
        
        // Chat form submission
        const chatForm = document.getElementById('chat-form');
        chatForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.sendChatMessage();
        });
    }

    loadInitialData() {
        // Request initial games data
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({ type: 'GET_GAMES' }));
            this.ws.send(JSON.stringify({ type: 'GET_ONGOING_COUNT' }));
        }
    }

    createGame() {
        const player1Team1 = document.getElementById('player1-team1').value.trim();
        const player2Team1 = document.getElementById('player2-team1').value.trim();
        const player1Team2 = document.getElementById('player1-team2').value.trim();
        const player2Team2 = document.getElementById('player2-team2').value.trim();
        
        if (!player1Team1 || !player1Team2) {
            alert('Please enter at least one player for each team');
            return;
        }
        
        const gameData = {
            player1_team1: player1Team1,
            player2_team1: player2Team1 || null,
            player1_team2: player1Team2,
            player2_team2: player2Team2 || null,
            score_team1: 0,
            score_team2: 0,
            is_finished: false
        };
        
        // Create game via REST API
        fetch('/api/games', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(gameData)
        })
        .then(response => response.json())
        .then(data => {
            // Reset form
            document.getElementById('game-form').reset();
        })
        .catch(error => {
            console.error('Error creating game:', error);
            alert('Error creating game');
        });
    }

    finishGame(gameId) {
        const game = this.games.find(g => g.id === gameId);
        if (!game) return;
        
        const updatedGame = {
            ...game,
            is_finished: true
        };
        
        // Update game via REST API
        fetch(`/api/games/${gameId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updatedGame)
        })
        .catch(error => {
            console.error('Error finishing game:', error);
            alert('Error finishing game');
        });
    }

    deleteGame(gameId) {
        if (!confirm('Are you sure you want to delete this game?')) {
            return;
        }
        
        // Delete game via REST API
        fetch(`/api/games/${gameId}`, {
            method: 'DELETE'
        })
        .then(response => response.json())
        .then(data => {
            // Game will be removed via WebSocket notification
        })
        .catch(error => {
            console.error('Error deleting game:', error);
            alert('Error deleting game');
        });
    }

    renderGames() {
        const gamesList = document.getElementById('games-list');
        gamesList.innerHTML = '';
        
        if (this.games.length === 0) {
            gamesList.innerHTML = '<p>No games available. Create one above!</p>';
            return;
        }
        
        this.games.forEach(game => {
            const gameElement = this.createGameElement(game);
            gamesList.appendChild(gameElement);
        });
    }

    createGameElement(game) {
        const gameCard = document.createElement('div');
        gameCard.className = `game-card ${game.is_finished ? 'finished' : ''}`;
        gameCard.dataset.id = game.id;
        
        // Format player names
        const team1Players = game.player2_team1 
            ? `${game.player1_team1} & ${game.player2_team1}`
            : game.player1_team1;
            
        const team2Players = game.player2_team2 
            ? `${game.player1_team2} & ${game.player2_team2}`
            : game.player1_team2;
        
        gameCard.innerHTML = `
            <div class="game-header">
                <div class="game-title">${team1Players} vs ${team2Players}</div>
            </div>
            <div class="game-score">
                <span class="team-score">${game.score_team1}</span>
                -
                <span class="team-score">${game.score_team2}</span>
            </div>
            <div class="actions">
                ${!game.is_finished ? 
                    `<button class="btn-finish" onclick="app.finishGame(${game.id})">Finish Game</button>` : 
                    ''
                }
                <button class="btn-delete" onclick="app.deleteGame(${game.id})">Delete</button>
            </div>
        `;
        
        return gameCard;
    }

    updateOngoingCount(count = null) {
        if (count === null) {
            // Calculate ongoing count from current games
            count = this.games.filter(game => !game.is_finished).length;
        }
        
        const countElement = document.getElementById('ongoing-count');
        countElement.textContent = `Ongoing games: ${count}`;
    }

    // Chat functionality (bonus feature)
    sendChatMessage() {
        const username = document.getElementById('username').value.trim();
        const message = document.getElementById('message').value.trim();
        
        if (!username || !message) {
            alert('Please enter both your name and a message');
            return;
        }
        
        const messageData = {
            username: username,
            message: message
        };
        
        // Send message via REST API
        fetch('/api/chat/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(messageData)
        })
        .then(response => response.json())
        .then(data => {
            // Clear message input
            document.getElementById('message').value = '';
        })
        .catch(error => {
            console.error('Error sending message:', error);
            alert('Error sending message');
        });
    }

    addChatMessage(message) {
        const messagesContainer = document.getElementById('chat-messages');
        const messageElement = this.createMessageElement(message);
        messagesContainer.appendChild(messageElement);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    renderChatMessages(messages) {
        const messagesContainer = document.getElementById('chat-messages');
        messagesContainer.innerHTML = '';
        
        messages.forEach(message => {
            const messageElement = this.createMessageElement(message);
            messagesContainer.appendChild(messageElement);
        });
        
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    createMessageElement(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message';
        
        // Format timestamp
        const date = new Date(message.created_at);
        const timeString = date.toLocaleTimeString();
        
        messageDiv.innerHTML = `
            <div class="message-header">
                ${message.username}
                <span class="message-time">${timeString}</span>
            </div>
            <div class="message-text">${message.message}</div>
        `;
        
        return messageDiv;
    }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new BabyFootManager();
});