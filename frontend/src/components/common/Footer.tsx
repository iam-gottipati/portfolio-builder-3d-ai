import React from 'react';
import { Link } from 'react-router-dom';
import { Box } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-white/10 bg-[#030510] py-14 text-slate-400">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400">
              <Box className="h-4 w-4 text-white" />
            </div>
            <span className="font-display text-base font-bold text-white">PORTFOLIO AI 3D</span>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
            Transform static PDF and DOCX resumes into interactive, GPU-accelerated 3D personal
            websites without inventing a single fact. Built for developers, designers, and ambitious creators.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">Platform</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/examples" className="hover:text-white">3D Templates</Link></li>
            <li><Link to="/create" className="hover:text-white">Resume Analyzer</Link></li>
            <li><a href="/#features" className="hover:text-white">Studio Editor</a></li>
            <li><a href="/#pricing" className="hover:text-white">Pricing</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">Account</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/login" className="hover:text-white">Sign In</Link></li>
            <li><Link to="/register" className="hover:text-white">Create Account</Link></li>
            <li><Link to="/dashboard" className="hover:text-white">Dashboard</Link></li>
            <li><a href="/#faq" className="hover:text-white">FAQ</a></li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-12 flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-white/10 px-4 pt-6 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} Portfolio AI 3D. All rights reserved.</p>
        <p>Powered by FastAPI, React Three Fiber & Grounded AI</p>
      </div>
    </footer>
  );
};
