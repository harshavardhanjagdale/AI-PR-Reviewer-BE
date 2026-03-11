import express from 'express';
import { getAccessToken } from './auth.routes.js';
import { 
  getUserRepositories, 
  getPullRequests, 
  getPullRequestDiff,
  postPRComment 
} from '../services/github.service.js';

const router = express.Router();

// Middleware to authenticate requests
const authenticate = (req, res, next) => {
  const sessionToken = req.headers.authorization?.replace('Bearer ', '');
  
  if (!sessionToken) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const accessToken = getAccessToken(sessionToken);
  
  if (!accessToken) {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }

  req.accessToken = accessToken;
  next();
};

/**
 * Get user repositories
 * GET /api/repos
 */
router.get('/', authenticate, async (req, res, next) => {
  try {
    const repos = await getUserRepositories(req.accessToken);
    
    const simplifiedRepos = repos.map(repo => ({
      name: repo.name,
      full_name: repo.full_name
    }));

    res.json(simplifiedRepos);
  } catch (error) {
    next(error);
  }
});

/**
 * Get pull requests for a repository
 * GET /api/repos/:owner/:repo/pulls
 */
router.get('/:owner/:repo/pulls', authenticate, async (req, res, next) => {
  try {
    const { owner, repo } = req.params;
    const pulls = await getPullRequests(req.accessToken, owner, repo);
    
    const simplifiedPulls = pulls.map(pr => ({
      number: pr.number,
      title: pr.title,
      state: pr.state,
      user: pr.user.login,
      created_at: pr.created_at
    }));

    res.json(simplifiedPulls);
  } catch (error) {
    next(error);
  }
});

/**
 * Get PR diff
 * GET /api/repos/:owner/:repo/pulls/:number/diff
 */
router.get('/:owner/:repo/pulls/:number/diff', authenticate, async (req, res, next) => {
  try {
    const { owner, repo, number } = req.params;
    const diff = await getPullRequestDiff(req.accessToken, owner, repo, number);
    
    res.set('Content-Type', 'text/plain');
    res.send(diff);
  } catch (error) {
    next(error);
  }
});

/**
 * Post comment to PR
 * POST /api/repos/:owner/:repo/pulls/:number/comment
 */
router.post('/:owner/:repo/pulls/:number/comment', authenticate, async (req, res, next) => {
  try {
    const { owner, repo, number } = req.params;
    const { comment } = req.body;

    if (!comment) {
      return res.status(400).json({ error: 'Comment is required' });
    }

    await postPRComment(req.accessToken, owner, repo, number, comment);
    
    res.json({ success: true, message: 'Comment posted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
