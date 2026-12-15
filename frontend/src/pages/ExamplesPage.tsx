import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import type { PortfolioContentData, PortfolioCustomization, ThemeId } from '../types';
import { PortfolioRenderer } from '../components/portfolio/PortfolioRenderer';

const SAMPLE_CONTENT: PortfolioContentData = {
  hero: {
    eyebrow: 'Interactive 3D Portfolio',
    full_name: 'Karthikeya Sharma',
    headline: 'Senior Full-Stack & 3D Web Architect',
    tagline:
      'Building real-time WebGL experiences, scalable FastAPI backends, and human-centered cloud systems.',
    cta_primary: 'Explore My Work',
    location: 'San Francisco, CA',
  },
  about: {
    heading: 'About Karthikeya',
    bio: 'Software architect with 6+ years crafting distributed Python APIs, TypeScript design systems, and interactive Three.js graphics engines. Passionate about bridging engineering rigor with tactile 3D storytelling.',
    highlights: [],
  },
  skills: {
    heading: 'Skills & Technologies',
    technical_skills: ['TypeScript', 'React', 'Three.js', 'Python', 'FastAPI', 'PostgreSQL', 'Docker', 'AWS'],
    general_skills: ['System Architecture', 'Technical Leadership', 'UI/UX Engineering', 'Cloud Security'],
  },
  experience: {
    heading: 'Work Experience',
    items: [
      {
        role: 'Staff Frontend & 3D Engineer',
        company: 'Nebula Interactive',
        location: 'San Francisco, CA',
        start_date: '2023',
        end_date: 'Present',
        highlights: [
          'Architected a browser-based 3D configurator rendering at 60 FPS across mobile and desktop.',
          'Reduced asset bundle sizes by 54% via procedural Three.js geometry.',
        ],
      },
      {
        role: 'Senior Backend Engineer',
        company: 'Aether Cloud',
        location: 'Remote',
        start_date: '2020',
        end_date: '2023',
        highlights: [
          'Designed multi-tenant FastAPI & PostgreSQL microservices serving 2M+ monthly requests.',
        ],
      },
    ],
  },
  projects: {
    heading: 'Featured Projects',
    items: [
      {
        name: 'VoxelForge Studio',
        description: 'Procedural 3D terrain & shader playground running inside WebGL.',
        technologies: ['React Three Fiber', 'GLSL', 'TypeScript'],
        url: 'https://github.com',
        highlights: ['Featured in WebGL Showcase 2024'],
      },
      {
        name: 'PulseMetrics API',
        description: 'High-throughput telemetry ingestion pipeline built on FastAPI and Redis.',
        technologies: ['Python', 'FastAPI', 'PostgreSQL', 'Docker'],
        url: 'https://github.com',
        highlights: ['Sub-15ms p95 query latency'],
      },
    ],
  },
  education: {
    heading: 'Education',
    items: [
      {
        degree: 'B.S. in Computer Science',
        institution: 'University of California',
        location: 'Berkeley, CA',
        graduation_year: '2019',
        gpa: '3.9',
        details: 'Focus on Computer Graphics & Distributed Systems',
      },
    ],
  },
  certifications: {
    heading: 'Certifications',
    items: [
      { name: 'AWS Certified Solutions Architect', issuer: 'Amazon Web Services', date: '2024', credential_url: '' },
    ],
  },
  achievements: {
    heading: 'Achievements & Honors',
    items: ['1st Place — Global Creative WebGL Hackathon', 'Open-source maintainer with 4.2k+ GitHub stars'],
  },
  contact: {
    heading: "Let's Build Something Remarkable",
    subheading: 'Available for principal engineering roles and select advisory engagements.',
    email: 'karthikeya@example.com',
    phone: '+1 (555) 234-5678',
    location: 'San Francisco, CA',
    website: 'https://portfolioai.com/p/karthikeya',
  },
  social_links: {
    linkedin: 'https://linkedin.com',
    github: 'https://github.com',
    twitter: 'https://x.com',
    dribbble: '',
    behance: '',
    other: [],
  },
};

const THEME_CONFIGS: Record<ThemeId, { label: string; custom: PortfolioCustomization }> = {
  futuristic_developer: {
    label: 'Futuristic Developer',
    custom: {
      primary_color: '#6366f1',
      accent_color: '#22d3ee',
      background_color: '#050816',
      text_color: '#f8fafc',
      font_family: 'Space Grotesk',
      background_style: 'grid',
      animation_3d_enabled: true,
      animation_3d_style: 'orbital',
      animation_3d_speed: 1,
      avatar_url: '',
      section_order: ['hero', 'about', 'skills', 'experience', 'projects', 'education', 'certifications', 'achievements', 'contact', 'social_links'],
      hidden_sections: [],
      custom_sections: [],
    },
  },
  creative_professional: {
    label: 'Creative Professional',
    custom: {
      primary_color: '#ec4899',
      accent_color: '#f59e0b',
      background_color: '#120824',
      text_color: '#fdf4ff',
      font_family: 'Outfit',
      background_style: 'gradient',
      animation_3d_enabled: true,
      animation_3d_style: 'float',
      animation_3d_speed: 1.1,
      avatar_url: '',
      section_order: ['hero', 'about', 'projects', 'skills', 'experience', 'education', 'certifications', 'achievements', 'contact', 'social_links'],
      hidden_sections: [],
      custom_sections: [],
    },
  },
  minimal_professional: {
    label: 'Minimal Professional',
    custom: {
      primary_color: '#0f172a',
      accent_color: '#3b82f6',
      background_color: '#f8fafc',
      text_color: '#0f172a',
      font_family: 'Inter',
      background_style: 'minimal',
      animation_3d_enabled: true,
      animation_3d_style: 'pulse',
      animation_3d_speed: 0.7,
      avatar_url: '',
      section_order: ['hero', 'about', 'experience', 'projects', 'skills', 'education', 'certifications', 'achievements', 'contact', 'social_links'],
      hidden_sections: [],
      custom_sections: [],
    },
  },
  space_explorer: {
    label: 'Space Explorer',
    custom: {
      primary_color: '#8b5cf6',
      accent_color: '#38bdf8',
      background_color: '#02040a',
      text_color: '#e2e8f0',
      font_family: 'Space Grotesk',
      background_style: 'nebula',
      animation_3d_enabled: true,
      animation_3d_style: 'warp',
      animation_3d_speed: 1,
      avatar_url: '',
      section_order: ['hero', 'about', 'skills', 'projects', 'experience', 'education', 'certifications', 'achievements', 'contact', 'social_links'],
      hidden_sections: [],
      custom_sections: [],
    },
  },
};

export const ExamplesPage: React.FC = () => {
  const [params] = useSearchParams();
  const initialTheme = (params.get('theme') as ThemeId) || 'futuristic_developer';
  const [activeTheme, setActiveTheme] = useState<ThemeId>(
    THEME_CONFIGS[initialTheme] ? initialTheme : 'futuristic_developer'
  );

  return (
    <div className="relative min-h-screen">
      {/* Floating Theme Switcher Bar */}
      <div className="sticky top-0 z-50 border-b border-white/15 bg-black/75 backdrop-blur-xl px-4 py-3">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Back Home
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {(Object.keys(THEME_CONFIGS) as ThemeId[]).map((tid) => (
              <button
                key={tid}
                onClick={() => setActiveTheme(tid)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeTheme === tid
                    ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow'
                    : 'border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {THEME_CONFIGS[tid].label}
              </button>
            ))}
          </div>

          <Link
            to="/create"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-900 hover:bg-slate-200"
          >
            <Sparkles className="h-3.5 w-3.5" /> Build Yours
          </Link>
        </div>
      </div>

      <PortfolioRenderer
        theme={activeTheme}
        content={SAMPLE_CONTENT}
        customization={THEME_CONFIGS[activeTheme].custom}
      />
    </div>
  );
};
