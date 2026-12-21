import React, { useMemo } from 'react';
import { GLOSSARY } from '../data/glossary';
import { CodeToken } from '../types';

interface MatchRule {
  phrase: string;
  glossaryId: string;
  regex: RegExp;
}

const WORD_RULES: MatchRule[] = (() => {
  const raw: { phrase: string; glossaryId: string }[] = [];
  for (const entry of GLOSSARY) {
    const candidates = [entry.term, ...(entry.aliases || [])];
    for (const c of candidates) {
      // Skip tiny 1-2 char punctuation symbols in plain-prose linking so prose stays readable
      if (c.length < 3) continue;
      if (c === 'def' || c === 'not' || c === 'and' || c === 'for' || c === 'run') continue;
      raw.push({ phrase: c, glossaryId: entry.id });
    }
  }
  raw.sort((a, b) => b.phrase.length - a.phrase.length);
  return raw.map((item) => {
    const escaped = item.phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const isWordy = /^[a-zA-Z0-9_ ]+$/.test(item.phrase);
    const pattern = isWordy ? `\\b${escaped}\\b` : escaped;
    return { ...item, regex: new RegExp(pattern, 'gi') };
  });
})();

const MASTER_REGEX = new RegExp(
  WORD_RULES.map((r) => `(${r.regex.source})`).join('|'),
  'gi'
);

const LOOKUP_BY_LOWER = new Map<string, string>();
for (const r of WORD_RULES) {
  if (!LOOKUP_BY_LOWER.has(r.phrase.toLowerCase())) {
    LOOKUP_BY_LOWER.set(r.phrase.toLowerCase(), r.glossaryId);
  }
}

interface LinkedTextProps {
  text: string;
  enabled: boolean;
  onOpenGlossary: (id: string) => void;
  className?: string;
}

/**
 * Layer B — Plain-Text Concept Linker.
 * Safely tokenizes prose into React nodes (never raw HTML injection),
 * linking the first occurrence of each glossary concept in a passage.
 */
export const LinkedText: React.FC<LinkedTextProps> = ({
  text,
  enabled,
  onOpenGlossary,
  className,
}) => {
  const nodes = useMemo(() => {
    if (!enabled) return text;
    const parts: React.ReactNode[] = [];
    const seenIds = new Set<string>();
    let lastIndex = 0;
    MASTER_REGEX.lastIndex = 0;

    let match: RegExpExecArray | null;
    let keyIdx = 0;
    while ((match = MASTER_REGEX.exec(text)) !== null) {
      const matchedStr = match[0];
      const gid = LOOKUP_BY_LOWER.get(matchedStr.toLowerCase());
      if (!gid || seenIds.has(gid)) {
        continue;
      }
      if (match.index > lastIndex) {
        parts.push(text.slice(lastIndex, match.index));
      }
      seenIds.add(gid);
      parts.push(
        <button
          key={`g-${keyIdx++}`}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenGlossary(gid);
          }}
          className="concept-link inline font-inherit p-0 m-0 bg-transparent border-0 text-left align-baseline"
          title="Click to explain this word"
        >
          {matchedStr}
        </button>
      );
      lastIndex = match.index + matchedStr.length;
    }
    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex));
    }
    return parts.length ? parts : text;
  }, [text, enabled, onOpenGlossary]);

  return <span className={className}>{nodes}</span>;
};

const TOKEN_COLOR: Record<CodeToken['kind'], string> = {
  keyword: 'text-amber-300 font-medium',
  builtin: 'text-sky-300',
  var: 'text-slate-100',
  num: 'text-emerald-300',
  str: 'text-lime-200',
  op: 'text-rose-300 font-medium',
  punct: 'text-slate-300',
  comment: 'text-slate-400 italic',
  bool: 'text-violet-300 font-medium',
  none: 'text-violet-300 italic',
  indent: 'text-slate-600',
};

interface CodeTokenListProps {
  tokens: CodeToken[];
  onOpenGlossary: (id: string) => void;
}

/**
 * Layer A — Interactive Code Token Clicker.
 * Every keyword, operator, built-in, bracket, colon, comment, and variable is clickable.
 */
export const CodeTokenList: React.FC<CodeTokenListProps> = ({ tokens, onOpenGlossary }) => {
  return (
    <>
      {tokens.map((tok, i) => {
        const cls = TOKEN_COLOR[tok.kind];
        if (!tok.glossaryId) {
          return (
            <span key={i} className={cls}>
              {tok.text}
            </span>
          );
        }
        return (
          <button
            key={i}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenGlossary(tok.glossaryId!);
            }}
            className={`${cls} concept-link-dark inline bg-transparent border-0 p-0 font-mono text-left`}
            title="Click to inspect this token"
          >
            {tok.text}
          </button>
        );
      })}
    </>
  );
};
