import crypto from 'node:crypto';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import { supabase, requireAuth } from '../supabaseClient.js';
import { encryptBuffer, decryptBuffer } from '../crypto.js';

const router = Router();
const BUCKET_NAME = 'health-reports';
const ALLOWED_MIME_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const ALLOWED_EXTENSIONS = new Set(['.pdf', '.jpg', '.jpeg', '.png']);
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !ALLOWED_EXTENSIONS.has(ext)) {
      const err = new Error('Only PDF, JPG, and PNG files are allowed');
      err.status = 400;
      return cb(err);
    }
    return cb(null, true);
  }
});

function sanitizeFilename(name) {
  return path.basename(name || 'report').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
}

router.use(requireAuth);

// List authenticated user's report metadata (no encryption internals exposed)
router.get('/', async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('health_reports')
      .select('id, file_name, mime_type, file_size, created_at')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[health_reports list error]', {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint
      });
      return res.status(500).json({ error: 'Failed to fetch reports' });
    }

    return res.json({ data: data || [] });
  } catch (err) {
    return next(err);
  }
});

// Upload, encrypt with AES-256-GCM, and store in private Supabase bucket
router.post('/upload', upload.single('file'), async (req, res, next) => {
  let uploadedPath = null;

  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please attach a PDF, JPG, or PNG file' });
    }

    const { encryptedBuffer, iv, authTag } = encryptBuffer(req.file.buffer);
    const storagePath = `${req.user.id}/${crypto.randomUUID()}.enc`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(storagePath, encryptedBuffer, {
        contentType: 'application/octet-stream',
        upsert: false
      });

    if (uploadError) {
      return res.status(500).json({ error: 'Failed to store encrypted report' });
    }
    uploadedPath = storagePath;

    const safeName = sanitizeFilename(req.file.originalname);

    const { data, error: dbError } = await supabase
      .from('health_reports')
      .insert({
        user_id: req.user.id,
        file_name: safeName,
        mime_type: req.file.mimetype,
        file_size: req.file.size,
        file_path: storagePath,
        iv,
        auth_tag: authTag
      })
      .select('id, file_name, mime_type, file_size, created_at')
      .single();

    if (dbError) {
      console.error('[health_reports insert error]', {
        code: dbError.code,
        message: dbError.message,
        details: dbError.details,
        hint: dbError.hint
      });
      // Clean up orphaned object if metadata insert fails
      await supabase.storage.from(BUCKET_NAME).remove([storagePath]);
      return res.status(500).json({ error: 'Failed to save report metadata' });
    }

    return res.status(201).json({ data });
  } catch (err) {
    if (uploadedPath) {
      await supabase.storage.from(BUCKET_NAME).remove([uploadedPath]).catch(() => {});
    }
    return next(err);
  }
});

// Verify ownership, fetch encrypted file, decrypt in memory, and return securely
router.get('/:id', async (req, res, next) => {
  try {
    const reportId = req.params.id;

    const { data: report, error: dbError } = await supabase
      .from('health_reports')
      .select('id, user_id, file_name, mime_type, file_path, iv, auth_tag')
      .eq('id', reportId)
      .eq('user_id', req.user.id)
      .maybeSingle();

    if (dbError) {
      return res.status(400).json({ error: 'Invalid report identifier' });
    }

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    const { data: fileBlob, error: downloadError } = await supabase.storage
      .from(BUCKET_NAME)
      .download(report.file_path);

    if (downloadError || !fileBlob) {
      return res.status(500).json({ error: 'Failed to retrieve encrypted report' });
    }

    const encryptedBuffer = Buffer.from(await fileBlob.arrayBuffer());
    const decryptedBuffer = decryptBuffer(encryptedBuffer, report.iv, report.auth_tag);

    const safeMime = ALLOWED_MIME_TYPES.has(report.mime_type)
      ? report.mime_type
      : 'application/octet-stream';
    const disposition = req.query.download === '1' ? 'attachment' : 'inline';

    res.setHeader('Content-Type', safeMime);
    res.setHeader('Content-Disposition', `${disposition}; filename="${sanitizeFilename(report.file_name)}"`);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    return res.send(decryptedBuffer);
  } catch (err) {
    return next(err);
  }
});

export default router;
