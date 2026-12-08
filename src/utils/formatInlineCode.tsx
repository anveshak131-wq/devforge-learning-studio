import React from 'react';

/**
 * Renders inline markdown backtick snippets (`code`) cleanly as styled code pills
 * without leaking literal backticks in exam prompts and multiple-choice options.
 */
export function renderFormattedText(text: string): React.ReactNode {
  if (!text || !text.includes('`')) return text;

  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      const inner = part.slice(1, -1);
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded-md bg-slate-800/95 border border-slate-700/80 text-indigo-300 font-mono text-[0.88em] font-medium"
        >
          {inner}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}
