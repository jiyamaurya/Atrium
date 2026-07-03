'use client';

import React, { useRef, useEffect } from 'react';
import { Bold, Italic, Underline, List, ListOrdered, Quote, Code, Heading1, Heading2 } from 'lucide-react';

interface Props {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}

export function RichTextEditor({ value, onChange, placeholder }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) {
      ref.current.innerHTML = value || '';
    }
  }, [value]);

  function exec(cmd: string, arg?: string) {
    document.execCommand(cmd, false, arg);
    if (ref.current) onChange(ref.current.innerHTML);
  }

  const tools = [
    { icon: Heading1, cmd: 'formatBlock', arg: 'h2', title: 'Heading 1' },
    { icon: Heading2, cmd: 'formatBlock', arg: 'h3', title: 'Heading 2' },
    { icon: Bold, cmd: 'bold', title: 'Bold' },
    { icon: Italic, cmd: 'italic', title: 'Italic' },
    { icon: Underline, cmd: 'underline', title: 'Underline' },
    { icon: List, cmd: 'insertUnorderedList', title: 'Bulleted list' },
    { icon: ListOrdered, cmd: 'insertOrderedList', title: 'Numbered list' },
    { icon: Quote, cmd: 'formatBlock', arg: 'blockquote', title: 'Quote' },
    { icon: Code, cmd: 'formatBlock', arg: 'pre', title: 'Code' },
  ];

  return (
    <div className="rounded-xl overflow-hidden" style={{ background: 'var(--bg-surface)', border: '1px solid var(--bg-border)' }}>
      <div
        className="flex flex-wrap items-center gap-1 px-2 py-1.5"
        style={{ borderBottom: '1px solid var(--bg-border)', background: 'var(--bg-primary)' }}
      >
        {tools.map((t, i) => {
          const Icon = t.icon;
          return (
            <button
              key={i}
              type="button"
              onClick={() => exec(t.cmd, t.arg)}
              title={t.title}
              className="p-1.5 rounded-md hover:bg-[var(--bg-surface)]"
              style={{ color: 'var(--text-muted)' }}
            >
              <Icon size={14} />
            </button>
          );
        })}
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        className="ProseMirror"
        data-placeholder={placeholder}
        onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)}
        style={{ minHeight: 240 }}
      />
    </div>
  );
}