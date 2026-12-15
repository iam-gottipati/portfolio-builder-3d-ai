import React, { useEffect, useState } from 'react';
import { Activity, Cpu, FileText, Globe, Layers, Shield, Trash2, Users } from 'lucide-react';
import { Navbar } from '../components/common/Navbar';
import { apiRequest } from '../lib/api';
import type { AdminDashboardData } from '../types';

export const AdminDashboardPage: React.FC = () => {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [error, setError] = useState('');

  const load = () => {
    apiRequest<AdminDashboardData>('/api/admin/dashboard')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load admin metrics.'));
  };

  useEffect(() => {
    load();
  }, []);

  const toggleUserActive = async (userId: number, current: boolean) => {
    await apiRequest(`/api/admin/users/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify({ is_active: !current }),
    });
    load();
  };

  const toggleUserRole = async (userId: number, currentRole: string) => {
    await apiRequest(`/api/admin/users/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify({ role: currentRole === 'admin' ? 'user' : 'admin' }),
    });
    load();
  };

  const deleteUser = async (userId: number) => {
    if (!window.confirm('Delete this user and all their data?')) return;
    await apiRequest(`/api/admin/users/${userId}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="min-h-screen bg-[#050816] text-slate-100">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/30">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-white">Admin Control Center</h1>
            <p className="text-sm text-slate-400">
              Platform telemetry, user management, and AI API usage monitoring
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        {data && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Total Users', value: data.stats.total_users, icon: Users },
                { label: 'Uploaded Resumes', value: data.stats.total_resumes, icon: FileText },
                { label: 'Generated Portfolios', value: data.stats.total_portfolios, icon: Layers },
                { label: 'Published Sites', value: data.stats.published_portfolios, icon: Globe },
                { label: 'Portfolio Views', value: data.stats.total_portfolio_views, icon: Activity },
                { label: 'AI API Calls', value: data.stats.total_ai_requests, icon: Cpu },
                { label: 'AI Tokens Used', value: data.stats.total_ai_tokens, icon: Cpu },
                { label: 'Active Users', value: data.stats.active_users, icon: Users },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="glass-panel rounded-2xl p-5 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-slate-400">{stat.label}</p>
                      <p className="mt-1 font-display text-2xl font-bold text-white">{stat.value}</p>
                    </div>
                    <Icon className="h-5 w-5 text-cyan-300" />
                  </div>
                );
              })}
            </div>

            {/* User Management */}
            <div className="glass-panel rounded-2xl p-6 overflow-x-auto">
              <h2 className="text-lg font-bold text-white mb-4">User Management</h2>
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 text-slate-400 uppercase">
                  <tr>
                    <th className="py-3 pr-4">User</th>
                    <th className="py-3 pr-4">Role</th>
                    <th className="py-3 pr-4">Resumes</th>
                    <th className="py-3 pr-4">Portfolios</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-white">{u.full_name}</p>
                        <p className="text-slate-400">{u.email}</p>
                      </td>
                      <td className="py-3 pr-4">
                        <button
                          onClick={() => toggleUserRole(u.id, u.role)}
                          className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 capitalize hover:bg-white/10"
                        >
                          {u.role}
                        </button>
                      </td>
                      <td className="py-3 pr-4">{u.resumes_count}</td>
                      <td className="py-3 pr-4">{u.portfolios_count}</td>
                      <td className="py-3 pr-4">
                        <span
                          className={`rounded-full px-2 py-0.5 ${
                            u.is_active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {u.is_active ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="py-3 text-right space-x-2">
                        <button
                          onClick={() => toggleUserActive(u.id, u.is_active)}
                          className="rounded-lg border border-white/15 px-2.5 py-1 text-slate-200 hover:bg-white/10"
                        >
                          {u.is_active ? 'Suspend' : 'Activate'}
                        </button>
                        <button
                          onClick={() => deleteUser(u.id)}
                          className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* AI API Monitoring */}
            <div className="glass-panel rounded-2xl p-6 overflow-x-auto">
              <h2 className="text-lg font-bold text-white mb-4">Recent AI API Usage</h2>
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 text-slate-400 uppercase">
                  <tr>
                    <th className="py-3 pr-4">Operation</th>
                    <th className="py-3 pr-4">Provider / Model</th>
                    <th className="py-3 pr-4">Tokens (In / Out)</th>
                    <th className="py-3 pr-4">Latency</th>
                    <th className="py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.recent_ai_logs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-3 pr-4 font-medium text-white">{log.operation}</td>
                      <td className="py-3 pr-4 text-slate-300">
                        {log.provider} • {log.model}
                      </td>
                      <td className="py-3 pr-4 text-slate-300">
                        {log.prompt_tokens} / {log.completion_tokens}
                      </td>
                      <td className="py-3 pr-4 text-slate-300">{log.latency_ms} ms</td>
                      <td className="py-3">
                        <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-cyan-300">
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
