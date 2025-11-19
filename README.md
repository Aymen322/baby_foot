# BabyFoot Manager

This is a real-time web app for managing foosball games with collaborative features. I built it following the requirements you provided.

## What it does

- Create, delete, and finish foosball games
- Real-time updates across all connected clients 
- Finished games are visually distinct
- Shows a counter of ongoing games
- Has a built-in chat system 
- Everything updates in real-time

## Tech Stack

- **Backend**: Node.js with Express
- **Database**: PostgreSQL (plain SQL, no ORM)
- **Real-time**: WebSocket
- **Frontend**: Vanilla JavaScript (no frameworks)
- **Styling**: Pure CSS

## What you need

- Node.js (v14 or higher)
- PostgreSQL (v10 or higher) or Docker

## Getting it running

### 1. Get the code

```bash
git clone <repository-url>
cd babyfoot-manager
```

### 2. Set up the backend

```bash
cd server
npm install
```

### 3. Database setup

You can use either a local PostgreSQL install or Docker:

#### Local PostgreSQL

1. Install PostgreSQL
2. Create the database:

```sql
CREATE DATABASE babyfoot_manager;
```

3. Create a user (optional):

```sql
CREATE USER babyfoot_user WITH PASSWORD 'pick_a_good_password';
GRANT ALL PRIVILEGES ON DATABASE babyfoot_manager TO babyfoot_user;
```

#### Docker PostgreSQL

1. Make sure Docker is running
2. Start the container:

```bash
docker run --name babyfoot-postgres -e POSTGRES_PASSWORD=your_password -e POSTGRES_USER=postgres -e POSTGRES_DB=babyfoot_manager -p 5434:5432 -d postgres:13
```

3. Load the schema:

```bash
docker cp server/schema.sql babyfoot-postgres:/schema.sql
docker exec babyfoot-postgres psql -U postgres -d babyfoot_manager -f /schema.sql
```

### 4. Environment config

Create a `.env` file in the server directory:

For local PostgreSQL:
```
DB_USER=your_username
DB_HOST=localhost
DB_NAME=babyfoot_manager
DB_PASSWORD=your_password
DB_PORT=5432
PORT=3000
```

For Docker:
```
DB_USER=postgres
DB_HOST=localhost
DB_NAME=babyfoot_manager
DB_PASSWORD=your_password
DB_PORT=5434
PORT=3000
```

### 5. Start it up

```bash
node server.js
```

The app will be at http://localhost:3000

## API endpoints

### Games

- `GET /api/games` - Get all games
- `POST /api/games` - Create a new game
- `PUT /api/games/:id` - Update a game
- `DELETE /api/games/:id` - Delete a game
- `GET /api/games/ongoing-count` - Get count of ongoing games

### Chat

- `GET /api/chat/messages` - Get chat messages
- `POST /api/chat/messages` - Post a new chat message

## WebSocket events

- `INITIAL_GAMES` - Initial games list
- `INITIAL_CHAT_MESSAGES` - Initial chat messages
- `ONGOING_COUNT` - Ongoing games count
- `GAME_CREATED` - New game created
- `GAME_UPDATED` - Game updated
- `GAME_DELETED` - Game deleted
- `CHAT_MESSAGE` - New chat message

## Development

```bash
cd server
node server.js
```

Frontend files are in the client/ directory and served statically.

## Troubleshooting

### Local PostgreSQL issues
- Make sure PostgreSQL is running
- Check your .env credentials
- Verify babyfoot_manager database exists

### Docker issues
- Check if container is running: `docker ps`
- Start container: `docker start babyfoot-postgres`
- Restart: `docker stop babyfoot-postgres && docker rm babyfoot-postgres`

## Author

MOHAMED AYMEN ZOUARI - Software Engineer

## License

MIT License