export type ThemeId =
  | 'futuristic_developer'
  | 'creative_professional'
  | 'minimal_professional'
  | 'space_explorer';

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: 'user' | 'admin' | string;
  avatar_url?: string | null;
  is_active: boolean;
  created_at: string;
}

export interface ContactInfo {
  email: string;
  phone: string;
  location: string;
  website: string;
}

export interface SocialLinks {
  linkedin: string;
  github: string;
  twitter: string;
  dribbble: string;
  behance: string;
  other: string[];
}

export interface WorkExperienceItem {
  role: string;
  company: string;
  location: string;
  start_date: string;
  end_date: string;
  highlights: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  location: string;
  graduation_year: string;
  gpa: string;
  details: string;
}

export interface ProjectItem {
  name: string;
  description: string;
  technologies: string[];
  url: string;
  highlights: string[];
}

export interface CertificationItem {
  name: string;
  issuer: string;
  date: string;
  credential_url: string;
}

export interface ResumeData {
  full_name: string;
  professional_headline: string;
  profile_summary: string;
  contact: ContactInfo;
  skills: string[];
  technical_skills: string[];
  work_experience: WorkExperienceItem[];
  education: EducationItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  achievements: string[];
  social_links: SocialLinks;
}

export interface ResumeRecord {
  id: number;
  original_filename: string;
  file_type: string;
  file_size: number;
  raw_text: string;
  parsed_data: ResumeData | null;
  analysis_status: string;
  created_at: string;
  updated_at: string;
}

export interface CustomSection {
  id: string;
  title: string;
  body: string;
}

export interface PortfolioCustomization {
  primary_color: string;
  accent_color: string;
  background_color: string;
  text_color: string;
  font_family: string;
  background_style: 'nebula' | 'grid' | 'gradient' | 'minimal';
  animation_3d_enabled: boolean;
  animation_3d_style: 'orbital' | 'float' | 'pulse' | 'warp';
  animation_3d_speed: number;
  avatar_url: string;
  section_order: string[];
  hidden_sections: string[];
  custom_sections: CustomSection[];
}

export interface PortfolioContentData {
  hero: {
    eyebrow: string;
    full_name: string;
    headline: string;
    tagline: string;
    cta_primary: string;
    location: string;
  };
  about: {
    heading: string;
    bio: string;
    highlights: string[];
  };
  skills: {
    heading: string;
    technical_skills: string[];
    general_skills: string[];
  };
  experience: {
    heading: string;
    items: WorkExperienceItem[];
  };
  projects: {
    heading: string;
    items: ProjectItem[];
  };
  education: {
    heading: string;
    items: EducationItem[];
  };
  certifications: {
    heading: string;
    items: CertificationItem[];
  };
  achievements: {
    heading: string;
    items: string[];
  };
  contact: {
    heading: string;
    subheading: string;
    email: string;
    phone: string;
    location: string;
    website: string;
  };
  social_links: SocialLinks;
}

export interface PortfolioRecord {
  id: number;
  user_id: number;
  resume_id: number | null;
  title: string;
  slug: string;
  theme: ThemeId;
  content_data: PortfolioContentData;
  customization: PortfolioCustomization;
  is_published: boolean;
  custom_domain: string | null;
  views_count: number;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

export interface PublicPortfolio {
  slug: string;
  title: string;
  theme: ThemeId;
  content_data: PortfolioContentData;
  customization: PortfolioCustomization;
  views_count: number;
  seo_title: string | null;
  seo_description: string | null;
  published_at: string | null;
}

export interface AdminDashboardData {
  stats: {
    total_users: number;
    active_users: number;
    total_resumes: number;
    total_portfolios: number;
    published_portfolios: number;
    total_portfolio_views: number;
    total_ai_requests: number;
    total_ai_tokens: number;
  };
  users: Array<{
    id: number;
    email: string;
    full_name: string;
    role: string;
    is_active: boolean;
    resumes_count: number;
    portfolios_count: number;
    created_at: string;
  }>;
  recent_ai_logs: Array<{
    id: number;
    user_id: number | null;
    provider: string;
    model: string;
    operation: string;
    prompt_tokens: number;
    completion_tokens: number;
    latency_ms: number;
    status: string;
    created_at: string;
  }>;
}
