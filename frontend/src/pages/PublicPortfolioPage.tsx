import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { PublicPortfolio } from '../types';
import { PortfolioRenderer } from '../components/portfolio/PortfolioRenderer';

export const PublicPortfolioPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<PublicPortfolio | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    apiRequest<PublicPortfolio>(`/api/public/p/${slug}`, {}, false)
      .then((res) => {
        setData(res);
        document.title = res.seo_title || res.title;
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc && res.seo_description) {
          metaDesc.setAttribute('content', res.seo_description);
        }
        const ogTitle = document.querySelector('meta[property="og:title"]');
        if (ogTitle) {
          ogTitle.setAttribute('content', res.seo_title || res.title);
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Portfolio not found.'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050816] text-white">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#050816] px-4 text-center text-white">
        <h1 className="font-display text-3xl font-bold">Portfolio Not Found</h1>
        <p className="mt-2 text-sm text-slate-400">
          {error || 'This portfolio may be unpublished or does not exist.'}
        </p>
        <Link
          to="/"
          className="mt-6 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Create Your Own 3D Portfolio
        </Link>
      </div>
    );
  }

  return (
    <PortfolioRenderer
      theme={data.theme}
      content={data.content_data}
      customization={data.customization}
    />
  );
};
