# ComicBook

A full-stack MERN application to generate AI-powered comic panels, publish stories, and interact through voting and comments.

## Tech Stack

- Frontend: React 19, Vite 7, Tailwind CSS 4, Auth0 React SDK
- Backend: Node.js, Express, MongoDB (Mongoose), Auth0 JWT middleware
- AI/Image Pipeline: OpenRouter (Gemini image model) + Cloudinary image hosting

## Features

- Auth0-based login/logout and protected actions
- AI comic generation with 1-6 panels
- Public/private story publishing
- Story feed with pagination
- Upvote/downvote with one vote per user per story
- Story comments (create/delete with ownership checks)
- User profile and user-specific story views

## Monorepo Structure

- `backend/` Express API and MongoDB models
- `frontend/` React client application

## Prerequisites

- Node.js 18+
- npm 9+
- MongoDB instance (local or cloud)
- Auth0 tenant and API configured
- Cloudinary account
- OpenRouter API key

## Environment Variables

Create `.env` files in both `backend/` and `frontend/`.

### Backend `.env` (`backend/.env`)

```env
PORT=3000
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<dbName>

# Auth0 API validation
AUTH0_DOMAIN=your-tenant.us.auth0.com
AUTH0_AUDIENCE=your-auth0-api-audience

# CORS
FRONTEND_URL=http://localhost:5173
ALLOWED_ORIGINS=http://localhost:5173

# AI provider
OPENROUTER_API_KEY=your_openrouter_api_key

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Optional
NODE_ENV=development
```

### Frontend `.env` (`frontend/.env`)

```env
VITE_API_URL=http://localhost:3000

VITE_AUTH0_DOMAIN=your-tenant.us.auth0.com
VITE_AUTH0_CLIENT_ID=your_auth0_spa_client_id
VITE_AUTH0_REDIRECT_URI=http://localhost:5173
VITE_AUTH0_AUDIENCE=your-auth0-api-audience
VITE_AUTH0_SCOPE=openid profile email
```

## Installation

Install dependencies for both apps:

```bash
cd backend
npm install

cd ../frontend
npm install
```

## Running the Project

Run backend (terminal 1):

```bash
cd backend
npm run dev
```

Run frontend (terminal 2):

```bash
cd frontend
npm run dev
```

Default local URLs:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000`

## Useful Scripts

### Backend (`backend/package.json`)

- `npm run dev` - Start API with nodemon
- `npm start` - Start API with Node

### Frontend (`frontend/package.json`)

- `npm run dev` - Start Vite dev server
- `npm run build` - Production build
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## API Overview

Base URL: `http://localhost:3000`

### Health

- `GET /` - API status
- `GET /health` - health/auth config check

### AI

- `GET /ai/test` - AI route test
- `POST /ai/generate` (auth required)

Request body:

```json
{
  "prompt": "A superhero cat saving a city from robot pigeons",
  "provider": "gemini",
  "panels": 4
}
```

### Stories

- `GET /stories/public?page=1&limit=10`
- `GET /stories/:id`
- `GET /stories/my-stories` (auth required)
- `POST /stories` (auth required)
- `PUT /stories/:id` (auth required, owner only)
- `DELETE /stories/:id` (auth required, owner only)
- `POST /stories/:id/vote` (auth required)
- `DELETE /stories/:id/vote` (auth required)
- `PATCH /stories/:id/visibility` (auth required, owner only)

### Comments

- `GET /stories/:storyId/comments`
- `POST /stories/:storyId/comments` (auth required)
- `DELETE /stories/:storyId/comments/:commentId` (auth required, owner only)

### Users

- `GET /users/me` (auth required)
- `PUT /users/me` (auth required)
- `GET /users/:id/stories`

## Request Notes

- Protected endpoints require `Authorization: Bearer <access_token>`.
- Story creation currently validates `title` and `images` as required fields.
- Images are uploaded to Cloudinary and stored as URL + sequence index.

## Deployment Notes

- Set production CORS origins in `ALLOWED_ORIGINS`.
- Ensure Auth0 app callback/logout URLs match deployed frontend URL.
- Use strong, private credentials for MongoDB, Auth0, Cloudinary, and OpenRouter.

## Troubleshooting

- `401 Unauthorized`: Verify Auth0 domain/audience and token audience.
- `CORS Not allowed`: Ensure frontend origin is present in `ALLOWED_ORIGINS`.
- `Cloudinary configuration error`: Check all Cloudinary env values.
- AI generation failures: Verify `OPENROUTER_API_KEY` and API quota.

## Existing Docs

- Story-specific endpoint notes: `backend/STORY_API.md`
