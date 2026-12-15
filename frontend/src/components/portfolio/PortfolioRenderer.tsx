import React from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Briefcase,
  Code2,
  ExternalLink,
  FolderGit2,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Terminal,
  Trophy,
  User,
} from 'lucide-react';
import type { PortfolioContentData, PortfolioCustomization, ThemeId } from '../../types';
import { Portfolio3DScene } from '../three/Portfolio3DScene';

interface PortfolioRendererProps {
  theme: ThemeId;
  content: PortfolioContentData;
  customization: PortfolioCustomization;
  contained?: boolean;
  isMobilePreview?: boolean;
}

export const PortfolioRenderer: React.FC<PortfolioRendererProps> = ({
  theme,
  content,
  customization,
  contained = false,
  isMobilePreview = false,
}) => {
  const isLight = theme === 'minimal_professional';
  const cardClass = isLight
    ? 'bg-white/80 backdrop-blur-md border border-slate-200/80 shadow-sm text-slate-900'
    : 'bg-white/[0.045] backdrop-blur-xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.35)]';

  const mutedText = isLight ? 'text-slate-600' : 'text-slate-300/85';
  const subtleBorder = isLight ? 'border-slate-200' : 'border-white/10';
  const hiddenSet = new Set(customization.hidden_sections || []);

  const orderedSections = (customization.section_order?.length
    ? customization.section_order
    : [
        'hero',
        'about',
        'skills',
        'experience',
        'projects',
        'education',
        'certifications',
        'achievements',
        'contact',
        'social_links',
      ]
  ).filter((sec) => !hiddenSet.has(sec));

  const navItems = orderedSections
    .filter((s) => s !== 'hero')
    .slice(0, 5)
    .map((s) => ({
      id: s,
      label: s === 'social_links' ? 'Social' : s.charAt(0).toUpperCase() + s.slice(1),
    }));

  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case 'hero':
        return (
          <section key="hero" id="hero" className="relative pt-14 pb-16 sm:pt-24 sm:pb-24">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-3xl"
            >
              <div className="flex flex-wrap items-center gap-4 mb-6">
                {customization.avatar_url && (
                  <img
                    src={customization.avatar_url}
                    alt={content.hero.full_name}
                    className="h-20 w-20 rounded-2xl object-cover border-2 shadow-lg"
                    style={{ borderColor: customization.accent_color }}
                  />
                )}
                <div>
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-widest border"
                    style={{
                      borderColor: `${customization.accent_color}55`,
                      backgroundColor: `${customization.primary_color}22`,
                      color: customization.accent_color,
                    }}
                  >
                    {theme === 'futuristic_developer' ? (
                      <Terminal className="h-3.5 w-3.5" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    {content.hero.eyebrow || 'Interactive 3D Portfolio'}
                  </span>
                  {content.hero.location && (
                    <p className={`mt-2 flex items-center gap-1.5 text-xs ${mutedText}`}>
                      <MapPin className="h-3.5 w-3.5" />
                      {content.hero.location}
                    </p>
                  )}
                </div>
              </div>

              <h1
                className={`font-bold tracking-tight leading-[1.08] ${
                  isMobilePreview ? 'text-3xl' : 'text-4xl sm:text-6xl'
                }`}
              >
                {content.hero.full_name}
              </h1>

              {content.hero.headline && (
                <p
                  className="mt-4 text-xl sm:text-2xl font-medium"
                  style={{ color: customization.accent_color }}
                >
                  {content.hero.headline}
                </p>
              )}

              {content.hero.tagline && (
                <p className={`mt-5 max-w-2xl text-base sm:text-lg leading-relaxed ${mutedText}`}>
                  {content.hero.tagline}
                </p>
              )}

              <div className="mt-8 flex flex-wrap gap-3.5">
                <a
                  href="#projects"
                  className="rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-90"
                  style={{
                    background: `linear-gradient(135deg, ${customization.primary_color}, ${customization.accent_color})`,
                  }}
                >
                  {content.hero.cta_primary || 'Explore My Work'}
                </a>
                <a
                  href="#contact"
                  className={`rounded-xl border px-6 py-3 text-sm font-semibold transition ${
                    isLight
                      ? 'border-slate-300 text-slate-800 hover:bg-slate-100'
                      : 'border-white/20 text-white hover:bg-white/10'
                  }`}
                >
                  Contact Me
                </a>
              </div>
            </motion.div>
          </section>
        );

      case 'about':
        if (!content.about.bio) return null;
        return (
          <section key="about" id="about" className="py-10">
            <div className={`rounded-3xl p-7 sm:p-9 ${cardClass}`}>
              <div className="flex items-center gap-2.5 mb-4">
                <User className="h-5 w-5" style={{ color: customization.accent_color }} />
                <h2 className="text-2xl font-bold">{content.about.heading || 'About Me'}</h2>
              </div>
              <p className={`text-base sm:text-lg leading-relaxed whitespace-pre-line ${mutedText}`}>
                {content.about.bio}
              </p>
            </div>
          </section>
        );

      case 'skills': {
        const tech = content.skills.technical_skills || [];
        const general = content.skills.general_skills || [];
        if (tech.length === 0 && general.length === 0) return null;
        return (
          <section key="skills" id="skills" className="py-10">
            <div className="flex items-center gap-2.5 mb-6">
              <Code2 className="h-5 w-5" style={{ color: customization.accent_color }} />
              <h2 className="text-2xl font-bold">{content.skills.heading || 'Skills & Technologies'}</h2>
            </div>
            <div className={`grid gap-6 ${isMobilePreview ? 'grid-cols-1' : 'md:grid-cols-2'}`}>
              {tech.length > 0 && (
                <div className={`rounded-2xl p-6 ${cardClass}`}>
                  <h3 className="text-xs font-semibold uppercase tracking-wider opacity-75 mb-4">
                    Technical Stack
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {tech.map((skill, i) => (
                      <span
                        key={i}
                        className="rounded-lg px-3 py-1.5 text-xs font-medium border"
                        style={{
                          borderColor: `${customization.accent_color}45`,
                          backgroundColor: `${customization.primary_color}1f`,
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {general.length > 0 && (
                <div className={`rounded-2xl p-6 ${cardClass}`}>
                  <h3 className="text-xs font-semibold uppercase tracking-wider opacity-75 mb-4">
                    Core Competencies
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {general.map((skill, i) => (
                      <span
                        key={i}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${subtleBorder}`}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        );
      }

      case 'experience': {
        const items = content.experience.items || [];
        if (items.length === 0) return null;
        return (
          <section key="experience" id="experience" className="py-10">
            <div className="flex items-center gap-2.5 mb-6">
              <Briefcase className="h-5 w-5" style={{ color: customization.accent_color }} />
              <h2 className="text-2xl font-bold">{content.experience.heading || 'Work Experience'}</h2>
            </div>
            <div className="space-y-5">
              {items.map((exp, idx) => (
                <div key={idx} className={`rounded-2xl p-6 ${cardClass}`}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold">{exp.role}</h3>
                      <p className="text-sm font-medium" style={{ color: customization.accent_color }}>
                        {[exp.company, exp.location].filter(Boolean).join(' • ')}
                      </p>
                    </div>
                    {(exp.start_date || exp.end_date) && (
                      <span className={`rounded-full border px-3 py-1 text-xs ${subtleBorder} ${mutedText}`}>
                        {[exp.start_date, exp.end_date].filter(Boolean).join(' — ')}
                      </span>
                    )}
                  </div>
                  {exp.highlights?.length > 0 && (
                    <ul className={`mt-4 space-y-1.5 text-sm list-disc pl-5 ${mutedText}`}>
                      {exp.highlights.map((h, hi) => (
                        <li key={hi}>{h}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      }

      case 'projects': {
        const items = content.projects.items || [];
        if (items.length === 0) return null;
        return (
          <section key="projects" id="projects" className="py-10">
            <div className="flex items-center gap-2.5 mb-6">
              <FolderGit2 className="h-5 w-5" style={{ color: customization.accent_color }} />
              <h2 className="text-2xl font-bold">{content.projects.heading || 'Featured Projects'}</h2>
            </div>
            <div className={`grid gap-5 ${isMobilePreview ? 'grid-cols-1' : 'md:grid-cols-2'}`}>
              {items.map((proj, idx) => (
                <div key={idx} className={`rounded-2xl p-6 flex flex-col justify-between ${cardClass}`}>
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-lg font-bold">{proj.name}</h3>
                      {proj.url && (
                        <a
                          href={proj.url}
                          target="_blank"
                          rel="noreferrer"
                          className="opacity-75 hover:opacity-100"
                          style={{ color: customization.accent_color }}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                    {proj.description && (
                      <p className={`mt-2 text-sm leading-relaxed ${mutedText}`}>{proj.description}</p>
                    )}
                    {proj.highlights?.length > 0 && (
                      <ul className={`mt-3 space-y-1 text-xs list-disc pl-4 ${mutedText}`}>
                        {proj.highlights.map((h, hi) => (
                          <li key={hi}>{h}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  {proj.technologies?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5 pt-3 border-t border-white/10">
                      {proj.technologies.map((tech, ti) => (
                        <span
                          key={ti}
                          className="rounded-md px-2 py-0.5 text-[11px] font-medium"
                          style={{
                            backgroundColor: `${customization.primary_color}25`,
                            color: customization.accent_color,
                          }}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      }

      case 'education': {
        const items = content.education.items || [];
        if (items.length === 0) return null;
        return (
          <section key="education" id="education" className="py-10">
            <div className="flex items-center gap-2.5 mb-6">
              <GraduationCap className="h-5 w-5" style={{ color: customization.accent_color }} />
              <h2 className="text-2xl font-bold">{content.education.heading || 'Education'}</h2>
            </div>
            <div className={`grid gap-4 ${isMobilePreview ? 'grid-cols-1' : 'md:grid-cols-2'}`}>
              {items.map((edu, idx) => (
                <div key={idx} className={`rounded-2xl p-5 ${cardClass}`}>
                  <h3 className="font-bold text-base">{edu.degree}</h3>
                  <p className="text-sm mt-1" style={{ color: customization.accent_color }}>
                    {edu.institution}
                  </p>
                  <p className={`text-xs mt-1 ${mutedText}`}>
                    {[edu.location, edu.graduation_year, edu.gpa ? `GPA: ${edu.gpa}` : '']
                      .filter(Boolean)
                      .join(' • ')}
                  </p>
                  {edu.details && <p className={`text-xs mt-2 ${mutedText}`}>{edu.details}</p>}
                </div>
              ))}
            </div>
          </section>
        );
      }

      case 'certifications': {
        const items = content.certifications.items || [];
        if (items.length === 0) return null;
        return (
          <section key="certifications" id="certifications" className="py-10">
            <div className="flex items-center gap-2.5 mb-6">
              <Award className="h-5 w-5" style={{ color: customization.accent_color }} />
              <h2 className="text-2xl font-bold">{content.certifications.heading || 'Certifications'}</h2>
            </div>
            <div className={`grid gap-4 ${isMobilePreview ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
              {items.map((cert, idx) => (
                <div key={idx} className={`rounded-2xl p-5 flex items-center justify-between gap-4 ${cardClass}`}>
                  <div>
                    <h3 className="font-semibold text-sm">{cert.name}</h3>
                    <p className={`text-xs mt-1 ${mutedText}`}>
                      {[cert.issuer, cert.date].filter(Boolean).join(' • ')}
                    </p>
                  </div>
                  {cert.credential_url && (
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: customization.accent_color }}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      }

      case 'achievements': {
        const items = content.achievements.items || [];
        if (items.length === 0) return null;
        return (
          <section key="achievements" id="achievements" className="py-10">
            <div className="flex items-center gap-2.5 mb-6">
              <Trophy className="h-5 w-5" style={{ color: customization.accent_color }} />
              <h2 className="text-2xl font-bold">{content.achievements.heading || 'Achievements'}</h2>
            </div>
            <div className={`rounded-2xl p-6 ${cardClass}`}>
              <ul className="space-y-3 text-sm">
                {items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: customization.accent_color }}
                    />
                    <span className={mutedText}>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      }

      case 'contact':
        return (
          <section key="contact" id="contact" className="py-10">
            <div className={`rounded-3xl p-7 sm:p-9 ${cardClass}`}>
              <h2 className="text-2xl font-bold">{content.contact.heading || 'Get In Touch'}</h2>
              {content.contact.subheading && (
                <p className={`mt-2 text-sm sm:text-base ${mutedText}`}>{content.contact.subheading}</p>
              )}
              <div className={`mt-6 grid gap-4 ${isMobilePreview ? 'grid-cols-1' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
                {content.contact.email && (
                  <a
                    href={`mailto:${content.contact.email}`}
                    className={`flex items-center gap-3 rounded-xl border p-4 transition hover:opacity-90 ${subtleBorder}`}
                  >
                    <Mail className="h-4 w-4 shrink-0" style={{ color: customization.accent_color }} />
                    <span className="truncate text-sm">{content.contact.email}</span>
                  </a>
                )}
                {content.contact.phone && (
                  <div className={`flex items-center gap-3 rounded-xl border p-4 ${subtleBorder}`}>
                    <Phone className="h-4 w-4 shrink-0" style={{ color: customization.accent_color }} />
                    <span className="text-sm">{content.contact.phone}</span>
                  </div>
                )}
                {content.contact.website && (
                  <a
                    href={content.contact.website}
                    target="_blank"
                    rel="noreferrer"
                    className={`flex items-center gap-3 rounded-xl border p-4 transition hover:opacity-90 ${subtleBorder}`}
                  >
                    <Globe className="h-4 w-4 shrink-0" style={{ color: customization.accent_color }} />
                    <span className="truncate text-sm">{content.contact.website}</span>
                  </a>
                )}
              </div>
            </div>
          </section>
        );

      case 'social_links': {
        const links = content.social_links;
        const linkList = [
          { label: 'LinkedIn', url: links?.linkedin, icon: Linkedin },
          { label: 'GitHub', url: links?.github, icon: FolderGit2 },
          { label: 'Twitter / X', url: links?.twitter, icon: Globe },
          { label: 'Dribbble', url: links?.dribbble, icon: Globe },
          { label: 'Behance', url: links?.behance, icon: Globe },
          ...(links?.other || []).map((u, idx) => ({ label: `Link ${idx + 1}`, url: u, icon: ExternalLink })),
        ].filter((l) => Boolean(l.url));
        if (linkList.length === 0) return null;
        return (
          <section key="social_links" id="social_links" className="py-8 pb-16">
            <div className="flex flex-wrap items-center justify-center gap-3">
              {linkList.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <a
                    key={idx}
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition hover:scale-105 ${cardClass}`}
                  >
                    <Icon className="h-4 w-4" style={{ color: customization.accent_color }} />
                    {item.label}
                  </a>
                );
              })}
            </div>
          </section>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div
      className={`relative min-h-screen w-full overflow-x-hidden`}
      style={{
        color: customization.text_color,
        fontFamily: `'${customization.font_family}', system-ui, sans-serif`,
      }}
    >
      <Portfolio3DScene theme={theme} customization={customization} contained={contained} />

      <div className="relative z-10 mx-auto max-w-5xl px-5 sm:px-8">
        <nav
          className={`flex items-center justify-between py-5 border-b ${subtleBorder} ${
            isMobilePreview ? 'text-xs' : 'text-sm'
          }`}
        >
          <span className="font-bold tracking-tight truncate max-w-[200px]">
            {content.hero.full_name}
          </span>
          {!isMobilePreview && (
            <div className="hidden sm:flex items-center gap-6">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`transition hover:opacity-100 opacity-75`}
                >
                  {item.label}
                </a>
              ))}
            </div>
          )}
        </nav>

        {orderedSections.map((sec) => renderSection(sec))}

        {(customization.custom_sections || []).map((customSec) => (
          <section key={customSec.id} className="py-8">
            <div className={`rounded-2xl p-6 ${cardClass}`}>
              <h2 className="text-xl font-bold mb-3">{customSec.title}</h2>
              <p className={`text-sm leading-relaxed whitespace-pre-line ${mutedText}`}>
                {customSec.body}
              </p>
            </div>
          </section>
        ))}

        <footer className={`border-t ${subtleBorder} py-8 text-center text-xs ${mutedText}`}>
          Built with Portfolio AI 3D
        </footer>
      </div>
    </div>
  );
};
