import express from 'express';
import type { SupportedLanguage } from '../db.ts';
import { requireAuth, requireRole } from '../middleware/auth.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import { extractJobFromTranscript, extractSearchFromTranscript } from '../services/extractionService.ts';

const router = express.Router();

router.post('/extract-job', requireAuth, requireRole('employer'), async (req: AuthenticatedRequest, res) => {
  try {
    const transcript = typeof req.body?.transcript === 'string' ? req.body.transcript.trim() : '';
    const language = (['en', 'hi', 'kn'].includes(req.body?.language) ? req.body.language : 'en') as SupportedLanguage;

    if (transcript.length < 3) {
      res.status(400).json({ error: 'Please speak or type your job requirement first.' });
      return;
    }
    if (transcript.length > 2000) {
      res.status(400).json({ error: 'Transcript is too long (maximum 2000 characters).' });
      return;
    }

    const extracted = await extractJobFromTranscript(transcript, language);
    res.json({ extracted });
  } catch (err) {
    console.error('[WorkBridge] Extract job error:', err);
    res.status(500).json({ error: 'Could not extract job details.' });
  }
});

router.post('/extract-search', requireAuth, requireRole('worker'), async (req: AuthenticatedRequest, res) => {
  try {
    const transcript = typeof req.body?.transcript === 'string' ? req.body.transcript.trim() : '';
    const language = (['en', 'hi', 'kn'].includes(req.body?.language) ? req.body.language : 'en') as SupportedLanguage;

    if (transcript.length < 2) {
      res.status(400).json({ error: 'Please speak or type what work you are looking for.' });
      return;
    }
    if (transcript.length > 1000) {
      res.status(400).json({ error: 'Search query is too long.' });
      return;
    }

    const filters = await extractSearchFromTranscript(transcript, language);
    res.json({ filters });
  } catch (err) {
    console.error('[WorkBridge] Extract search error:', err);
    res.status(500).json({ error: 'Could not parse voice search.' });
  }
});

export default router;
