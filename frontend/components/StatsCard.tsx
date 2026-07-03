'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  trend?: { value: string; up: boolean };
  accent?: string;
  className?: string;
  children?: React.ReactNode;
}

export function StatsCard({ icon, label, value, trend, accent = 'var(--accent)', className, children }: StatsCardProps) {
  return (
    <div className={cn('card card-hover p-5', className)}>
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center"
          style={{
            background: `color-mix(in srgb, ${accent} 14%, transparent)`,
            color: accent,
          }}
        >
          {icon}
        </div>
        {trend && (
          <span
            className="text-xs font-semibold px-2 py-1 rounded-full"
            style={{
              background: trend.up ? 'color-mix(in srgb, var(--success) 18%, transparent)' : 'color-mix(in srgb, var(--danger) 18%, transparent)',
              color: trend.up ? 'var(--success)' : 'var(--danger)',
            }}
          >
            {trend.up ? '↑' : '↓'} {trend.value}
          </span>
        )}
      </div>
      <div className="text-3xl font-display font-extrabold" style={{ color: 'var(--text-primary)' }}>
        {value}
      </div>
      <div className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
        {label}
      </div>
      {children}
    </div>
  );
}