import { Router, Request, Response } from 'express';
import { verifyToken } from '../middleware/auth.js';
import { Analysis } from '../models/Analysis.js';

const router = Router();

// Save analysis result
router.post(
  '/save',
  verifyToken,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { code1, code2, similarity, details } = req.body;

      console.log('Save analysis request:', { code1: code1?.substring(0, 20), code2: code2?.substring(0, 20), similarity, details });

      // Manual validation
      if (!code1 || typeof code1 !== 'string' || code1.trim().length === 0) {
        res.status(400).json({ error: 'Code 1 is required' });
        return;
      }

      if (!code2 || typeof code2 !== 'string' || code2.trim().length === 0) {
        res.status(400).json({ error: 'Code 2 is required' });
        return;
      }

      if (typeof similarity !== 'number' || similarity < 0 || similarity > 100) {
        res.status(400).json({ error: 'Similarity must be a number between 0-100' });
        return;
      }

      // Create details object with defaults if not provided
      const analysisDetails = {
        tokenSimilarity: details?.tokenSimilarity || 0,
        structureSimilarity: details?.structureSimilarity || 0,
        logicMatch: details?.logicMatch || false,
      };

      const analysis = await Analysis.create({
        userId: req.userId,
        code1,
        code2,
        similarity,
        details: analysisDetails,
      });

      console.log('Analysis saved successfully:', analysis.id);
      res.status(201).json(analysis);
    } catch (error) {
      console.error('Save analysis error:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to save analysis' });
    }
  }
);

// Get user's analysis history
router.get(
  '/history',
  verifyToken,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const analyses = await Analysis.findByUserId(req.userId, 50, 0);
      res.json(analyses);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch history' });
    }
  }
);

// Get specific analysis
router.get(
  '/:id',
  verifyToken,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const analysis = await Analysis.findById(req.params.id);

      if (!analysis) {
        res.status(404).json({ error: 'Analysis not found' });
        return;
      }

      if (analysis.user_id !== req.userId) {
        res.status(403).json({ error: 'Unauthorized' });
        return;
      }

      res.json(analysis);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch analysis' });
    }
  }
);

// Delete analysis
router.delete(
  '/:id',
  verifyToken,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const analysis = await Analysis.findById(req.params.id);

      if (!analysis) {
        res.status(404).json({ error: 'Analysis not found' });
        return;
      }

      if (analysis.user_id !== req.userId) {
        res.status(403).json({ error: 'Unauthorized' });
        return;
      }

      await Analysis.deleteById(req.params.id);
      res.json({ message: 'Analysis deleted' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete analysis' });
    }
  }
);

export default router;
