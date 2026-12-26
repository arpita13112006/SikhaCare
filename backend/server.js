import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import logsRouter from './routes/logs.js';
import reportsRouter from './routes/reports.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.disable('x-powered-by');
app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser requests (e.g., curl/health checks), configured origins, and all Vercel deployments
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin.endsWith('.vercel.app')
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', logsRouter);
app.use('/api/reports', reportsRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Clean error handler so no keys, stack traces, or internal details leak
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'File exceeds the 10 MB size limit'
        : 'Invalid file upload request';
    return res.status(400).json({ error: message });
  }

  const status = err?.status >= 400 && err?.status < 500 ? err.status : 500;
  const message = status < 500 ? err.message : 'Something went wrong. Please try again.';
  return res.status(status).json({ error: message });
});

app.listen(PORT, () => {
  console.log(`Sakhi backend listening on http://localhost:${PORT}`);
});
