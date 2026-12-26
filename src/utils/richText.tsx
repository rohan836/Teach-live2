import React from 'react';

const INLINE_TOKEN_RE = /(`[^`]+`|\*\*(?=[A-Za-z0-9+−-])[^*]+?(?<=[A-Za-z0-9!?.)])\*\*|(?<![A-Za-z0-9*])\*(?=[A-Za-z])[A-Za-z ]+?(?<=[A-Za-z])\*(?![A-Za-z0-9*]))/g;

/**
 * Safely renders inline `code`, **bold**, and *italic* spans as React elements
 * without raw HTML injection and without breaking Python exponents like 2**3**2.
 */
export function renderRichInline(text: string, dark = false): React.ReactNode {
  if (!text.includes('`') && !text.includes('*')) return text;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;
  INLINE_TOKEN_RE.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = INLINE_TOKEN_RE.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={`c-${key++}`}
          className={
            dark
              ? 'font-mono text-[0.92em] px-1 py-0.5 rounded bg-slate-800 text-amber-200 border border-slate-700 whitespace-nowrap'
              : 'font-mono text-[0.92em] px-1 py-0.5 rounded bg-[#F3EEE6] text-[#9A3412] border border-[#E7E2D9] whitespace-nowrap'
          }
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={`b-${key++}`} className="font-semibold">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={`i-${key++}`} className="italic pr-0.5">
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes.length > 0 ? nodes : text;
}
