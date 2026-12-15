import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, FileText, Loader2, Sparkles, Wand2 } from 'lucide-react';
import { Navbar } from '../components/common/Navbar';
import { ResumeDropzone } from '../components/resume/ResumeDropzone';
import { ResumeReviewEditor } from '../components/resume/ResumeReviewEditor';
import { apiRequest } from '../lib/api';
import type { PortfolioRecord, ResumeData, ResumeRecord, ThemeId } from '../types';

const THEMES: Array<{ id: ThemeId; name: string; subtitle: string; gradient: string }> = [
  {
    id: 'futuristic_developer',
    name: 'Futuristic Developer',
    subtitle: 'Dark neon, 3D wireframe grid & geometric polyhedra',
    gradient: 'from-indigo-600/40 to-cyan-500/30',
  },
  {
    id: 'creative_professional',
    name: 'Creative Professional',
    subtitle: 'Iridescent morphing 3D shapes & vibrant gradients',
    gradient: 'from-pink-600/40 to-amber-500/30',
  },
  {
    id: 'minimal_professional',
    name: 'Minimal Professional',
    subtitle: 'Clean Apple-like canvas & architectural glass rings',
    gradient: 'from-slate-400/30 to-blue-500/20',
  },
  {
    id: 'space_explorer',
    name: 'Space Explorer',
    subtitle: 'Animated planets, orbiting moons & interactive starfield',
    gradient: 'from-violet-600/40 to-sky-500/30',
  },
];

export const UploadAndGeneratePage: React.FC = () => {
  const navigate = useNavigate();
  const [existingResumes, setExistingResumes] = useState<ResumeRecord[]>([]);
  const [activeResume, setActiveResume] = useState<ResumeRecord | null>(null);
  const [editedData, setEditedData] = useState<ResumeData | null>(null);
  const [selectedTheme, setSelectedTheme] = useState<ThemeId>('futuristic_developer');
  const [customTitle, setCustomTitle] = useState('');
  const [customSlug, setCustomSlug] = useState('');
  const [savingEdits, setSavingEdits] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<ResumeRecord[]>('/api/resumes')
      .then(setExistingResumes)
      .catch(() => {});
  }, []);

  const selectResume = (resume: ResumeRecord) => {
    setActiveResume(resume);
    setEditedData(resume.parsed_data);
    setCustomTitle(
      resume.parsed_data?.full_name ? `${resume.parsed_data.full_name} — 3D Portfolio` : ''
    );
    setStatusMsg('');
    setError('');
  };

  const handleSaveParsed = async () => {
    if (!activeResume || !editedData) return;
    setSavingEdits(true);
    setError('');
    try {
      const updated = await apiRequest<ResumeRecord>(`/api/resumes/${activeResume.id}/parsed`, {
        method: 'PUT',
        body: JSON.stringify({ parsed_data: editedData }),
      });
      setActiveResume(updated);
      setEditedData(updated.parsed_data);
      setStatusMsg('Extracted resume data saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save edits.');
    } finally {
      setSavingEdits(false);
    }
  };

  const handleGenerate = async () => {
    if (!activeResume) return;
    setGenerating(true);
    setError('');
    try {
      if (editedData) {
        await apiRequest(`/api/resumes/${activeResume.id}/parsed`, {
          method: 'PUT',
          body: JSON.stringify({ parsed_data: editedData }),
        });
      }
      const portfolio = await apiRequest<PortfolioRecord>('/api/portfolios/generate', {
        method: 'POST',
        body: JSON.stringify({
          resume_id: activeResume.id,
          theme: selectedTheme,
          title: customTitle.trim() || undefined,
          slug: customSlug.trim() || undefined,
        }),
      });
      navigate(`/studio/${portfolio.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Portfolio generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050816] text-slate-100">
      <Navbar />

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
            AI Portfolio Builder
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            Upload Resume & Generate 3D Portfolio
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Upload your PDF or DOCX resume, verify extracted JSON facts, choose a 3D world, and launch into the Customization Studio.
          </p>
        </div>

        {/* Step 1: Upload or Choose Existing */}
        <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-500 text-xs font-bold text-white">
              1
            </span>
            <h2 className="text-lg font-semibold text-white">Upload Resume (PDF or DOCX)</h2>
          </div>

          <ResumeDropzone
            onUploaded={(res) => {
              setExistingResumes((prev) => [res, ...prev]);
              selectResume(res);
            }}
          />

          {existingResumes.length > 0 && (
            <div className="pt-2">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Or select a previously uploaded resume
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {existingResumes.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => selectResume(r)}
                    className={`flex items-center justify-between rounded-xl border p-3.5 text-left transition ${
                      activeResume?.id === r.id
                        ? 'border-cyan-400 bg-cyan-500/10'
                        : 'border-white/10 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText className="h-4 w-4 shrink-0 text-cyan-300" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-white">{r.original_filename}</p>
                        <p className="text-xs text-slate-400">
                          {r.file_type.toUpperCase()} • {(r.file_size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </div>
                    {activeResume?.id === r.id && <Check className="h-4 w-4 text-cyan-400 shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Step 2: Review & Edit Extracted Info */}
        {activeResume && editedData && (
          <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-500 text-xs font-bold text-white">
                2
              </span>
              <h2 className="text-lg font-semibold text-white">AI Extraction Review</h2>
            </div>

            {statusMsg && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
                {statusMsg}
              </div>
            )}

            <ResumeReviewEditor
              data={editedData}
              rawText={activeResume.raw_text}
              onChange={setEditedData}
              onSave={handleSaveParsed}
              saving={savingEdits}
            />
          </section>
        )}

        {/* Step 3: Pick 3D Theme & Generate */}
        {activeResume && editedData && (
          <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-500 text-xs font-bold text-white">
                3
              </span>
              <h2 className="text-lg font-semibold text-white">Select 3D Portfolio Theme</h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTheme(t.id)}
                  className={`rounded-2xl border p-5 text-left transition ${
                    selectedTheme === t.id
                      ? 'border-cyan-400 bg-white/[0.08] shadow-lg shadow-cyan-500/15'
                      : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
                  }`}
                >
                  <div className={`mb-3 h-16 rounded-xl bg-gradient-to-r ${t.gradient}`} />
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-white">{t.name}</h3>
                    {selectedTheme === t.id && <Check className="h-4 w-4 text-cyan-400" />}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{t.subtitle}</p>
                </button>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Portfolio Title
                </label>
                <input
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="My 3D Portfolio"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Public URL Slug (e.g. portfolioai.com/p/yourname)
                </label>
                <input
                  value={customSlug}
                  onChange={(e) => setCustomSlug(e.target.value)}
                  placeholder="karthikeya"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 via-indigo-400 to-cyan-400 py-4 text-base font-bold text-white shadow-xl shadow-indigo-500/30 transition hover:opacity-95 disabled:opacity-50"
            >
              {generating ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Generating AI 3D Portfolio...
                </>
              ) : (
                <>
                  <Wand2 className="h-5 w-5" />
                  Generate My 3D Portfolio
                  <Sparkles className="h-4 w-4" />
                </>
              )}
            </button>
          </section>
        )}
      </div>
    </div>
  );
};
