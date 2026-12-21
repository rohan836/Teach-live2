import React, { useEffect, useRef } from 'react';
import { Play, RotateCcw, Footprints, AlertTriangle, ChevronLeft, ChevronRight, Terminal } from 'lucide-react';
import { FriendlyError, TraceStep } from '../types';
import { PyodideStatus } from '../utils/pyodideEngine';

interface LivePythonLabProps {
  code: string;
  onCodeChange: (val: string) => void;
  onResetCode: () => void;
  onRun: (trace: boolean) => void;
  isRunning: boolean;
  stdout: string;
  error: FriendlyError | null;
  pendingPrompt: string | null;
  onSubmitInput: (val: string) => void;
  traceSteps: TraceStep[];
  traceIndex: number;
  onTraceIndexChange: (idx: number) => void;
  pyStatus: PyodideStatus;
  onOpenGlossary: (id: string) => void;
}

export const LivePythonLab: React.FC<LivePythonLabProps> = ({
  code,
  onCodeChange,
  onResetCode,
  onRun,
  isRunning,
  stdout,
  error,
  pendingPrompt,
  onSubmitInput,
  traceSteps,
  traceIndex,
  onTraceIndexChange,
  pyStatus,
  onOpenGlossary,
}) => {
  const [inputVal, setInputVal] = React.useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (pendingPrompt !== null) {
      setInputVal('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [pendingPrompt]);

  const currentStep = traceSteps.length > 0 ? traceSteps[traceIndex] : null;
  const codeLines = code.split('\n');

  const submitPrompt = () => {
    onSubmitInput(inputVal);
    setInputVal('');
  };

  return (
    <div className="space-y-3 text-slate-200">
      {/* Honesty badge & toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-[11px] font-medium text-emerald-300 flex items-center gap-1.5">
          <Terminal className="w-3.5 h-3.5" />
          <span>Real Python Engine · CPython 3.12</span>
        </div>
        <div className="text-[11px] text-slate-400">
          {pyStatus === 'ready'
            ? 'Ready'
            : pyStatus === 'loading'
              ? 'Loading engine...'
              : pyStatus === 'offline'
                ? 'Offline mode'
                : 'Loads on Run'}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onRun(false)}
          disabled={isRunning}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-xs font-semibold text-white cursor-pointer"
          title="Shortcut: Ctrl+Enter / Cmd+Enter"
        >
          <Play className="w-3.5 h-3.5" />
          {isRunning ? 'Running...' : 'Run Python'}
        </button>
        <button
          type="button"
          onClick={() => onRun(true)}
          disabled={isRunning}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-amber-400/50 bg-amber-950/50 hover:bg-amber-900/50 disabled:opacity-50 text-xs font-semibold text-amber-200 cursor-pointer"
        >
          <Footprints className="w-3.5 h-3.5" />
          Trace Steps
        </button>
        <button
          type="button"
          onClick={onResetCode}
          disabled={isRunning}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-600 text-xs text-slate-300 hover:bg-slate-800 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      {/* Code editor */}
      <div className="rounded-lg border border-slate-700 bg-slate-950 overflow-hidden">
        <textarea
          value={code}
          onChange={(e) => onCodeChange(e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
              e.preventDefault();
              onRun(false);
            }
          }}
          rows={9}
          spellCheck={false}
          aria-label="Live Python code editor"
          className="code-editor w-full p-3 bg-slate-950 text-slate-100 text-xs sm:text-[13px] leading-6 resize-y focus:outline-none focus:ring-1 focus:ring-emerald-500/60"
        />
      </div>

      {/* Terminal Output */}
      <div className="rounded-lg border border-slate-700 bg-[#070B14] overflow-hidden">
        <div className="px-3 py-1.5 border-b border-slate-800 text-[11px] font-mono text-slate-400 flex items-center justify-between">
          <span>Output Console</span>
          <span className="text-[10px]">Ctrl+Enter to run</span>
        </div>
        <div className="p-3 font-mono text-xs min-h-[76px] max-h-[190px] overflow-y-auto scroll-dark whitespace-pre-wrap text-emerald-200">
          {stdout || (pendingPrompt === null && !error ? <span className="text-slate-500">Click "Run Python" or "Trace Steps" to execute.</span> : null)}
        </div>
        {pendingPrompt !== null && (
          <div className="px-3 py-2 border-t border-slate-800 bg-slate-900 flex items-center gap-2">
            <span className="text-xs font-mono text-amber-300 shrink-0">&gt;</span>
            <input
              ref={inputRef}
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submitPrompt()}
              placeholder="Type your input & press Enter..."
              className="flex-1 px-2.5 py-1.5 rounded bg-slate-950 border border-amber-400/60 text-white text-xs font-mono focus:outline-none"
            />
            <button
              type="button"
              onClick={submitPrompt}
              className="px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-xs font-semibold text-white cursor-pointer"
            >
              Send
            </button>
          </div>
        )}
      </div>

      {/* Friendly Error Translator */}
      {error && (
        <div className="rounded-lg border border-rose-500/50 bg-rose-950/50 p-3.5 space-y-1.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-semibold text-rose-200">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error.type}</span>
            </div>
            {error.glossaryId && (
              <button
                type="button"
                onClick={() => onOpenGlossary(error.glossaryId!)}
                className="text-[11px] text-amber-300 underline cursor-pointer"
              >
                Explain error
              </button>
            )}
          </div>
          <div className="font-mono text-[11px] text-rose-300 bg-slate-950/70 rounded px-2 py-1 break-all">
            {error.rawLine}
          </div>
          <p className="text-slate-100 leading-relaxed">
            <strong>What happened:</strong> {error.whatHappened}
          </p>
          <p className="text-amber-200 leading-relaxed">
            <strong>How to fix it:</strong> {error.howToFix}
          </p>
        </div>
      )}

      {/* sys.settrace Real-Time Step Visualizer */}
      {currentStep && (
        <div className="rounded-lg border border-amber-500/40 bg-slate-900 overflow-hidden">
          <div className="px-3 py-2 border-b border-slate-700 flex flex-wrap items-center justify-between gap-2 bg-slate-800/80">
            <div className="text-[11px] font-semibold text-amber-300">
              Real sys.settrace Stepper · Step {traceIndex + 1} / {traceSteps.length}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={traceIndex <= 0}
                onClick={() => onTraceIndexChange(traceIndex - 1)}
                className="p-1 rounded border border-slate-600 text-slate-200 hover:bg-slate-700 disabled:opacity-30 cursor-pointer"
                title="Previous step"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={traceIndex >= traceSteps.length - 1}
                onClick={() => onTraceIndexChange(traceIndex + 1)}
                className="p-1 rounded border border-slate-600 text-slate-200 hover:bg-slate-700 disabled:opacity-30 cursor-pointer"
                title="Next step"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="p-3 space-y-2.5">
            <input
              type="range"
              min={0}
              max={traceSteps.length - 1}
              value={traceIndex}
              onChange={(e) => onTraceIndexChange(Number(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="rounded bg-slate-950 border border-slate-800 p-2 font-mono text-[11.5px] max-h-36 overflow-y-auto scroll-dark">
              {codeLines.map((ln, idx) => {
                const isNow = idx + 1 === currentStep.line;
                return (
                  <div
                    key={idx}
                    className={`flex gap-2 px-1.5 py-0.5 rounded ${isNow ? 'bg-amber-500/20 text-amber-100' : 'text-slate-400'}`}
                  >
                    <span className="w-5 text-right text-slate-600 select-none tabular-nums">{idx + 1}</span>
                    <span className="whitespace-pre">{ln || ' '}</span>
                  </div>
                );
              })}
            </div>
            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-slate-300">Live Variables (Line {currentStep.line})</div>
              {Object.keys(currentStep.locals).length === 0 ? (
                <div className="text-[11px] text-slate-500 font-mono">(no local variables yet)</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {Object.entries(currentStep.locals).map(([k, info]) => (
                    <div key={k} className="px-2 py-1.5 rounded bg-slate-950 border border-slate-800 flex items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="text-sky-300 truncate">{k}</span>
                      <span className="text-emerald-200 truncate">{info.value} <span className="text-slate-500">({info.type})</span></span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
