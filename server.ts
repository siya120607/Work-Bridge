import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { initDatabase } from './server/db.ts';
import { verifyCsrfProtection } from './server/middleware/auth.ts';
import authRoutes from './server/routes/authRoutes.ts';
import jobRoutes from './server/routes/jobRoutes.ts';
import applicationRoutes from './server/routes/applicationRoutes.ts';
import notificationRoutes from './server/routes/notificationRoutes.ts';
import voiceRoutes from './server/routes/voiceRoutes.ts';

async function startServer(): Promise<void> {
  initDatabase();

  const app = express();
  const port = Number.parseInt(process.env.PORT || '3000', 10);

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // CSRF check on mutating API routes
  app.use('/api', verifyCsrfProtection);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'workbridge' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/jobs', jobRoutes);
  app.use('/api/applications', applicationRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/voice', voiceRoutes);

  // Unknown /api routes return JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve('dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(port, '0.0.0.0', () => {
    console.info(`[WorkBridge] Server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('[WorkBridge] Failed to start server:', err);
  process.exit(1);
});
