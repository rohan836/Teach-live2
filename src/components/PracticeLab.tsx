import React, { useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, CheckCircle2, Eye, Lightbulb, RotateCcw } from 'lucide-react';
import { LessonDefinition } from '../types';
import { renderRichInline } from '../utils/richText';

interface PracticeLabProps {
  lesson: LessonDefinition;
  isCompleted: boolean;
  onMarkComplete: (lessonId: string) => void;
  soundSuccess: () => void;
  soundWarn: () => void;
  soundClick: () => void;
}

export const PracticeLab: React.FC<PracticeLabProps> = ({
  lesson,
  isCompleted,
  onMarkComplete,
  soundSuccess,
  soundWarn,
  soundClick,
}) => {
  const { predict, fillBlank, parsons, quickVote, hints, solution } = lesson.practice;
  const [predictChoice, setPredictChoice] = useState<number | null>(null);
  const [blankVal, setBlankVal] = useState('');
  const [blankChecked, setBlankChecked] = useState<null | boolean>(null);
  const [voteChoice, setVoteChoice] = useState<number | null>(null);
  const [hintLevel, setHintLevel] = useState(0); // 0=none, 1=hint1, 2=hint2, 3=parsons, 4=solution
  const [order, setOrder] = useState<number[]>(() => parsons.lines.map((_, i) => i));
  const [parsonsChecked, setParsonsChecked] = useState<null | boolean>(null);

  useEffect(() => {
    setPredictChoice(null);
    setBlankVal('');
    setBlankChecked(null);
    setVoteChoice(null);
    setHintLevel(0);
    setOrder(parsons.lines.map((_, i) => i));
    setParsonsChecked(null);
  }, [lesson.id, parsons.lines]);

  const checkBlank = () => {
    const clean = blankVal.trim().toLowerCase();
    const ok = fillBlank.answers.some((a) => a.toLowerCase() === clean);
    setBlankChecked(ok);
    if (ok) {
      soundSuccess();
      onMarkComplete(lesson.id);
    } else {
      soundWarn();
    }
  };

  const moveLine = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= order.length) return;
    soundClick();
    const copy = [...order];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    setOrder(copy);
    setParsonsChecked(null);
  };

  const checkParsons = () => {
    const ok = order.every((v, i) => v === parsons.correctOrder[i]);
    setParsonsChecked(ok);
    if (ok) {
      soundSuccess();
      onMarkComplete(lesson.id);
    } else {
      soundWarn();
    }
  };

  return (
    <div className="space-y-4 text-slate-200">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-amber-300">Practice & Checks</span>
        <button
          type="button"
          onClick={() => { soundSuccess(); onMarkComplete(lesson.id); }}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer border transition-colors ${
            isCompleted
              ? 'bg-emerald-950 border-emerald-500/50 text-emerald-300'
              : 'bg-slate-800 border-slate-600 text-slate-300 hover:border-emerald-400'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          {isCompleted ? 'Lesson Completed' : 'Mark Complete'}
        </button>
      </div>

      {/* 1. Predict the Output */}
      <div className="rounded-lg border border-slate-700 bg-slate-800/70 p-3.5 space-y-2.5">
        <div className="text-[11px] font-semibold text-sky-300">1. Predict</div>
        <p className="text-xs text-slate-200 leading-relaxed">{renderRichInline(predict.prompt, true)}</p>
        {predict.code && (
          <pre className="rounded bg-slate-950 border border-slate-700 p-2.5 text-[11.5px] font-mono text-slate-100 overflow-x-auto">
            {predict.code}
          </pre>
        )}
        <div className="grid grid-cols-1 gap-1.5">
          {predict.options.map((opt, i) => {
            const chosen = predictChoice === i;
            const correct = i === predict.correctIdx;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setPredictChoice(i);
                  if (correct) soundSuccess();
                  else soundWarn();
                }}
                className={`px-3 py-2 rounded-md border text-left text-xs transition-colors cursor-pointer ${
                  predictChoice === null
                    ? 'bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400'
                    : chosen
                      ? correct
                        ? 'bg-emerald-900/70 border-emerald-400 text-emerald-100'
                        : 'bg-rose-900/70 border-rose-400 text-rose-100'
                      : correct
                        ? 'bg-emerald-950/60 border-emerald-600/60 text-emerald-200'
                        : 'bg-slate-900/50 border-slate-800 text-slate-400'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
        {predictChoice !== null && (
          <p className="text-xs text-slate-300 leading-relaxed pt-1">{renderRichInline(predict.explanation, true)}</p>
        )}
      </div>

      {/* 2. Fill in the Blank */}
      <div className="rounded-lg border border-slate-700 bg-slate-800/70 p-3.5 space-y-2.5">
        <div className="text-[11px] font-semibold text-amber-300">2. Fill in the Blank</div>
        <p className="text-xs text-slate-200">{fillBlank.prompt}</p>
        <div className="rounded bg-slate-950 border border-slate-700 p-2.5 font-mono text-xs text-slate-100 flex flex-wrap items-center gap-1.5">
          <span className="whitespace-pre">{fillBlank.before}</span>
          <input
            type="text"
            value={blankVal}
            onChange={(e) => { setBlankVal(e.target.value); setBlankChecked(null); }}
            onKeyDown={(e) => e.key === 'Enter' && checkBlank()}
            placeholder={fillBlank.placeholder}
            className="w-28 px-2 py-1 rounded bg-slate-800 border border-amber-400/60 text-amber-200 text-xs focus:outline-none"
          />
          <span className="whitespace-pre">{fillBlank.after}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={checkBlank}
            className="px-3 py-1.5 rounded-md bg-amber-600 hover:bg-amber-500 text-xs font-semibold text-white cursor-pointer"
          >
            Check Answer
          </button>
          {blankChecked === true && (
            <span className="text-xs text-emerald-300">{renderRichInline(fillBlank.successNote, true)}</span>
          )}
          {blankChecked === false && (
            <span className="text-xs text-rose-300">Hint: {renderRichInline(fillBlank.hint, true)}</span>
          )}
        </div>
      </div>

      {/* 3. Progressive Hints + Parsons Rescue */}
      <div className="rounded-lg border border-slate-700 bg-slate-800/70 p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[11px] font-semibold text-emerald-300">3. Stuck? Progressive Hints & Reorder Rescue</div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => setHintLevel(1)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-600 bg-slate-900 hover:border-amber-400 text-[11px] text-slate-200 cursor-pointer">
            <Lightbulb className="w-3 h-3 text-amber-300" /> Hint 1
          </button>
          <button type="button" onClick={() => setHintLevel(2)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-600 bg-slate-900 hover:border-amber-400 text-[11px] text-slate-200 cursor-pointer">
            <Lightbulb className="w-3 h-3 text-amber-300" /> Hint 2
          </button>
          <button type="button" onClick={() => setHintLevel(3)} className="px-2.5 py-1 rounded border border-sky-500/50 bg-sky-950/60 hover:bg-sky-900/60 text-[11px] text-sky-200 cursor-pointer">
            Reorder Blocks
          </button>
          <button type="button" onClick={() => setHintLevel(4)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-600 bg-slate-900 hover:border-emerald-400 text-[11px] text-slate-200 cursor-pointer">
            <Eye className="w-3 h-3" /> Reveal Solution
          </button>
        </div>

        {hintLevel >= 1 && hintLevel < 3 && (
          <div className="space-y-1.5 text-xs text-amber-100 bg-amber-950/40 border border-amber-500/30 rounded-md p-2.5">
            {hints.slice(0, hintLevel).map((h, i) => (
              <div key={i}>• {h}</div>
            ))}
          </div>
        )}

        {hintLevel === 3 && (
          <div className="space-y-2">
            <p className="text-xs text-slate-300">{parsons.prompt}</p>
            <div className="space-y-1.5">
              {order.map((lineIdx, pos) => (
                <div key={lineIdx} className="flex items-center gap-2 rounded bg-slate-950 border border-slate-700 px-2.5 py-1.5">
                  <pre className="flex-1 text-xs font-mono text-slate-100 whitespace-pre overflow-x-auto">{parsons.lines[lineIdx]}</pre>
                  <button type="button" onClick={() => moveLine(pos, -1)} disabled={pos === 0} className="p-1 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer" title="Move up">
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => moveLine(pos, 1)} disabled={pos === order.length - 1} className="p-1 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer" title="Move down">
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={checkParsons} className="px-3 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-600 text-xs font-semibold text-white cursor-pointer">
                Verify Order
              </button>
              <button type="button" onClick={() => { setOrder(parsons.lines.map((_, i) => i)); setParsonsChecked(null); }} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-600 text-xs text-slate-300 cursor-pointer">
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
              {parsonsChecked === true && <span className="text-xs text-emerald-300">Exact order!</span>}
              {parsonsChecked === false && <span className="text-xs text-rose-300">Not quite—try swapping lines.</span>}
            </div>
          </div>
        )}

        {hintLevel === 4 && (
          <pre className="rounded bg-slate-950 border border-emerald-500/40 p-2.5 text-xs font-mono text-emerald-200 overflow-x-auto">
            {solution}
          </pre>
        )}
      </div>

      {/* 4. Quick Vote Quiz */}
      <div className="rounded-lg border border-slate-700 bg-slate-800/70 p-3.5 space-y-2.5">
        <div className="text-[11px] font-semibold text-violet-300">4. Quick Vote Quiz</div>
        <p className="text-xs text-slate-200 leading-relaxed">{renderRichInline(quickVote.prompt, true)}</p>
        <div className="grid grid-cols-1 gap-1.5">
          {quickVote.options.map((opt, i) => {
            const chosen = voteChoice === i;
            const correct = i === quickVote.correctIdx;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setVoteChoice(i);
                  if (correct) {
                    soundSuccess();
                    onMarkComplete(lesson.id);
                  } else soundWarn();
                }}
                className={`px-3 py-2 rounded-md border text-left text-xs transition-colors cursor-pointer ${
                  voteChoice === null
                    ? 'bg-slate-900 border-slate-700 text-slate-200 hover:border-violet-400'
                    : chosen
                      ? correct ? 'bg-emerald-900/70 border-emerald-400 text-emerald-100' : 'bg-rose-900/70 border-rose-400 text-rose-100'
                      : correct ? 'bg-emerald-950/60 border-emerald-600/60 text-emerald-200' : 'bg-slate-900/50 border-slate-800 text-slate-400'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
        {voteChoice !== null && (
          <p className="text-xs text-slate-300 leading-relaxed pt-1">{renderRichInline(quickVote.explanation, true)}</p>
        )}
      </div>
    </div>
  );
};
