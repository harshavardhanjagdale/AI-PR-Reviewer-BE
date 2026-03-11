import express from 'express';
import { analyzePR } from '../services/openai.service.js';

const router = express.Router();

/**
 * Analyze PR diff using AI
 * POST /api/analyze
 */
router.post('/', async (req, res, next) => {
  try {
    const { diff } = req.body;

    if (!diff) {
      return res.status(400).json({ error: 'Diff is required' });
    }

    const analysis = await analyzePR(diff);
    
    res.json(analysis);
  } catch (error) {
    console.error('Analysis error:', error);
    next(error);
  }
});

export default router;
