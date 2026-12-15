import React, { useState } from 'react';
import { Plus, Trash2, Eye, Save } from 'lucide-react';
import type { ResumeData } from '../../types';

interface ResumeReviewEditorProps {
  data: ResumeData;
  rawText: string;
  onChange: (updated: ResumeData) => void;
  onSave: () => Promise<void>;
  saving: boolean;
}

export const ResumeReviewEditor: React.FC<ResumeReviewEditorProps> = ({
  data,
  rawText,
  onChange,
  onSave,
  saving,
}) => {
  const [showRaw, setShowRaw] = useState(false);

  const inputClass =
    'w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-white">Review Extracted Information</h3>
          <p className="text-xs text-slate-400">
            Verify or refine any extracted fields before generating your 3D portfolio.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowRaw(!showRaw)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
          >
            <Eye className="h-3.5 w-3.5" />
            {showRaw ? 'Hide Raw Text' : 'Preview Raw Resume'}
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-cyan-300 hover:bg-white/15 disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Save Edits'}
          </button>
        </div>
      </div>

      {showRaw && (
        <pre className="max-h-60 overflow-auto rounded-2xl border border-white/10 bg-black/50 p-4 text-xs leading-relaxed text-slate-300 whitespace-pre-wrap">
          {rawText}
        </pre>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">Full Name</label>
          <input
            value={data.full_name}
            onChange={(e) => onChange({ ...data, full_name: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">Professional Headline</label>
          <input
            value={data.professional_headline}
            onChange={(e) => onChange({ ...data, professional_headline: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-300">Profile Summary</label>
        <textarea
          rows={3}
          value={data.profile_summary}
          onChange={(e) => onChange({ ...data, profile_summary: e.target.value })}
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">Email</label>
          <input
            value={data.contact.email}
            onChange={(e) => onChange({ ...data, contact: { ...data.contact, email: e.target.value } })}
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">Phone</label>
          <input
            value={data.contact.phone}
            onChange={(e) => onChange({ ...data, contact: { ...data.contact, phone: e.target.value } })}
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">Location</label>
          <input
            value={data.contact.location}
            onChange={(e) => onChange({ ...data, contact: { ...data.contact, location: e.target.value } })}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Technical Skills (comma separated)
          </label>
          <input
            value={data.technical_skills.join(', ')}
            onChange={(e) =>
              onChange({
                ...data,
                technical_skills: e.target.value
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            General Skills (comma separated)
          </label>
          <input
            value={data.skills.join(', ')}
            onChange={(e) =>
              onChange({
                ...data,
                skills: e.target.value
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">LinkedIn URL</label>
          <input
            value={data.social_links.linkedin}
            onChange={(e) =>
              onChange({ ...data, social_links: { ...data.social_links, linkedin: e.target.value } })
            }
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">GitHub URL</label>
          <input
            value={data.social_links.github}
            onChange={(e) =>
              onChange({ ...data, social_links: { ...data.social_links, github: e.target.value } })
            }
            className={inputClass}
          />
        </div>
      </div>

      {/* Work Experience */}
      <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-white">Work Experience ({data.work_experience.length})</h4>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...data,
                work_experience: [
                  ...data.work_experience,
                  { role: '', company: '', location: '', start_date: '', end_date: '', highlights: [] },
                ],
              })
            }
            className="inline-flex items-center gap-1 text-xs text-cyan-300 hover:underline"
          >
            <Plus className="h-3.5 w-3.5" /> Add Role
          </button>
        </div>
        {data.work_experience.map((exp, idx) => (
          <div key={idx} className="grid gap-2.5 rounded-xl border border-white/10 bg-black/20 p-3 sm:grid-cols-4">
            <input
              placeholder="Role"
              value={exp.role}
              onChange={(e) => {
                const copy = [...data.work_experience];
                copy[idx] = { ...exp, role: e.target.value };
                onChange({ ...data, work_experience: copy });
              }}
              className={inputClass}
            />
            <input
              placeholder="Company"
              value={exp.company}
              onChange={(e) => {
                const copy = [...data.work_experience];
                copy[idx] = { ...exp, company: e.target.value };
                onChange({ ...data, work_experience: copy });
              }}
              className={inputClass}
            />
            <input
              placeholder="Start - End"
              value={[exp.start_date, exp.end_date].filter(Boolean).join(' - ')}
              onChange={(e) => {
                const [s, en] = e.target.value.split('-').map((x) => x.trim());
                const copy = [...data.work_experience];
                copy[idx] = { ...exp, start_date: s || '', end_date: en || '' };
                onChange({ ...data, work_experience: copy });
              }}
              className={inputClass}
            />
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...data,
                    work_experience: data.work_experience.filter((_, i) => i !== idx),
                  })
                }
                className="rounded-lg p-2 text-rose-400 hover:bg-rose-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Projects */}
      <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-white">Projects ({data.projects.length})</h4>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...data,
                projects: [
                  ...data.projects,
                  { name: '', description: '', technologies: [], url: '', highlights: [] },
                ],
              })
            }
            className="inline-flex items-center gap-1 text-xs text-cyan-300 hover:underline"
          >
            <Plus className="h-3.5 w-3.5" /> Add Project
          </button>
        </div>
        {data.projects.map((proj, idx) => (
          <div key={idx} className="grid gap-2.5 rounded-xl border border-white/10 bg-black/20 p-3 sm:grid-cols-3">
            <input
              placeholder="Project Name"
              value={proj.name}
              onChange={(e) => {
                const copy = [...data.projects];
                copy[idx] = { ...proj, name: e.target.value };
                onChange({ ...data, projects: copy });
              }}
              className={inputClass}
            />
            <input
              placeholder="Description"
              value={proj.description}
              onChange={(e) => {
                const copy = [...data.projects];
                copy[idx] = { ...proj, description: e.target.value };
                onChange({ ...data, projects: copy });
              }}
              className={inputClass}
            />
            <div className="flex items-center gap-2">
              <input
                placeholder="Tech stack (comma sep)"
                value={proj.technologies.join(', ')}
                onChange={(e) => {
                  const copy = [...data.projects];
                  copy[idx] = {
                    ...proj,
                    technologies: e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
                  };
                  onChange({ ...data, projects: copy });
                }}
                className={inputClass}
              />
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...data,
                    projects: data.projects.filter((_, i) => i !== idx),
                  })
                }
                className="rounded-lg p-2 text-rose-400 hover:bg-rose-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
