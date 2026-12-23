import { supabase } from '../lib/supabaseClient';

const API_BASE = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000').replace(/\/$/, '');

const ALLOWED_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const ALLOWED_EXT_REGEX = /\.(pdf|jpe?g|png)$/i;
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

async function getAuthHeaders(token) {
  let resolved = token || '';

  if (supabase) {
    try {
      const { data } = await supabase.auth.getSession();
      if (data?.session?.access_token) {
        resolved = data.session.access_token;
      }
    } catch {
      // Fallback to provided/stored token below
    }
  }

  if (!resolved && typeof localStorage !== 'undefined') {
    resolved = localStorage.getItem('sakhi_access_token') || '';
  }

  return resolved ? { Authorization: `Bearer ${resolved}` } : {};
}

function buildFriendlyError(status, serverError, fallback) {
  if (status === 401) {
    return 'Session required: Please sign in with a verified Supabase account to access your encrypted reports.';
  }
  return serverError || fallback;
}

export function validateReportFile(file) {
  if (!file) {
    return 'Please select a file to upload.';
  }
  if (!ALLOWED_TYPES.has(file.type) || !ALLOWED_EXT_REGEX.test(file.name || '')) {
    return 'Only PDF, JPG, and PNG files are allowed.';
  }
  if (file.size > MAX_SIZE_BYTES) {
    return 'File is too large. Please choose a file under 10 MB.';
  }
  return null;
}

export function formatFileSize(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function fetchReportsList(token) {
  let res;
  try {
    const headers = await getAuthHeaders(token);
    res = await fetch(`${API_BASE}/api/reports`, { headers });
  } catch {
    throw new Error('Could not reach the backend server. Please make sure it is running.');
  }

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(buildFriendlyError(res.status, payload.error, 'Could not load your reports.'));
  }

  return Array.isArray(payload.data) ? payload.data : [];
}

export async function uploadEncryptedReport(file, token) {
  const validationError = validateReportFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const formData = new FormData();
  formData.append('file', file);

  let res;
  try {
    const headers = await getAuthHeaders(token);
    res = await fetch(`${API_BASE}/api/reports/upload`, {
      method: 'POST',
      headers,
      body: formData
    });
  } catch {
    throw new Error('Could not reach the backend server. Please make sure it is running.');
  }

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(buildFriendlyError(res.status, payload.error, 'Upload failed. Please try again.'));
  }

  return payload.data;
}

export async function fetchDecryptedReport(report, { token, download = false } = {}) {
  const query = download ? '?download=1' : '';
  let res;
  try {
    const headers = await getAuthHeaders(token);
    res = await fetch(`${API_BASE}/api/reports/${encodeURIComponent(report.id)}${query}`, {
      headers
    });
  } catch {
    throw new Error('Could not reach the backend server. Please make sure it is running.');
  }

  if (!res.ok) {
    const payload = await res.json().catch(() => ({}));
    throw new Error(buildFriendlyError(res.status, payload.error, 'Could not open this report.'));
  }

  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);

  if (download) {
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = report.file_name || 'health-report';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 5000);
  } else {
    window.open(objectUrl, '_blank', 'noopener,noreferrer');
    setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
  }
}
