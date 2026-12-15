import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Box, LayoutDashboard, LogOut, Menu, Shield, Sparkles, X } from 'lucide-react';
import { useAuth } from '../../lib/auth-context';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#050816]/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 shadow-lg shadow-indigo-500/30 transition-transform group-hover:scale-105">
            <Box className="h-5 w-5 text-white" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-white">
            PORTFOLIO <span className="gradient-text">AI 3D</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-300 md:flex">
          <a href="/#how-it-works" className="transition hover:text-white">How It Works</a>
          <a href="/#features" className="transition hover:text-white">Features</a>
          <Link to="/examples" className="transition hover:text-white">Examples</Link>
          <a href="/#pricing" className="transition hover:text-white">Pricing</a>
          <a href="/#faq" className="transition hover:text-white">FAQ</a>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/20"
                >
                  <Shield className="h-3.5 w-3.5" />
                  Admin
                </Link>
              )}
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
              >
                <LayoutDashboard className="h-4 w-4 text-cyan-300" />
                Dashboard
              </Link>
              <Link
                to="/create"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-95"
              >
                <Sparkles className="h-4 w-4" />
                New Portfolio
              </Link>
              <button
                onClick={handleLogout}
                title="Sign out"
                className="rounded-xl border border-white/10 p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-medium text-slate-300 transition hover:text-white"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-95"
              >
                <Sparkles className="h-4 w-4" />
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="rounded-lg border border-white/10 p-2 text-slate-300 md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/10 bg-[#050816]/95 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm text-slate-300">
            <a href="/#how-it-works" onClick={() => setOpen(false)}>How It Works</a>
            <a href="/#features" onClick={() => setOpen(false)}>Features</a>
            <Link to="/examples" onClick={() => setOpen(false)}>Examples</Link>
            <a href="/#pricing" onClick={() => setOpen(false)}>Pricing</a>
            <a href="/#faq" onClick={() => setOpen(false)}>FAQ</a>
            <div className="mt-2 flex flex-col gap-2 border-t border-white/10 pt-3">
              {user ? (
                <>
                  <Link to="/dashboard" onClick={() => setOpen(false)} className="rounded-xl bg-white/10 px-4 py-2 text-center text-white">
                    Dashboard
                  </Link>
                  <Link to="/create" onClick={() => setOpen(false)} className="rounded-xl bg-indigo-500 px-4 py-2 text-center font-semibold text-white">
                    New Portfolio
                  </Link>
                  <button onClick={handleLogout} className="rounded-xl border border-white/10 px-4 py-2 text-slate-300">
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setOpen(false)} className="rounded-xl border border-white/15 px-4 py-2 text-center text-white">
                    Sign In
                  </Link>
                  <Link to="/register" onClick={() => setOpen(false)} className="rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-4 py-2 text-center font-semibold text-white">
                    Generate My Portfolio
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
