'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Palette, Check } from 'lucide-react';
import { useTheme, THEMES, Theme } from './ThemeProvider';
import { cn } from '@/lib/utils';

export function ThemeSwitcher({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'btn btn-ghost',
          compact ? 'p-2' : 'px-3 py-2',
        )}
        title="Switch theme"
        aria-label="Switch theme"
      >
        <Palette size={18} />
        {!compact && <span className="hidden md:inline text-sm">Theme</span>}
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-72 rounded-2xl shadow-2xl z-50 p-3 animate-fade-in glass-strong"
          style={{ background: 'var(--bg-surface)' }}
        >
          <div className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
            Choose theme
          </div>
          <div className="grid grid-cols-2 gap-2">
            {THEMES.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setTheme(t.id as Theme);
                  setOpen(false);
                }}
                className={cn(
                  'group flex flex-col items-start gap-2 p-3 rounded-xl border text-left transition-all duration-200',
                  theme === t.id ? 'ring-2' : 'hover:scale-[1.02]',
                )}
                style={{
                  borderColor: 'var(--bg-border)',
                  background: 'var(--bg-surface)',
                  // @ts-expect-error css var
                  '--tw-ring-color': 'var(--accent)',
                  ringColor: theme === t.id ? 'var(--accent)' : 'transparent',
                }}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                    {t.name}
                  </span>
                  {theme === t.id && <Check size={14} style={{ color: 'var(--accent)' }} />}
                </div>
                <div className="flex gap-1.5">
                  <span
                    className="w-5 h-5 rounded-full border"
                    style={{ background: t.bg, borderColor: 'var(--bg-border)' }}
                  />
                  <span
                    className="w-5 h-5 rounded-full border"
                    style={{ background: t.surface, borderColor: 'var(--bg-border)' }}
                  />
                  <span className="w-5 h-5 rounded-full" style={{ background: t.accent }} />
                </div>
                <span
                  className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full"
                  style={{
                    background: t.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                    color: 'var(--text-muted)',
                  }}
                >
                  {t.mode}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}