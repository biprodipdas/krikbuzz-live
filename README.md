# Krikbuzz Live – Live Cricket Match Centre with AI

Krikbuzz Live is a full-stack, mobile-friendly cricket match centre that provides live match updates, ball-by-ball commentary, AI-generated insights, fan predictions, leaderboard rankings, and real-time fan chat.

## Features

- **Live Scoreboard:** Displays live runs, wickets, overs, and run rate.
- **Ball-by-Ball Updates:** Shows every delivery in real time.
- **AI Commentary:** Generates AI-powered commentary for match events.
- **Fan Predictions:** Allows users to predict the runs scored in an over.
- **Leaderboard:** Displays user rankings based on prediction points.
- **Fan Chat:** Supports real-time chat between fans.
- **Ask the Match:** Answers cricket-related questions using stored match data.
- **Real-Time Communication:** WebSocket-powered live updates.
- **Authentication:** User registration, login, and protected APIs.
- **Admin Simulation:** Allows authorized admins to manually trigger demo balls.
- **Automatic Ball Simulator:** Continuously generates demo match deliveries.

## Tech Stack

### Frontend
- React
- Vite
- Tailwind CSS
- Axios
- Lucide React

### Backend
- Node.js
- Express.js
- PostgreSQL
- Prisma ORM
- JSON Web Token (JWT)
- WebSocket (`ws`)
- Gemini API for AI-powered features

## Project Structure

```text
krikbuzz-live/
├── frontend/
│   ├── src/
│   └── package.json
├── backend/
│   ├── src/
│   ├── prisma/
│   ├── server.js
│   └── package.json
└── README.md
```

## Prerequisites

- Node.js and npm
- PostgreSQL database
- Gemini API key

## Installation and Setup

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd krikbuzz-live
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory and configure the required environment variables.

Example:

```env
PORT=4000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
```

Configure any additional environment variables required by your project.

Run Prisma migrations if required:

```bash
npx prisma migrate deploy
npx prisma generate
```

Start the backend:

```bash
npm run dev
```

The backend runs on:

`http://localhost:4000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Demo Match

The application uses a continuously running demo match with the match ID:

`demo`

The backend simulator automatically generates deliveries and broadcasts live updates through WebSockets.

## Security

- Password-based authentication.
- JWT-protected routes.
- Admin-only simulation endpoint.
- Environment variables for secrets and API credentials.

## Notes

- A running PostgreSQL database is required.
- AI-powered features require a valid Gemini API key.
- Do not commit `.env` files or expose API keys.
- This project is developed as a full-stack developer assignment.

## Author

**Biprodip Das**

Full Stack Developer