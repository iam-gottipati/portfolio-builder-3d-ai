import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Copy,
  Download,
  Edit3,
  Eye,
  FileText,
  Globe,
  Layers,
  Plus,
  RefreshCw,
  Settings,
  Trash2,
  UserX,
} from 'lucide-react';
import { Navbar } from '../components/common/Navbar';
import { apiRequest, uploadWithProgress } from '../lib/api';
import { useAuth } from '../lib/auth-context';
import type { PortfolioRecord, ResumeRecord } from '../types';

export const DashboardPage: React.FC = () => {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();

  const [portfolios, setPortfolios] = useState<PortfolioRecord[]>([]);
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [tab, setTab] = useState<'portfolios' | 'resumes' | 'settings'>('portfolios');
  const [loading, setLoading] = useState(true);

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [settingsMsg, setSettingsMsg] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [pList, rList] = await Promise.all([
        apiRequest<PortfolioRecord[]>('/api/portfolios'),
        apiRequest<ResumeRecord[]>('/api/resumes'),
      ]);
      setPortfolios(pList);
      setResumes(rList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    if (user) setFullName(user.full_name);
  }, [user]);

  const handleDuplicate = async (id: number) => {
    const clone = await apiRequest<PortfolioRecord>(`/api/portfolios/${id}/duplicate`, {
      method: 'POST',
    });
    setPortfolios((prev) => [clone, ...prev]);
  };

  const handleDeletePortfolio = async (id: number) => {
    if (!window.confirm('Delete this portfolio permanently?')) return;
    await apiRequest(`/api/portfolios/${id}`, { method: 'DELETE' });
    setPortfolios((prev) => prev.filter((p) => p.id !== id));
  };

  const handleTogglePublish = async (p: PortfolioRecord) => {
    const updated = await apiRequest<PortfolioRecord>(`/api/portfolios/${p.id}/publish`, {
      method: 'POST',
      body: JSON.stringify({ is_published: !p.is_published }),
    });
    setPortfolios((prev) => prev.map((item) => (item.id === p.id ? updated : item)));
  };

  const handleDeleteResume = async (id: number) => {
    if (!window.confirm('Delete this uploaded resume file permanently?')) return;
    await apiRequest(`/api/resumes/${id}`, { method: 'DELETE' });
    setResumes((prev) => prev.filter((r) => r.id !== id));
  };

  const handleReplaceResume = async (id: number, file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    const updated = await uploadWithProgress<ResumeRecord>(
      `/api/resumes/${id}/replace`,
      'PUT',
      fd,
      () => {}
    );
    setResumes((prev) => prev.map((r) => (r.id === id ? updated : r)));
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsMsg('');
    await apiRequest('/api/auth/me', {
      method: 'PATCH',
      body: JSON.stringify({ full_name: fullName }),
    });
    await refreshUser();
    setSettingsMsg('Profile updated.');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsMsg('');
    try {
      await apiRequest('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setSettingsMsg('Password changed successfully.');
    } catch (err) {
      setSettingsMsg(err instanceof Error ? err.message : 'Password change failed.');
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Permanently delete your account, all resumes, and all portfolios? This cannot be undone.')) {
      return;
    }
    await apiRequest('/api/auth/me', { method: 'DELETE' });
    logout();
    navigate('/');
  };

  const totalViews = portfolios.reduce((acc, p) => acc + (p.views_count || 0), 0);
  const publishedCount = portfolios.filter((p) => p.is_published).length;

  return (
    <div className="min-h-screen bg-[#050816] text-slate-100">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-white">
              Welcome, {user?.full_name}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Manage your 3D portfolios, uploaded resumes, publishing links, and account settings.
            </p>
          </div>
          <Link
            to="/create"
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:opacity-95"
          >
            <Plus className="h-4 w-4" /> Create New Portfolio
          </Link>
        </div>

        {/* Summary Metrics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'My Portfolios', value: portfolios.length, icon: Layers },
            { label: 'Published Websites', value: publishedCount, icon: Globe },
            { label: 'Uploaded Resumes', value: resumes.length, icon: FileText },
            { label: 'Portfolio Views', value: totalViews, icon: Eye },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="glass-panel rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400">{stat.label}</p>
                  <p className="mt-1 font-display text-2xl font-bold text-white">{stat.value}</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/15 text-cyan-300">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-white/10 pb-3">
          {(
            [
              ['portfolios', 'My Portfolios'],
              ['resumes', 'Uploaded Resumes'],
              ['settings', 'Account Settings'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                tab === id
                  ? 'bg-white/10 text-white'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Portfolios Tab */}
        {tab === 'portfolios' && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {!loading && portfolios.length === 0 && (
              <div className="md:col-span-2 lg:col-span-3 glass-panel rounded-3xl p-12 text-center">
                <h3 className="text-lg font-semibold text-white">No portfolios yet</h3>
                <p className="mt-2 text-sm text-slate-400">
                  Upload a PDF or DOCX resume to generate your first interactive 3D portfolio.
                </p>
                <Link
                  to="/create"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white"
                >
                  <Plus className="h-4 w-4" /> Create First Portfolio
                </Link>
              </div>
            )}

            {portfolios.map((p) => (
              <div key={p.id} className="glass-panel rounded-2xl p-6 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] capitalize text-cyan-300">
                      {p.theme.replace('_', ' ')}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        p.is_published
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-slate-700/60 text-slate-300'
                      }`}
                    >
                      {p.is_published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-white truncate">{p.title}</h3>
                  <p className="mt-1 text-xs text-slate-400 truncate">/p/{p.slug}</p>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                    <Eye className="h-3.5 w-3.5 text-cyan-400" /> {p.views_count} views
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
                  <Link
                    to={`/studio/${p.id}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/20 px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/30"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </Link>
                  <button
                    onClick={() => handleTogglePublish(p)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    {p.is_published ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    onClick={() => handleDuplicate(p.id)}
                    title="Duplicate"
                    className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/10"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  {p.is_published && (
                    <a
                      href={`/p/${p.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-cyan-300 hover:bg-white/10"
                    >
                      View
                    </a>
                  )}
                  <button
                    onClick={() => handleDeletePortfolio(p.id)}
                    title="Delete"
                    className="ml-auto rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Resumes Tab */}
        {tab === 'resumes' && (
          <div className="space-y-3">
            {resumes.length === 0 ? (
              <div className="glass-panel rounded-2xl p-10 text-center text-sm text-slate-400">
                No uploaded resumes yet.
              </div>
            ) : (
              resumes.map((r) => (
                <div
                  key={r.id}
                  className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">{r.original_filename}</h3>
                      <p className="text-xs text-slate-400">
                        {r.file_type.toUpperCase()} • {(r.file_size / 1024).toFixed(1)} KB • Status: {r.analysis_status}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10">
                      <RefreshCw className="h-3.5 w-3.5" /> Replace
                      <input
                        type="file"
                        accept=".pdf,.docx"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleReplaceResume(r.id, f);
                        }}
                      />
                    </label>
                    <button
                      onClick={async () => {
                        const token = localStorage.getItem('access_token');
                        const resp = await fetch(`/api/resumes/${r.id}/download`, {
                          headers: token ? { Authorization: `Bearer ${token}` } : {},
                        });
                        if (!resp.ok) return;
                        const blob = await resp.blob();
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = r.original_filename;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10"
                    >
                      <Download className="h-3.5 w-3.5" /> Download
                    </button>
                    <button
                      onClick={() => handleDeleteResume(r.id)}
                      className="rounded-xl p-2 text-rose-400 hover:bg-rose-500/10"
                      title="Delete resume"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Account Settings Tab */}
        {tab === 'settings' && (
          <div className="grid gap-6 md:grid-cols-2">
            <form onSubmit={handleUpdateProfile} className="glass-panel rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Settings className="h-4 w-4 text-cyan-400" />
                <h3 className="font-semibold text-white">Profile Information</h3>
              </div>
              {settingsMsg && <p className="text-xs text-cyan-300">{settingsMsg}</p>}
              <div>
                <label className="mb-1 block text-xs text-slate-400">Email</label>
                <input
                  disabled
                  value={user?.email || ''}
                  className="w-full rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2 text-sm text-slate-400"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Full Name</label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-indigo-500 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600"
              >
                Update Profile
              </button>
            </form>

            <div className="space-y-6">
              <form onSubmit={handleChangePassword} className="glass-panel rounded-2xl p-6 space-y-4">
                <h3 className="font-semibold text-white">Change Password</h3>
                <input
                  type="password"
                  placeholder="Current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"
                />
                <input
                  type="password"
                  placeholder="New password (min 8 chars)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"
                />
                <button
                  type="submit"
                  className="rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/15"
                >
                  Update Password
                </button>
              </form>

              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-6 space-y-3">
                <h3 className="font-semibold text-rose-300 flex items-center gap-2">
                  <UserX className="h-4 w-4" /> Danger Zone
                </h3>
                <p className="text-xs text-slate-400">
                  Permanently delete your account, uploaded resume files, and all generated portfolios.
                </p>
                <button
                  onClick={handleDeleteAccount}
                  className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Delete My Account & Data
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
