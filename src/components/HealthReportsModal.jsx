import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  ShieldCheck,
  Plus,
  Loader2,
  Eye,
  Download,
  FileText,
  RefreshCw,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import {
  fetchReportsList,
  uploadEncryptedReport,
  fetchDecryptedReport,
  formatFileSize,
  validateReportFile
} from '../utils/reportsApi';

function formatDateLabel(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

export default function HealthReportsModal({
  mode = 'girl',
  authToken = '',
  onReportsChange
}) {
  const fileInputRef = useRef(null);
  const onReportsChangeRef = useRef(onReportsChange);

  useEffect(() => {
    onReportsChangeRef.current = onReportsChange;
  }, [onReportsChange]);

  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [activeReportAction, setActiveReportAction] = useState(null); // `${id}:view` | `${id}:download`
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadReports = useCallback(async () => {
    setErrorMsg('');
    try {
      const list = await fetchReportsList(authToken);
      setReports(list);
      onReportsChangeRef.current?.(list);
    } catch (err) {
      setErrorMsg(err?.message || 'Could not load your health reports.');
    } finally {
      setIsLoading(false);
    }
  }, [authToken]);

  useEffect(() => {
    let active = true;
    fetchReportsList(authToken)
      .then((list) => {
        if (!active) return;
        setReports(list);
        onReportsChangeRef.current?.(list);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(err?.message || 'Could not load your health reports.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authToken]);

  const handleOpenPicker = () => {
    setErrorMsg('');
    setSuccessMsg('');
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    // Reset input so selecting the same file again still triggers onChange
    e.target.value = '';
    if (!file) return;

    const validationError = validateReportFile(file);
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setErrorMsg('');
    setSuccessMsg('');
    setIsUploading(true);

    try {
      await uploadEncryptedReport(file, authToken);
      setSuccessMsg('Report encrypted (AES-256-GCM) and saved securely.');
      await loadReports();
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to upload report.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleAccessReport = async (report, download = false) => {
    const actionKey = `${report.id}:${download ? 'download' : 'view'}`;
    setErrorMsg('');
    setActiveReportAction(actionKey);

    try {
      await fetchDecryptedReport(report, { token: authToken, download });
    } catch (err) {
      setErrorMsg(err?.message || 'Could not open this report.');
    } finally {
      setActiveReportAction(null);
    }
  };

  const title = mode === 'woman' ? 'Maternal Diagnostic Vault' : 'Encrypted Health Vault';
  const subtitle =
    mode === 'woman'
      ? 'Ultrasounds, lab results & scans encrypted with AES-256-GCM before storage.'
      : 'Vaccination records & private checkups encrypted with AES-256-GCM before storage.';

  return (
    <div className="space-y-4 text-[#4A2C5A]">
      <div className="flex items-start justify-between pr-7">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <h3 className="font-brand text-xl leading-tight">{title}</h3>
          </div>
          <p className="text-[11px] text-[#4A2C5A]/70">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setIsLoading(true);
            loadReports();
          }}
          disabled={isLoading || isUploading}
          title="Refresh reports"
          aria-label="Refresh reports"
          className="p-2 bg-[#F7EAF8] hover:bg-[#ebd5eb] rounded-full text-[#4A2C5A] disabled:opacity-50 transition-all shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Status Messages */}
      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-[14px] px-3 py-2.5 text-[11px] flex items-start space-x-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span className="leading-snug">{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-[14px] px-3 py-2.5 text-[11px] flex items-start space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span className="leading-snug">{successMsg}</span>
        </div>
      )}

      {/* Reports List */}
      <div className="space-y-2 max-h-60 overflow-y-auto pr-0.5">
        {isLoading ? (
          <div className="p-6 bg-[#F7EAF8] rounded-[18px] text-center space-y-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#4A2C5A] mx-auto" />
            <p className="text-xs font-medium text-[#4A2C5A]/80">Loading your encrypted reports...</p>
          </div>
        ) : reports.length === 0 ? (
          <div className="p-5 bg-[#F7EAF8] rounded-[18px] text-center space-y-1">
            <FileText className="w-5 h-5 text-[#4A2C5A]/50 mx-auto" />
            <p className="text-xs font-semibold text-[#4A2C5A]">No reports uploaded yet</p>
            <p className="text-[11px] text-[#4A2C5A]/65">
              Upload a PDF, JPG, or PNG file below — it will be encrypted privately for your account.
            </p>
          </div>
        ) : (
          reports.map((report) => {
            const isViewing = activeReportAction === `${report.id}:view`;
            const isDownloading = activeReportAction === `${report.id}:download`;
            const isBusy = isViewing || isDownloading;

            return (
              <div
                key={report.id}
                className="p-3 bg-[#F7EAF8] rounded-[16px] flex flex-col gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate" title={report.original_name}>
                      {report.original_name}
                    </p>
                    <p className="text-[10px] text-[#4A2C5A]/65">
                      {formatFileSize(report.size_bytes)}
                      {report.created_at ? ` • ${formatDateLabel(report.created_at)}` : ''}
                    </p>
                  </div>
                  <span className="text-[#4A2C5A] font-bold text-[10px] bg-white px-2 py-0.5 rounded-full shrink-0">
                    AES-256
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleAccessReport(report, false)}
                    className="flex-1 py-1.5 px-2.5 bg-white hover:bg-[#ebd5eb] text-[#4A2C5A] rounded-[10px] text-[11px] font-semibold inline-flex items-center justify-center space-x-1 disabled:opacity-50 transition-all"
                  >
                    {isViewing ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Eye className="w-3 h-3" />
                    )}
                    <span>{isViewing ? 'Opening...' : 'View'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleAccessReport(report, true)}
                    className="flex-1 py-1.5 px-2.5 bg-[#4A2C5A] hover:bg-[#382144] text-white rounded-[10px] text-[11px] font-semibold inline-flex items-center justify-center space-x-1 disabled:opacity-50 transition-all"
                  >
                    {isDownloading ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Download className="w-3 h-3" />
                    )}
                    <span>{isDownloading ? 'Downloading...' : 'Download'}</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Hidden File Picker (PDF, JPG, PNG) */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Upload Button */}
      <button
        type="button"
        disabled={isUploading}
        onClick={handleOpenPicker}
        className="w-full py-3 bg-[#4A2C5A] hover:bg-[#382144] disabled:opacity-60 text-white font-semibold text-xs rounded-[20px] flex items-center justify-center space-x-2 shadow-sm transition-all"
      >
        {isUploading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Encrypting & Uploading...</span>
          </>
        ) : (
          <>
            <Plus className="w-4 h-4" />
            <span>Upload New</span>
          </>
        )}
      </button>
      <p className="text-center text-[10px] text-[#4A2C5A]/60">
        Accepted formats: PDF, JPG, PNG (max 10 MB)
      </p>
    </div>
  );
}
