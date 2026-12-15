import React, { useRef, useState } from 'react';
import { FileText, Loader2, UploadCloud, AlertCircle, CheckCircle2 } from 'lucide-react';
import { uploadWithProgress } from '../../lib/api';
import type { ResumeRecord } from '../../types';

interface ResumeDropzoneProps {
  onUploaded: (resume: ResumeRecord) => void;
  replaceResumeId?: number;
  label?: string;
}

const MAX_BYTES = 10 * 1024 * 1024;

export const ResumeDropzone: React.FC<ResumeDropzoneProps> = ({
  onUploaded,
  replaceResumeId,
  label = 'Drag & drop your resume here',
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [selectedName, setSelectedName] = useState('');

  const handleFile = async (file: File) => {
    setError('');
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.pdf') && !lower.endsWith('.docx')) {
      setError('Unsupported file format. Please upload a PDF or DOCX resume.');
      return;
    }
    if (file.size === 0 || file.size > MAX_BYTES) {
      setError('File size must be between 1 byte and 10 MB.');
      return;
    }

    setSelectedName(file.name);
    setUploading(true);
    setProgress(5);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const endpoint = replaceResumeId
        ? `/api/resumes/${replaceResumeId}/replace`
        : '/api/resumes/upload';
      const method = replaceResumeId ? 'PUT' : 'POST';
      const result = await uploadWithProgress<ResumeRecord>(endpoint, method, formData, (pct) => {
        setProgress(Math.max(10, Math.min(95, pct)));
      });
      setProgress(100);
      onUploaded(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload resume.');
      setProgress(0);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) handleFile(file);
        }}
        onClick={() => !uploading && inputRef.current?.click()}
        className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-all ${
          dragging
            ? 'border-cyan-400 bg-cyan-500/10 scale-[1.01]'
            : 'border-white/20 bg-white/[0.03] hover:border-indigo-400/60 hover:bg-white/[0.05]'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 border border-indigo-400/30 text-cyan-300">
          {uploading ? <Loader2 className="h-7 w-7 animate-spin" /> : <UploadCloud className="h-7 w-7" />}
        </div>

        <h3 className="mt-4 text-lg font-semibold text-white">
          {uploading ? 'Analyzing your resume with AI...' : label}
        </h3>
        <p className="mt-1.5 text-sm text-slate-400">
          Supports PDF and DOCX up to 10 MB. Strictly extracts verified resume facts.
        </p>

        {selectedName && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 text-xs text-slate-200">
            <FileText className="h-3.5 w-3.5 text-cyan-300" />
            <span>{selectedName}</span>
            {progress === 100 && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
          </div>
        )}

        {uploading && (
          <div className="mx-auto mt-5 max-w-md">
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-cyan-300">
              {progress < 95 ? `Uploading... ${progress}%` : 'Extracting structured JSON...'}
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
