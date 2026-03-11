import express from 'express';
import { exchangeCodeForToken, getCurrentUser } from '../services/github.service.js';

const router = express.Router();

// In-memory token storage (for demo purposes)
// In production, use Redis or database
const tokenStore = new Map();

/**
 * Exchange GitHub OAuth code for access token
 * POST /api/auth/callback
 */
router.post('/callback', async (req, res, next) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({ error: 'Authorization code is required' });
    }

    // Exchange code for access token
    const tokenData = await exchangeCodeForToken(code);
    const accessToken = tokenData.access_token;

    // Get user info
    const user = await getCurrentUser(accessToken);
    const userId = user.id.toString();

    // Store token (in-memory)
    tokenStore.set(userId, {
      accessToken,
      user,
      expiresAt: Date.now() + (tokenData.expires_in * 1000)
    });

    res.json({
      success: true,
      token: userId, // Return user ID as session token
      user: {
        id: user.id,
        login: user.login,
        name: user.name,
        avatar_url: user.avatar_url
      }
    });
  } catch (error) {
    console.error('OAuth callback error:', error);
    next(error);
  }
});

/**
 * Get current user session
 * GET /api/auth/me
 */
router.get('/me', async (req, res, next) => {
  try {
    const sessionToken = req.headers.authorization?.replace('Bearer ', '');

    if (!sessionToken) {
      return res.status(401).json({ error: 'No session token provided' });
    }

    const session = tokenStore.get(sessionToken);

    if (!session || Date.now() > session.expiresAt) {
      tokenStore.delete(sessionToken);
      return res.status(401).json({ error: 'Invalid or expired session' });
    }

    res.json({
      success: true,
      user: {
        id: session.user.id,
        login: session.user.login,
        name: session.user.name,
        avatar_url: session.user.avatar_url
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Logout
 * POST /api/auth/logout
 */
router.post('/logout', (req, res) => {
  const sessionToken = req.headers.authorization?.replace('Bearer ', '');
  
  if (sessionToken) {
    tokenStore.delete(sessionToken);
  }

  res.json({ success: true, message: 'Logged out successfully' });
});

/**
 * Get access token for a session (internal use)
 */
export function getAccessToken(sessionToken) {
  const session = tokenStore.get(sessionToken);
  
  if (!session || Date.now() > session.expiresAt) {
    if (session) {
      tokenStore.delete(sessionToken);
    }
    return null;
  }

  return session.accessToken;
}

export default router;
