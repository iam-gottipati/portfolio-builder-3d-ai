import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  ImagePlus,
  Loader2,
  Monitor,
  Palette,
  Plus,
  Save,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { apiRequest, uploadWithProgress } from '../lib/api';
import type { PortfolioRecord, ThemeId } from '../types';
import { PortfolioRenderer } from '../components/portfolio/PortfolioRenderer';

const THEME_OPTIONS: Array<{ id: ThemeId; name: string }> = [
  { id: 'futuristic_developer', name: 'Futuristic Developer' },
  { id: 'creative_professional', name: 'Creative Professional' },
  { id: 'minimal_professional', name: 'Minimal Professional' },
  { id: 'space_explorer', name: 'Space Explorer' },
];

const FONT_OPTIONS = ['Space Grotesk', 'Inter', 'Outfit', 'Playfair Display', 'JetBrains Mono'];

export const StudioEditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [portfolio, setPortfolio] = useState<PortfolioRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [activeTab, setActiveTab] = useState<'content' | 'design' | 'sections' | 'publish'>('design');
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState('');
  const [newCustomTitle, setNewCustomTitle] = useState('');
  const [newCustomBody, setNewCustomBody] = useState('');

  useEffect(() => {
    if (!id) return;
    apiRequest<PortfolioRecord>(`/api/portfolios/${id}`)
      .then(setPortfolio)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async (override?: Partial<PortfolioRecord>) => {
    if (!portfolio) return;
    setSaving(true);
    setNotice('');
    try {
      const payload = {
        title: override?.title ?? portfolio.title,
        slug: override?.slug ?? portfolio.slug,
        theme: override?.theme ?? portfolio.theme,
        content_data: override?.content_data ?? portfolio.content_data,
        customization: override?.customization ?? portfolio.customization,
        seo_title: override?.seo_title ?? portfolio.seo_title,
        seo_description: override?.seo_description ?? portfolio.seo_description,
        custom_domain: override?.custom_domain ?? portfolio.custom_domain,
      };
      const updated = await apiRequest<PortfolioRecord>(`/api/portfolios/${portfolio.id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setPortfolio(updated);
      setNotice('Saved changes!');
      setTimeout(() => setNotice(''), 2500);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleSwitchTheme = async (newTheme: ThemeId) => {
    if (!portfolio) return;
    setSaving(true);
    try {
      const updated = await apiRequest<PortfolioRecord>(`/api/portfolios/${portfolio.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ theme: newTheme }),
      });
      setPortfolio(updated);
      setNotice(`Switched theme to ${THEME_OPTIONS.find((t) => t.id === newTheme)?.name}`);
    } finally {
      setSaving(false);
    }
  };

  const handlePublishToggle = async () => {
    if (!portfolio) return;
    setPublishing(true);
    try {
      const updated = await apiRequest<PortfolioRecord>(`/api/portfolios/${portfolio.id}/publish`, {
        method: 'POST',
        body: JSON.stringify({ is_published: !portfolio.is_published, slug: portfolio.slug }),
      });
      setPortfolio(updated);
      setNotice(updated.is_published ? 'Portfolio is now LIVE!' : 'Portfolio unpublished.');
    } finally {
      setPublishing(false);
    }
  };

  const handleAvatarUpload = async (file: File) => {
    if (!portfolio) return;
    const fd = new FormData();
    fd.append('file', file);
    const res = await uploadWithProgress<{ avatar_url: string; portfolio: PortfolioRecord }>(
      `/api/portfolios/${portfolio.id}/avatar`,
      'POST',
      fd,
      () => {}
    );
    setPortfolio(res.portfolio);
    setNotice('Profile picture updated!');
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    if (!portfolio) return;
    const order = [...portfolio.customization.section_order];
    const target = index + direction;
    if (target < 0 || target >= order.length) return;
    [order[index], order[target]] = [order[target], order[index]];
    setPortfolio({
      ...portfolio,
      customization: { ...portfolio.customization, section_order: order },
    });
  };

  const toggleSectionVisibility = (sectionId: string) => {
    if (!portfolio) return;
    const hidden = new Set(portfolio.customization.hidden_sections);
    if (hidden.has(sectionId)) hidden.delete(sectionId);
    else hidden.add(sectionId);
    setPortfolio({
      ...portfolio,
      customization: { ...portfolio.customization, hidden_sections: Array.from(hidden) },
    });
  };

  const addCustomSection = () => {
    if (!portfolio || !newCustomTitle.trim()) return;
    const next = [
      ...(portfolio.customization.custom_sections || []),
      { id: `custom-${Date.now()}`, title: newCustomTitle.trim(), body: newCustomBody.trim() },
    ];
    setPortfolio({
      ...portfolio,
      customization: { ...portfolio.customization, custom_sections: next },
    });
    setNewCustomTitle('');
    setNewCustomBody('');
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050816] text-white">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
      </div>
    );
  }

  if (!portfolio) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#050816] text-white gap-4">
        <p>Portfolio not found.</p>
        <Link to="/dashboard" className="text-cyan-400 hover:underline">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const publicPath = `/p/${portfolio.slug}`;
  const fullPublicUrl = `${window.location.origin}${publicPath}`;

  return (
    <div className="flex h-screen flex-col bg-[#050816] text-slate-100 overflow-hidden">
      {/* Top Studio Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#070b1d] px-4 py-3">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Dashboard
          </Link>
          <div>
            <h1 className="text-sm font-bold text-white truncate max-w-[220px]">{portfolio.title}</h1>
            <p className="text-[11px] text-slate-400">/p/{portfolio.slug}</p>
          </div>
          {notice && (
            <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-xs text-emerald-300">
              {notice}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-xl border border-white/10 bg-white/5 p-0.5">
            <button
              onClick={() => setPreviewDevice('desktop')}
              className={`rounded-lg p-1.5 ${
                previewDevice === 'desktop' ? 'bg-indigo-500 text-white' : 'text-slate-400'
              }`}
              title="Desktop preview"
            >
              <Monitor className="h-4 w-4" />
            </button>
            <button
              onClick={() => setPreviewDevice('mobile')}
              className={`rounded-lg p-1.5 ${
                previewDevice === 'mobile' ? 'bg-indigo-500 text-white' : 'text-slate-400'
              }`}
              title="Mobile preview"
            >
              <Smartphone className="h-4 w-4" />
            </button>
          </div>

          <button
            onClick={() => handleSave()}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/15 disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save
          </button>

          <button
            onClick={handlePublishToggle}
            disabled={publishing}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              portfolio.is_published
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                : 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white'
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            {portfolio.is_published ? 'Published (Live)' : 'Publish Site'}
          </button>

          {portfolio.is_published && (
            <a
              href={publicPath}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-white/15 p-2 text-cyan-300 hover:bg-white/10"
              title="Open public portfolio"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>
      </header>

      {/* Main Split View: Controls + Live 3D Preview */}
      <div className="flex flex-1 overflow-hidden flex-col lg:flex-row">
        {/* Left Sidebar Studio Controls */}
        <aside className="w-full lg:w-[390px] shrink-0 border-r border-white/10 bg-[#080c20] flex flex-col overflow-hidden">
          <div className="grid grid-cols-4 border-b border-white/10 text-xs font-semibold">
            {(['design', 'content', 'sections', 'publish'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-3 capitalize transition ${
                  activeTab === tab
                    ? 'border-b-2 border-cyan-400 text-cyan-300 bg-white/[0.04]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-5 text-sm">
            {activeTab === 'design' && (
              <>
                <div>
                  <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <Sparkles className="h-3.5 w-3.5 text-cyan-400" /> 3D Theme Template
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {THEME_OPTIONS.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => handleSwitchTheme(t.id)}
                        className={`rounded-xl border p-2.5 text-left text-xs font-medium transition ${
                          portfolio.theme === t.id
                            ? 'border-cyan-400 bg-cyan-500/15 text-white'
                            : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {t.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <Palette className="h-3.5 w-3.5 text-cyan-400" /> Colors
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {(
                      [
                        ['primary_color', 'Primary'],
                        ['accent_color', 'Accent'],
                        ['background_color', 'Background'],
                        ['text_color', 'Text'],
                      ] as const
                    ).map(([key, label]) => (
                      <label key={key} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                        <span className="text-xs text-slate-300">{label}</span>
                        <input
                          type="color"
                          value={portfolio.customization[key]}
                          onChange={(e) =>
                            setPortfolio({
                              ...portfolio,
                              customization: { ...portfolio.customization, [key]: e.target.value },
                            })
                          }
                          className="h-6 w-8 cursor-pointer bg-transparent border-0"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Typography
                  </label>
                  <select
                    value={portfolio.customization.font_family}
                    onChange={(e) =>
                      setPortfolio({
                        ...portfolio,
                        customization: { ...portfolio.customization, font_family: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2.5 text-xs text-white"
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Background Style
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {(['nebula', 'grid', 'gradient', 'minimal'] as const).map((bg) => (
                      <button
                        key={bg}
                        onClick={() =>
                          setPortfolio({
                            ...portfolio,
                            customization: { ...portfolio.customization, background_style: bg },
                          })
                        }
                        className={`rounded-lg border py-1.5 text-xs capitalize ${
                          portfolio.customization.background_style === bg
                            ? 'border-cyan-400 bg-cyan-500/20 text-white'
                            : 'border-white/10 bg-white/5 text-slate-400'
                        }`}
                      >
                        {bg}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">3D Animation Engine</span>
                    <input
                      type="checkbox"
                      checked={portfolio.customization.animation_3d_enabled}
                      onChange={(e) =>
                        setPortfolio({
                          ...portfolio,
                          customization: {
                            ...portfolio.customization,
                            animation_3d_enabled: e.target.checked,
                          },
                        })
                      }
                    />
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(['orbital', 'float', 'pulse', 'warp'] as const).map((st) => (
                      <button
                        key={st}
                        onClick={() =>
                          setPortfolio({
                            ...portfolio,
                            customization: { ...portfolio.customization, animation_3d_style: st },
                          })
                        }
                        className={`rounded-lg py-1 text-[11px] capitalize border ${
                          portfolio.customization.animation_3d_style === st
                            ? 'border-cyan-400 bg-cyan-500/20 text-white'
                            : 'border-white/10 text-slate-400'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                      <span>Speed</span>
                      <span>{portfolio.customization.animation_3d_speed.toFixed(1)}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.2"
                      max="3"
                      step="0.1"
                      value={portfolio.customization.animation_3d_speed}
                      onChange={(e) =>
                        setPortfolio({
                          ...portfolio,
                          customization: {
                            ...portfolio.customization,
                            animation_3d_speed: parseFloat(e.target.value),
                          },
                        })
                      }
                      className="w-full"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Profile Picture
                  </label>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-white/5 py-3 text-xs text-cyan-300 hover:bg-white/10">
                    <ImagePlus className="h-4 w-4" />
                    Upload Avatar Image
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleAvatarUpload(f);
                      }}
                    />
                  </label>
                </div>
              </>
            )}

            {activeTab === 'content' && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Full Name</label>
                  <input
                    value={portfolio.content_data.hero.full_name}
                    onChange={(e) =>
                      setPortfolio({
                        ...portfolio,
                        content_data: {
                          ...portfolio.content_data,
                          hero: { ...portfolio.content_data.hero, full_name: e.target.value },
                        },
                      })
                    }
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Headline</label>
                  <input
                    value={portfolio.content_data.hero.headline}
                    onChange={(e) =>
                      setPortfolio({
                        ...portfolio,
                        content_data: {
                          ...portfolio.content_data,
                          hero: { ...portfolio.content_data.hero, headline: e.target.value },
                        },
                      })
                    }
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Hero Tagline</label>
                  <textarea
                    rows={3}
                    value={portfolio.content_data.hero.tagline}
                    onChange={(e) =>
                      setPortfolio({
                        ...portfolio,
                        content_data: {
                          ...portfolio.content_data,
                          hero: { ...portfolio.content_data.hero, tagline: e.target.value },
                        },
                      })
                    }
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">About Bio</label>
                  <textarea
                    rows={4}
                    value={portfolio.content_data.about.bio}
                    onChange={(e) =>
                      setPortfolio({
                        ...portfolio,
                        content_data: {
                          ...portfolio.content_data,
                          about: { ...portfolio.content_data.about, bio: e.target.value },
                        },
                      })
                    }
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Contact Email</label>
                  <input
                    value={portfolio.content_data.contact.email}
                    onChange={(e) =>
                      setPortfolio({
                        ...portfolio,
                        content_data: {
                          ...portfolio.content_data,
                          contact: { ...portfolio.content_data.contact, email: e.target.value },
                        },
                      })
                    }
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
            )}

            {activeTab === 'sections' && (
              <div className="space-y-4">
                <p className="text-xs text-slate-400">
                  Reorder sections or toggle visibility in real time.
                </p>
                <div className="space-y-2">
                  {portfolio.customization.section_order.map((sec, idx) => {
                    const isHidden = portfolio.customization.hidden_sections.includes(sec);
                    return (
                      <div
                        key={sec}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2"
                      >
                        <span className={`text-xs font-medium capitalize ${isHidden ? 'line-through opacity-50' : ''}`}>
                          {sec.replace('_', ' ')}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => moveSection(idx, -1)}
                            className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => moveSection(idx, 1)}
                            className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => toggleSectionVisibility(sec)}
                            className="rounded p-1 text-cyan-300 hover:bg-white/10"
                          >
                            {isHidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-white/10 pt-4 space-y-2.5">
                  <p className="text-xs font-semibold text-white">Add Custom Section</p>
                  <input
                    placeholder="Section Title (e.g. Speaking)"
                    value={newCustomTitle}
                    onChange={(e) => setNewCustomTitle(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                  <textarea
                    rows={2}
                    placeholder="Section content..."
                    value={newCustomBody}
                    onChange={(e) => setNewCustomBody(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                  <button
                    onClick={addCustomSection}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2 text-xs font-semibold text-cyan-300 hover:bg-white/15"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Section
                  </button>

                  {(portfolio.customization.custom_sections || []).map((cs) => (
                    <div key={cs.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                      <span className="text-xs truncate">{cs.title}</span>
                      <button
                        onClick={() =>
                          setPortfolio({
                            ...portfolio,
                            customization: {
                              ...portfolio.customization,
                              custom_sections: portfolio.customization.custom_sections.filter((x) => x.id !== cs.id),
                            },
                          })
                        }
                        className="text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'publish' && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Portfolio Title</label>
                  <input
                    value={portfolio.title}
                    onChange={(e) => setPortfolio({ ...portfolio, title: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Public URL Slug</label>
                  <input
                    value={portfolio.slug}
                    onChange={(e) => setPortfolio({ ...portfolio, slug: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                  <div className="mt-2 flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-[11px] text-cyan-300">
                    <span className="truncate">{fullPublicUrl}</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(fullPublicUrl);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 1800);
                      }}
                      className="ml-2 shrink-0"
                    >
                      {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">SEO Title</label>
                  <input
                    value={portfolio.seo_title || ''}
                    onChange={(e) => setPortfolio({ ...portfolio, seo_title: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">SEO Description</label>
                  <textarea
                    rows={3}
                    value={portfolio.seo_description || ''}
                    onChange={(e) => setPortfolio({ ...portfolio, seo_description: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">
                    Custom Domain (Future / Enterprise DNS Ready)
                  </label>
                  <input
                    placeholder="portfolio.yourdomain.com"
                    value={portfolio.custom_domain || ''}
                    onChange={(e) => setPortfolio({ ...portfolio, custom_domain: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Right Live Preview Canvas */}
        <main className="flex-1 overflow-auto bg-[#030510] p-4 sm:p-6 flex justify-center">
          <div
            className={`relative overflow-y-auto rounded-2xl border border-white/15 shadow-2xl transition-all duration-300 ${
              previewDevice === 'mobile' ? 'w-[390px] h-[760px]' : 'w-full h-full'
            }`}
          >
            <PortfolioRenderer
              theme={portfolio.theme}
              content={portfolio.content_data}
              customization={portfolio.customization}
              contained
              isMobilePreview={previewDevice === 'mobile'}
            />
          </div>
        </main>
      </div>
    </div>
  );
};
