import React from 'react';
import { LessonDefinition } from '../types';
import { CodeTokenList } from './LinkedText';

interface CodeBreakdownViewProps {
  lesson: LessonDefinition;
  activeLineNum?: number;
  onOpenGlossary: (id: string) => void;
}

export const CodeBreakdownView: React.FC<CodeBreakdownViewProps> = ({
  lesson,
  activeLineNum,
  onOpenGlossary,
}) => {
  const activeLine = lesson.codeLines.find((l) => l.num === activeLineNum) || lesson.codeLines[0];

  return (
    <div className="space-y-4">
      <div className="text-xs text-slate-300 leading-relaxed">
        Click <strong className="text-amber-300">any word, operator, quote, bracket, or colon</strong> inside the code below for a plain-English popup explanation.
      </div>

      <div className="rounded-xl border border-slate-700 bg-slate-950 overflow-hidden">
        <div className="px-3 py-2 border-b border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span className="font-mono">lesson_{lesson.num}.py</span>
          <span>Click any token to inspect</span>
        </div>
        <div className="p-3 space-y-1 overflow-x-auto scroll-dark">
          {lesson.codeLines.map((line) => {
            const isActive = line.num === activeLineNum;
            const indentDots = line.indent ? '····'.repeat(line.indent) : '';
            return (
              <div
                key={line.num}
                className={`flex items-start gap-3 px-2 py-1 rounded-md text-xs sm:text-[13px] leading-6 font-mono transition-colors ${
                  isActive ? 'bg-amber-500/15 ring-1 ring-amber-400/40' : 'hover:bg-slate-800/70'
                }`}
              >
                <span className="w-5 text-right text-slate-500 select-none shrink-0 tabular-nums">
                  {line.num}
                </span>
                <div className="whitespace-pre">
                  {indentDots && (
                    <button
                      type="button"
                      onClick={() => onOpenGlossary('indentation')}
                      className="text-slate-600 hover:text-amber-300 bg-transparent border-0 p-0 cursor-pointer font-mono"
                      title="4-space indentation"
                    >
                      {indentDots}
                    </button>
                  )}
                  <CodeTokenList tokens={line.tokens} onOpenGlossary={onOpenGlossary} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {activeLine && (
        <div className="rounded-lg border border-slate-700 bg-slate-800/70 p-3.5 text-xs">
          <div className="text-[11px] font-semibold text-amber-300">
            Line {activeLine.num} Note
          </div>
          <p className="text-slate-200 mt-1 leading-relaxed">{activeLine.note}</p>
        </div>
      )}
    </div>
  );
};
