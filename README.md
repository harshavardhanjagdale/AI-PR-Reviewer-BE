# AI PR Reviewer - Backend Server

Backend API for AI-powered GitHub Pull Request Reviewer.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy environment variables:
```bash
cp .env.example .env
```

3. Configure `.env`:
   - Get GitHub OAuth credentials from https://github.com/settings/developers
   - Get OpenAI API key from https://platform.openai.com/api-keys
   - Set `FRONTEND_URL` to your Angular app URL (default: http://localhost:4200)

4. Run the server:
```bash
npm run dev    # Development mode with auto-reload
npm start      # Production mode
```

## API Endpoints

### Authentication
- `POST /api/auth/callback` - Exchange OAuth code for token
- `GET /api/auth/me` - Get current user (requires Bearer token)
- `POST /api/auth/logout` - Logout

### Repositories
- `GET /api/repos` - Get user repositories (requires auth)
- `GET /api/repos/:owner/:repo/pulls` - Get PRs for a repo (requires auth)
- `GET /api/repos/:owner/:repo/pulls/:number/diff` - Get PR diff (requires auth)
- `POST /api/repos/:owner/:repo/pulls/:number/comment` - Post comment to PR (requires auth)

### Analysis
- `POST /api/analyze` - Analyze PR diff using AI

## Environment Variables

- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment (development/production)
- `GITHUB_CLIENT_ID` - GitHub OAuth client ID
- `GITHUB_CLIENT_SECRET` - GitHub OAuth client secret
- `OPENAI_API_KEY` - OpenAI API key
- `FRONTEND_URL` - Frontend application URL
