import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Box,
  Check,
  ChevronDown,
  Cpu,
  Globe,
  Layers,
  Palette,
  ShieldCheck,
  Sparkles,
  Upload,
  Wand2,
} from 'lucide-react';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';
import { GlassCard } from '../components/common/GlassCard';
import { LandingHeroCanvas } from '../components/three/LandingHeroCanvas';

const STEPS = [
  {
    step: '01',
    icon: Upload,
    title: 'Upload PDF or DOCX',
    desc: 'Drag and drop your existing resume. We validate file signatures securely and extract every line with precision.',
  },
  {
    step: '02',
    icon: Cpu,
    title: 'Grounded AI Extraction',
    desc: 'Our AI converts your experience, projects, skills, and achievements into verified structured JSON — never fabricating facts.',
  },
  {
    step: '03',
    icon: Box,
    title: 'Choose 3D Theme & Customize',
    desc: 'Switch between 4 WebGL 3D templates, adjust colors, fonts, sections, and 3D animations in our live studio.',
  },
  {
    step: '04',
    icon: Globe,
    title: 'Publish One-Click URL',
    desc: 'Deploy immediately to your own SEO-optimized public URL like portfolioai.com/p/yourname with live analytics.',
  },
];

const FEATURES = [
  {
    icon: Sparkles,
    title: 'Zero-Hallucination AI',
    desc: 'Strictly grounded in your real resume data. Review and edit every extracted field before generation.',
  },
  {
    icon: Layers,
    title: '4 Interactive 3D Worlds',
    desc: 'Switch effortlessly between Futuristic Developer, Creative Professional, Minimal Professional, and Space Explorer.',
  },
  {
    icon: Wand2,
    title: 'Live Customization Studio',
    desc: 'Edit text, upload avatars, reorder or toggle all 10 sections, tune 3D motion speed, and preview Desktop & Mobile.',
  },
  {
    icon: Palette,
    title: 'Awwwards-Grade Typography & Glass UI',
    desc: 'Curated Apple-level typography pairings, adaptive contrast, and smooth GPU-accelerated Framer Motion transitions.',
  },
  {
    icon: Globe,
    title: 'Instant Public Publishing & SEO',
    desc: 'Every portfolio receives a unique public slug, social sharing preview cards, and real-time view tracking.',
  },
  {
    icon: ShieldCheck,
    title: 'Enterprise-Grade Privacy',
    desc: 'JWT auth, strict file validation, owner-only resume access, and instant account & file deletion anytime.',
  },
];

const THEME_SHOWCASE = [
  {
    id: 'futuristic_developer',
    name: 'Futuristic Developer',
    badge: 'Cyber Neon',
    gradient: 'from-indigo-600/30 via-cyan-500/20 to-slate-900',
    desc: 'Dark neon grid, rotating geometric polyhedra, and high-contrast engineering storytelling.',
  },
  {
    id: 'creative_professional',
    name: 'Creative Professional',
    badge: 'Iridescent',
    gradient: 'from-fuchsia-600/30 via-amber-500/20 to-purple-950',
    desc: 'Fluid morphing 3D meshes, rich gradient lighting, and expressive editorial cards.',
  },
  {
    id: 'minimal_professional',
    name: 'Minimal Professional',
    badge: 'Architectural',
    gradient: 'from-slate-200/20 via-blue-400/20 to-slate-800',
    desc: 'Clean architectural glass rings, refined spacing, and executive typographic clarity.',
  },
  {
    id: 'space_explorer',
    name: 'Space Explorer',
    badge: 'Deep Cosmos',
    gradient: 'from-violet-600/30 via-sky-500/20 to-black',
    desc: 'Animated orbiting planets, deep starfields, and futuristic cosmic navigation.',
  },
];

const PRICING = [
  {
    name: 'Starter',
    price: '$0',
    period: '/month',
    desc: 'Everything you need to turn your resume into a live 3D website.',
    features: [
      'PDF & DOCX resume parsing',
      'All 4 interactive 3D themes',
      'Live Studio customization',
      '1 published portfolio URL (/p/name)',
    ],
    cta: 'Start Free',
    highlight: false,
  },
  {
    name: 'Pro Creator',
    price: '$19',
    period: '/month',
    desc: 'For engineers, designers, and consultants building multiple personal brands.',
    features: [
      'Unlimited resumes & 3D portfolios',
      'Priority AI copy enhancement',
      'Portfolio duplication & A/B themes',
      'Detailed visitor & view analytics',
      'Custom domain support (coming soon)',
    ],
    cta: 'Go Pro',
    highlight: true,
  },
  {
    name: 'Teams & Bootcamps',
    price: '$79',
    period: '/month',
    desc: 'Empower cohorts, studios, and agencies with unified portfolio management.',
    features: [
      'Up to 25 member seats',
      'Admin analytics & AI monitoring',
      'Shared template presets',
      'Dedicated cloud storage & SLA',
    ],
    cta: 'Contact Sales',
    highlight: false,
  },
];

const FAQS = [
  {
    q: 'Does the AI ever invent fake experience or skills?',
    a: 'Never. Our extraction pipeline strictly parses facts present in your uploaded PDF or DOCX, and lets you review and edit the structured JSON before generating your website.',
  },
  {
    q: 'Can I switch 3D templates without re-uploading my resume?',
    a: 'Yes! Your portfolio content is decoupled from the 3D theme engine. Switch between all 4 themes in one click inside the Studio Editor.',
  },
  {
    q: 'What file formats are supported?',
    a: 'Text-based PDF and DOCX files up to 10 MB are validated using both extension and file signature checks.',
  },
  {
    q: 'Can I delete my resume and account data later?',
    a: 'Yes. You can replace or delete individual resumes at any time, or permanently delete your entire account and stored files from Account Settings.',
  },
];

export const LandingPage: React.FC = () => {
  const [mousePos, setMousePos] = useState({ x: 50, y: 30 });
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative min-h-screen bg-[#050816] text-slate-100 overflow-x-hidden"
    >
      {/* Interactive cursor radial glow */}
      <div
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(600px circle at ${mousePos.x}% ${mousePos.y}%, rgba(99, 102, 241, 0.12), transparent 60%)`,
        }}
      />

      <Navbar />

      {/* HERO SECTION */}
      <section className="relative min-h-[88vh] flex items-center pt-12 pb-20">
        <LandingHeroCanvas />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-cyan-300 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              AI-Powered 3D Personal Website Platform
            </div>

            <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl leading-[1.05]">
              Your Resume Deserves{' '}
              <span className="gradient-text">More Than a PDF.</span>
            </h1>

            <p className="mt-6 max-w-2xl text-lg text-slate-300 sm:text-xl leading-relaxed">
              Transform your resume into a stunning 3D interactive portfolio with AI.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/create"
                className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 via-indigo-400 to-cyan-400 px-7 py-4 text-base font-semibold text-white shadow-[0_0_40px_rgba(99,102,241,0.45)] transition hover:scale-[1.02]"
              >
                Generate My Portfolio
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/examples"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/5 px-7 py-4 text-base font-semibold text-white backdrop-blur-md transition hover:bg-white/10"
              >
                Explore Examples
              </Link>
            </div>

            <div className="mt-12 grid max-w-xl grid-cols-3 gap-4">
              {[
                { label: '3D Themes', value: '4 Worlds' },
                { label: 'Resume Input', value: 'PDF / DOCX' },
                { label: 'Hallucinations', value: 'Zero' },
              ].map((stat) => (
                <div key={stat.label} className="glass-panel rounded-2xl px-4 py-3">
                  <p className="text-lg font-bold text-white">{stat.value}</p>
                  <p className="text-xs text-slate-400">{stat.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="relative z-10 py-24 border-t border-white/5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">Workflow</span>
            <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              From Static Document to Living 3D Site in Minutes
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <GlassCard key={item.step} delay={idx * 0.08}>
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/20 text-cyan-300 border border-indigo-400/20">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-500">{item.step}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.desc}</p>
                </GlassCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="relative z-10 py-24 border-t border-white/5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">Capabilities</span>
            <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              Engineered for Authentic Personal Branding
            </h2>
            <p className="mt-3 text-slate-400">
              Every portfolio looks like a custom-built personal website — never a rigid resume template.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <GlassCard key={feat.title} delay={idx * 0.06}>
                  <Icon className="h-6 w-6 text-cyan-300" />
                  <h3 className="mt-4 text-lg font-semibold text-white">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{feat.desc}</p>
                </GlassCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* PORTFOLIO EXAMPLES */}
      <section id="examples" className="relative z-10 py-24 border-t border-white/5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">3D Templates</span>
              <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
                Four Signature Interactive Worlds
              </h2>
            </div>
            <Link
              to="/examples"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:underline"
            >
              Launch Interactive Preview <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {THEME_SHOWCASE.map((theme, idx) => (
              <GlassCard key={theme.id} delay={idx * 0.08} className="overflow-hidden p-0">
                <div className={`h-40 bg-gradient-to-br ${theme.gradient} p-6 flex flex-col justify-between`}>
                  <span className="self-start rounded-full border border-white/20 bg-black/30 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
                    {theme.badge}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-white">{theme.name}</h3>
                </div>
                <div className="p-6 flex items-center justify-between gap-4">
                  <p className="text-sm text-slate-300">{theme.desc}</p>
                  <Link
                    to={`/examples?theme=${theme.id}`}
                    className="shrink-0 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/15"
                  >
                    Preview 3D
                  </Link>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="relative z-10 py-24 border-t border-white/5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">Pricing</span>
            <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              Simple, Transparent Plans
            </h2>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {PRICING.map((plan, idx) => (
              <GlassCard
                key={plan.name}
                delay={idx * 0.08}
                className={plan.highlight ? 'border-cyan-400/50 bg-indigo-500/[0.08]' : ''}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                  {plan.highlight && (
                    <span className="rounded-full bg-cyan-400/20 px-3 py-0.5 text-xs font-semibold text-cyan-300">
                      Most Popular
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="font-display text-4xl font-bold text-white">{plan.price}</span>
                  <span className="text-sm text-slate-400">{plan.period}</span>
                </div>
                <p className="mt-3 text-sm text-slate-400">{plan.desc}</p>
                <ul className="mt-6 space-y-2.5 text-sm text-slate-200">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-cyan-400 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to="/register"
                  className={`mt-8 block w-full rounded-xl py-3 text-center text-sm font-semibold transition ${
                    plan.highlight
                      ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/25'
                      : 'border border-white/15 bg-white/5 text-white hover:bg-white/10'
                  }`}
                >
                  {plan.cta}
                </Link>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="relative z-10 py-24 border-t border-white/5">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">FAQ</span>
            <h2 className="mt-2 font-display text-3xl font-bold text-white">Frequently Asked Questions</h2>
          </div>

          <div className="mt-10 space-y-3">
            {FAQS.map((item, idx) => (
              <div key={idx} className="glass-panel rounded-2xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between px-6 py-4 text-left font-medium text-white"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition-transform ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="border-t border-white/10 px-6 py-4 text-sm text-slate-300 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
