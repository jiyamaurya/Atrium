'use client';

import React, { useState } from 'react';
import { Bell, Shield, Palette, Check, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { THEMES, useTheme, Theme } from '@/components/ThemeProvider';
import { cn } from '@/lib/utils';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/Toast';
import { api, getErrorMessage } from '@/lib/api';

const PREF_KEY = 'smart-campus-prefs';

function getPrefs() {
  if (typeof window === 'undefined') return { notify: true, weekly: true, mentions: false };
  try {
    return JSON.parse(localStorage.getItem(PREF_KEY) || '{}') as { notify?: boolean; weekly?: boolean; mentions?: boolean };
  } catch {
    return { notify: true, weekly: true, mentions: false };
  }
}

export default function SettingsPage() {
  const { theme, setTheme, isDark } = useTheme();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [prefs, setPrefs] = useState(getPrefs());

  function savePref(key: 'notify' | 'weekly' | 'mentions', val: boolean) {
    const next = { ...prefs, [key]: val };
    setPrefs(next);
    localStorage.setItem(PREF_KEY, JSON.stringify(next));
    toast('Preference saved', 'success');
  }

  async function deleteAccount() {
    if (!confirm('This is permanent. Delete your account?')) return;
    try {
      await api.delete('/profile');
      toast('Account deleted', 'success');
      logout();
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      <PageHeader title="Settings" description="Tweak appearance, notifications and account preferences." />

      {/* Appearance */}
      <section className="card p-6 mb-5">
        <div className="flex items-center gap-2 mb-5">
          <Palette size={20} style={{ color: 'var(--accent)' }} />
          <h2 className="font-display font-bold text-xl" style={{ color: 'var(--text-primary)' }}>
            Appearance
          </h2>
        </div>
        <p className="text-sm mb-5" style={{ color: 'var(--text-muted)' }}>
          Pick a theme. Changes apply instantly across the whole app.
        </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {THEMES.map((t) => {
            const active = theme === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTheme(t.id as Theme)}
                className={cn(
                  'group rounded-2xl overflow-hidden text-left transition-all duration-300 relative',
                  active && 'ring-2 ring-offset-2',
                )}
                style={{
                  border: '1px solid var(--bg-border)',
                  // @ts-expect-error css var
                  '--tw-ring-color': t.accent,
                  ringColor: active ? t.accent : 'transparent',
                  background: 'var(--bg-surface)',
                }}
              >
                {/* Mini mockup */}
                <div className="p-3" style={{ background: t.bg }}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-5 h-5 rounded-md" style={{ background: t.accent }} />
                    <span className="text-xs font-bold" style={{ color: t.mode === 'dark' ? '#fff' : '#000', opacity: 0.9 }}>
                      {t.name}
                    </span>
                  </div>
                  <div className="flex gap-1.5">
                    <div
                      className="w-10 rounded-md"
                      style={{ background: t.surface, height: 50, border: '1px solid rgba(255,255,255,0.08)' }}
                    />
                    <div className="flex-1 space-y-1">
                      <div
                        className="h-2 rounded"
                        style={{ background: t.surface, width: '70%', opacity: 0.9 }}
                      />
                      <div
                        className="h-2 rounded"
                        style={{ background: t.accent, width: '40%' }}
                      />
                      <div
                        className="h-2 rounded"
                        style={{ background: t.surface, width: '90%', opacity: 0.5 }}
                      />
                    </div>
                  </div>
                </div>
                {/* Footer */}
                <div
                  className="flex items-center justify-between px-3 py-2.5"
                  style={{ background: t.surface, color: t.mode === 'dark' ? '#fff' : '#000' }}
                >
                  <div>
                    <div className="font-bold text-sm">{t.name}</div>
                    <div className="flex gap-1 mt-1">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ background: t.bg, border: '1px solid rgba(255,255,255,0.1)' }}
                      />
                      <span className="w-3 h-3 rounded-full" style={{ background: t.surface, border: '1px solid rgba(255,255,255,0.1)' }} />
                      <span className="w-3 h-3 rounded-full" style={{ background: t.accent }} />
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span
                      className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full"
                      style={{
                        background: t.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
                      }}
                    >
                      {t.mode}
                    </span>
                    {active && (
                      <span
                        className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full flex items-center gap-1"
                        style={{ background: t.accent, color: t.mode === 'dark' ? '#000' : '#fff' }}
                      >
                        <Check size={9} /> Active
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Notifications */}
      <section className="card p-6 mb-5">
        <div className="flex items-center gap-2 mb-5">
          <Bell size={20} style={{ color: 'var(--accent)' }} />
          <h2 className="font-display font-bold text-xl" style={{ color: 'var(--text-primary)' }}>
            Notifications
          </h2>
        </div>

        <div className="space-y-1">
          {[
            { key: 'notify' as const, title: 'Push notifications', desc: 'Get notified about new tasks, notices and reminders.' },
            { key: 'weekly' as const, title: 'Weekly summary', desc: 'Receive a recap of your progress every Sunday.' },
            { key: 'mentions' as const, title: 'Mentions only', desc: 'Only notify me when someone mentions or assigns me.' },
          ].map((row) => (
            <div
              key={row.key}
              className="flex items-center justify-between p-4 rounded-xl"
              style={{ background: 'var(--bg-primary)' }}
            >
              <div>
                <div className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                  {row.title}
                </div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {row.desc}
                </div>
              </div>
              <button
                onClick={() => savePref(row.key, !prefs[row.key])}
                className={cn(
                  'relative w-11 h-6 rounded-full transition-colors',
                )}
                style={{ background: prefs[row.key] ? 'var(--accent)' : 'var(--bg-border)' }}
              >
                <span
                  className={cn(
                    'absolute top-0.5 w-5 h-5 rounded-full transition-all',
                  )}
                  style={{
                    background: '#fff',
                    left: prefs[row.key] ? '22px' : '2px',
                  }}
                />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Danger zone */}
      <section className="card p-6" style={{ borderColor: 'var(--danger)' }}>
        <div className="flex items-center gap-2 mb-3">
          <Shield size={20} style={{ color: 'var(--danger)' }} />
          <h2 className="font-display font-bold text-xl" style={{ color: 'var(--danger)' }}>
            Account danger zone
          </h2>
        </div>
        <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
          You're signed in as <strong>{user?.email}</strong>. Deleting your account is permanent — tasks, attendance, notes and notices will be removed.
        </p>
        <button onClick={deleteAccount} className="btn btn-danger">
          <Trash2 size={14} /> Delete my account
        </button>
      </section>
    </div>
  );
}