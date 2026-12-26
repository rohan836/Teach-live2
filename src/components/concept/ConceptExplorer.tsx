import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Terminal,
  X,
} from 'lucide-react';
import { GLOSSARY_MAP } from '../../data/glossary';
import { getConceptScene } from '../../data/conceptScenes';
import { renderRichInline } from '../../utils/richText';
import { SugarJarScene, SugarJarSnapshot } from './SugarJarScene';
import { FamilyScene, FamilySnapshot } from './FamilyScenes';

interface ConceptExplorerProps {
  glossaryId: string | null;
  history: string[];
  onBack: () => void;
  onClose: () => void;
  onOpenGlossary: (id: string) => void;
  onTryLive: (code: string) => void;
  onSound?: (kind: 'click' | 'success' | 'warn') => void;
}

const SPEEDS = [0.75, 1, 1.5] as const;

export const ConceptExplorer: React.FC<ConceptExplorerProps> = ({
  glossaryId,
  history,
  onBack,
  onClose,
  onOpenGlossary,
  onTryLive,
  onSound,
}) => {
  const entry = glossaryId ? GLOSSARY_MAP[glossaryId] : null;
  const spec = useMemo(() => (glossaryId ? getConceptScene(glossaryId) : null), [glossaryId]);

  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [readingView, setReadingView] = useState(false);
  const [expandedStage, setExpandedStage] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const [showCheckAnswer, setShowCheckAnswer] = useState(false);
  const [selectedTokenRole, setSelectedTokenRole] = useState<'name' | 'op' | 'value' | null>(null);
  const [openExploreIdx, setOpenExploreIdx] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Synchronized live state from active visual scene
  const [jarSnap, setJarSnap] = useState<SugarJarSnapshot | null>(null);
  const [familySnap, setFamilySnap] = useState<FamilySnapshot | null>(null);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  // Reset per-concept transient state when switching glossary entry
  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
    setReadingView(false);
    setExpandedStage(false);
    setShowCheckAnswer(false);
    setSelectedTokenRole(null);
    setOpenExploreIdx(null);
    setJarSnap(null);
    setFamilySnap(null);
  }, [glossaryId]);

  // Pause playback when document is hidden
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) setIsPlaying(false);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const totalSteps = spec?.steps.length ?? 0;

  // Autoplay steps at chosen playback speed
  useEffect(() => {
    if (!isPlaying || !spec || readingView) return;
    const ms = Math.round((reducedMotion ? 2200 : 3400) / speed);
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= totalSteps - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, ms);
    return () => window.clearInterval(timer);
  }, [isPlaying, spec, readingView, speed, totalSteps, reducedMotion]);

  // Isolated keyboard handler so popup keys never drive underlying lesson
  useEffect(() => {
    if (!entry || !spec) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
      if (typing) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (expandedStage) setExpandedStage(false);
        else onClose();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        setIsPlaying(false);
        setStepIdx((s) => Math.min(totalSteps - 1, s + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        setIsPlaying(false);
        setStepIdx((s) => Math.max(0, s - 1));
      } else if (e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        if (!readingView) {
          setIsPlaying((p) => !p);
        }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [entry, spec, expandedStage, onClose, totalSteps, readingView]);

  const handleJarSnapshot = useCallback((snap: SugarJarSnapshot) => {
    setJarSnap(snap);
  }, []);

  const handleFamilySnapshot = useCallback((snap: FamilySnapshot) => {
    setFamilySnap(snap);
  }, []);

  if (!entry || !spec) return null;

  const step = spec.steps[Math.min(stepIdx, spec.steps.length - 1)];
  const isSugarJar = spec.family === 'sugar_jar';
  const liveCode = isSugarJar
    ? (jarSnap?.code || step.code)
    : (familySnap?.code || step.code);
  const liveOutput = isSugarJar
    ? (jarSnap?.output || step.result || '')
    : (familySnap?.output || step.result || '');

  const runnableCode = liveCode.startsWith('#') && !liveCode.includes('print(')
    ? `${liveCode}\nprint(${isSugarJar ? (jarSnap?.cubeCount ?? 3) : '""'})`
    : liveCode;

  const handleRestart = () => {
    setIsPlaying(false);
    setStepIdx(0);
    setReplayNonce((n) => n + 1);
    onSound?.('click');
  };

  const handleReplay = () => {
    setReplayNonce((n) => n + 1);
    onSound?.('click');
  };

  const handleRunLive = () => {
    const codeToSend = isSugarJar
      ? (runnableCode.includes('sugar_cubes =')
          ? (runnableCode.includes('print(') ? runnableCode : `${runnableCode}\nprint(sugar_cubes)`)
          : `sugar_cubes = ${jarSnap?.cubeCount ?? 3}\nprint(sugar_cubes)`)
      : liveCode;
    onTryLive(codeToSend);
    onClose();
  };

  const checkCubeVal = jarSnap?.cubeCount ?? 3;
  const checkTokens = spec.check
    ? spec.check.tokens.map((tok) => {
        if (tok.role === 'value' && isSugarJar) {
          return {
            ...tok,
            text: String(checkCubeVal),
            feedback: `Yes! ${checkCubeVal} is the value currently associated with sugar_cubes.`,
          };
        }
        return tok;
      })
    : null;

  const activeTokenFeedback = checkTokens?.find((t) => t.role === selectedTokenRole);
  const pct = totalSteps > 1 ? Math.round(((stepIdx + 1) / totalSteps) * 100) : 100;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-2 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Concept explorer for ${entry.title}`}
    >
      <div
        className={`relative flex flex-col bg-[#FAF7F2] text-[#1C1917] border border-[#E7E2D9] shadow-2xl overflow-hidden transition-all ${
          expandedStage
            ? 'w-screen h-screen rounded-none max-w-none max-h-none'
            : 'w-full sm:w-[95vw] max-w-[1320px] h-[94vh] sm:h-[90vh] sm:max-h-[860px] rounded-2xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="px-4 sm:px-5 py-3 border-b border-[#E7E2D9] bg-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => { onSound?.('click'); onBack(); }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E7E2D9] hover:bg-[#FAF7F2] text-xs font-semibold text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
            )}
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-[#B45309] whitespace-nowrap truncate">
                {entry.category} · Animated Concept Explorer
              </div>
              <h2 className="font-display text-lg sm:text-xl font-semibold text-[#1C1917] leading-tight truncate">
                {entry.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => { setReadingView((r) => !r); setExpandedStage(false); setIsPlaying(false); onSound?.('click'); }}
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                readingView ? 'bg-[#0F172A] text-white border-[#0F172A]' : 'bg-white border-[#E7E2D9] text-[#57534E] hover:bg-[#FAF7F2]'
              }`}
              title="Switch to plain reading view"
            >
              <BookOpen className="w-3.5 h-3.5" />
              {readingView ? 'Animated View' : 'Reading View'}
            </button>
            <button
              type="button"
              onClick={() => { setExpandedStage((x) => !x); setReadingView(false); onSound?.('click'); }}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E7E2D9] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-[#57534E] whitespace-nowrap cursor-pointer"
              title={expandedStage ? 'Exit fullscreen animation' : 'Expand animation stage'}
            >
              {expandedStage ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              {expandedStage ? 'Exit Full' : 'Expand'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg border border-[#E7E2D9] bg-white hover:bg-[#FAF7F2] text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              aria-label="Close concept explorer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Body */}
        {readingView ? (
          <div className="flex-1 overflow-y-auto scroll-warm p-5 sm:p-8">
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="rounded-xl border border-[#E7E2D9] bg-[#FFFBF2] px-5 py-4">
                <div className="text-[11px] font-bold text-[#B45309] uppercase tracking-wider mb-1">Start With Curiosity</div>
                <p className="font-display text-lg text-[#1C1917]">{spec.openingQuestion}</p>
              </div>
              <section className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#57534E]">Level 1 · In Simple Words</h3>
                <p className="text-sm sm:text-base leading-relaxed text-[#1C1917]">{renderRichInline(entry.basically)}</p>
                <p className="text-sm leading-relaxed text-[#57534E]">{renderRichInline(entry.analogy)}</p>
              </section>
              <section className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#57534E]">Level 2 · Why It Exists</h3>
                <p className="text-sm sm:text-base leading-relaxed text-[#1C1917]">{renderRichInline(entry.why)}</p>
                <pre className="rounded-xl bg-[#0F172A] text-slate-100 p-4 font-mono text-xs sm:text-sm overflow-x-auto">
                  <code>{entry.example}</code>
                </pre>
                {entry.exampleOutput && (
                  <div className="rounded-lg bg-[#070B14] text-emerald-300 px-4 py-2.5 font-mono text-xs whitespace-pre-wrap">
                    Output: {entry.exampleOutput}
                  </div>
                )}
              </section>
              <section className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#57534E]">Level 3 · Behind the Scenes</h3>
                <p className="text-sm leading-relaxed text-[#1C1917]">{renderRichInline(entry.behindScenes)}</p>
              </section>
              <section className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-4 py-3 text-sm text-[#1C1917]">
                <strong className="text-[#BE123C]">Watch out: </strong>
                {renderRichInline(entry.mixUp)}
              </section>
            </div>
          </div>
        ) : (
          <div className={`flex-1 min-h-0 flex flex-col ${expandedStage ? '' : 'lg:flex-row'} overflow-y-auto lg:overflow-hidden`}>
            {/* LEFT (~58%): Interactive Animated SVG Stage */}
            <section
              className={`flex flex-col min-w-0 min-h-[340px] lg:min-h-0 bg-white ${
                expandedStage ? 'flex-1' : 'lg:w-[58%] lg:border-r border-b lg:border-b-0 border-[#E7E2D9]'
              }`}
            >
              <div className="px-4 py-2 border-b border-[#F3EEE6] flex items-center justify-between gap-2 text-[11px] font-medium text-[#78716C] shrink-0">
                <span>Conceptual Visual Stage · Interactive SVG</span>
                <span className="font-mono text-[#B45309]">{step.title}</span>
              </div>

              <div className="flex-1 min-h-0">
                {isSugarJar ? (
                  <SugarJarScene
                    visualState={step.visualState}
                    stepIndex={stepIdx}
                    highlightPart={selectedTokenRole}
                    speed={speed}
                    reducedMotion={reducedMotion}
                    onSnapshot={handleJarSnapshot}
                    onSound={onSound}
                    replayNonce={replayNonce}
                  />
                ) : (
                  <FamilyScene
                    entry={entry}
                    spec={spec}
                    visualState={step.visualState}
                    stepIndex={stepIdx}
                    speed={speed}
                    reducedMotion={reducedMotion}
                    onSnapshot={handleFamilySnapshot}
                    onSound={onSound}
                    replayNonce={replayNonce}
                  />
                )}
              </div>
            </section>

            {/* RIGHT (~42%): Guided Explanation, Code Sync, Check & Explore Deeper */}
            {!expandedStage && (
              <section className="lg:w-[42%] flex-1 lg:flex-none flex flex-col min-w-0 min-h-0 lg:overflow-y-auto scroll-warm bg-[#FAF7F2] p-4 sm:p-5 space-y-4">
                {/* Curiosity opener */}
                <p className="font-display text-base text-[#1C1917] leading-snug shrink-0">
                  {renderRichInline(spec.openingQuestion)}
                </p>

                {/* Step dots + level indicator */}
                <div className="space-y-2 shrink-0">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#57534E]">
                    <span>Level {step.level} · {step.level === 1 ? 'In Simple Words' : step.level === 2 ? 'Let’s Understand Why' : 'Behind the Scenes'}</span>
                    <span className="font-mono tabular-nums">{stepIdx + 1} / {totalSteps}</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {spec.steps.map((st, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => { setIsPlaying(false); setStepIdx(idx); onSound?.('click'); }}
                        className={`px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                          idx === stepIdx
                            ? 'bg-[#B45309] text-white'
                            : 'bg-white border border-[#E7E2D9] text-[#57534E] hover:bg-[#F3EEE6]'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Current step narrative */}
                <div className="shrink-0 rounded-xl border border-[#E7E2D9] bg-white px-4 py-3.5 space-y-2">
                  <div className="text-xs font-bold text-[#B45309]">{step.title}</div>
                  <p className="text-sm text-[#1C1917] leading-relaxed">
                    {renderRichInline(step.explanation)}
                  </p>
                  {step.prompt && (
                    <p className="text-xs text-[#57534E] italic pt-1 border-t border-[#F3EEE6]">
                      Think first: {renderRichInline(step.prompt)}
                    </p>
                  )}
                </div>

                {/* Synchronized Python Code Block */}
                <div className="shrink-0 rounded-xl bg-[#0F172A] border border-slate-800 overflow-hidden">
                  <div className="px-3.5 py-2 border-b border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-semibold text-amber-300">Synchronized Python Code</span>
                    <span className="font-mono">CPython 3.12</span>
                  </div>
                  <pre className="p-3.5 font-mono text-xs sm:text-[13px] text-slate-100 leading-relaxed overflow-x-auto whitespace-pre-wrap">
                    <code>{liveCode}</code>
                  </pre>
                  {liveOutput && (
                    <div className="px-3.5 py-2 border-t border-slate-800 bg-[#070B14] flex items-start justify-between gap-2 text-xs font-mono">
                      <span className="text-slate-400 shrink-0">Result →</span>
                      <span className="text-emerald-300 text-right whitespace-pre-wrap">{liveOutput}</span>
                    </div>
                  )}
                </div>

                {/* Understanding Check (Interactive token tap for Value, reveal Q&A for others) */}
                {checkTokens ? (
                  <div className="shrink-0 rounded-xl border border-[#E7E2D9] bg-[#FFFBF2] px-4 py-3 space-y-2.5">
                    <div className="text-xs font-bold text-[#1C1917]">
                      {jarSnap?.checkQuestion || spec.check?.question}
                    </div>
                    <div className="inline-flex flex-wrap items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0F172A]">
                      {checkTokens.map((tok) => {
                        const selected = selectedTokenRole === tok.role;
                        return (
                          <button
                            key={tok.role}
                            type="button"
                            onClick={() => {
                              setSelectedTokenRole(tok.role as 'name' | 'op' | 'value');
                              onSound?.(tok.correct ? 'success' : 'click');
                            }}
                            className={`px-2 py-1 rounded font-mono text-sm font-bold cursor-pointer transition-all ${
                              selected
                                ? tok.correct
                                  ? 'bg-[#15803D] text-white ring-2 ring-emerald-300'
                                  : 'bg-[#B45309] text-white ring-2 ring-amber-300'
                                : 'text-amber-300 hover:bg-slate-800'
                            }`}
                          >
                            {tok.text}
                          </button>
                        );
                      })}
                    </div>
                    {activeTokenFeedback && (
                      <p className={`text-xs leading-relaxed font-medium ${activeTokenFeedback.correct ? 'text-[#15803D]' : 'text-[#92400E]'}`}>
                        {activeTokenFeedback.feedback}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="shrink-0 rounded-xl border border-[#E7E2D9] bg-white px-4 py-3 space-y-2">
                    <div className="text-xs font-bold text-[#1C1917]">Quick Check</div>
                    <p className="text-xs text-[#57534E] leading-relaxed">{renderRichInline(entry.checkQ)}</p>
                    <button
                      type="button"
                      onClick={() => { setShowCheckAnswer((v) => !v); onSound?.('click'); }}
                      className="text-xs font-semibold text-[#B45309] hover:underline cursor-pointer"
                    >
                      {showCheckAnswer ? 'Hide answer' : 'Reveal answer'}
                    </button>
                    {showCheckAnswer && (
                      <p className="text-xs text-[#15803D] leading-relaxed pt-1 border-t border-[#F3EEE6]">
                        {renderRichInline(entry.checkA)}
                      </p>
                    )}
                  </div>
                )}

                {/* Explore Deeper Accordion */}
                {spec.exploreMore && spec.exploreMore.length > 0 && (
                  <div className="shrink-0 space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#57534E]">Explore Deeper</div>
                    {spec.exploreMore.map((item, idx) => {
                      const open = openExploreIdx === idx;
                      return (
                        <div key={idx} className="rounded-lg border border-[#E7E2D9] bg-white overflow-hidden">
                          <button
                            type="button"
                            onClick={() => setOpenExploreIdx(open ? null : idx)}
                            className="w-full px-3 py-2 text-left text-xs font-semibold text-[#1C1917] flex items-center justify-between gap-2 hover:bg-[#FAF7F2] cursor-pointer"
                          >
                            <span>{item.q}</span>
                            <ChevronDown className={`w-3.5 h-3.5 text-[#78716C] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                          </button>
                          {open && (
                            <div className="px-3 pb-2.5 pt-1 text-xs text-[#57534E] leading-relaxed border-t border-[#F3EEE6]">
                              {renderRichInline(item.a)}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Related Concepts */}
                {entry.related.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#57534E]">See Related Words</div>
                    <div className="flex flex-wrap gap-1.5">
                      {entry.related.map((relId) => {
                        const rel = GLOSSARY_MAP[relId];
                        if (!rel) return null;
                        return (
                          <button
                            key={relId}
                            type="button"
                            onClick={() => { onSound?.('click'); onOpenGlossary(relId); }}
                            className="px-2.5 py-1 rounded-md border border-[#E7E2D9] bg-white hover:border-[#B45309] hover:text-[#B45309] text-xs font-medium text-[#1C1917] cursor-pointer transition-colors"
                          >
                            {rel.term}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>
            )}
          </div>
        )}

        {/* Fixed Bottom Playback Control Bar */}
        <footer className="px-3 sm:px-5 py-2.5 border-t border-[#E7E2D9] bg-white flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleRestart}
              className="p-1.5 rounded-lg border border-[#E7E2D9] hover:bg-[#FAF7F2] text-[#1C1917] cursor-pointer"
              title="Restart from step 1"
              aria-label="Restart"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={stepIdx <= 0}
              onClick={() => { setIsPlaying(false); setStepIdx((s) => Math.max(0, s - 1)); }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E7E2D9] hover:bg-[#FAF7F2] disabled:opacity-40 text-xs font-semibold text-[#1C1917] cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Prev</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (stepIdx >= totalSteps - 1 && !isPlaying) setStepIdx(0);
                setIsPlaying((p) => !p);
                onSound?.('click');
              }}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                isPlaying ? 'bg-[#B45309] text-white' : 'bg-[#0F172A] text-white hover:bg-slate-800'
              }`}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              disabled={stepIdx >= totalSteps - 1}
              onClick={() => { setIsPlaying(false); setStepIdx((s) => Math.min(totalSteps - 1, s + 1)); }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E7E2D9] hover:bg-[#FAF7F2] disabled:opacity-40 text-xs font-semibold text-[#1C1917] cursor-pointer"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleReplay}
              className="p-1.5 rounded-lg border border-[#E7E2D9] hover:bg-[#FAF7F2] text-[#57534E] cursor-pointer"
              title="Replay current animation"
              aria-label="Replay"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
            <div className="hidden md:flex items-center gap-0.5 ml-1 p-0.5 rounded-lg bg-[#F3EEE6]">
              {SPEEDS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpeed(sp)}
                  className={`px-2 py-1 rounded text-[11px] font-mono font-semibold cursor-pointer ${
                    speed === sp ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'
                  }`}
                >
                  {sp}×
                </button>
              ))}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="hidden xl:flex items-center gap-2 flex-1 max-w-[200px] mx-2">
            <div className="flex-1 h-1.5 rounded-full bg-[#F3EEE6] overflow-hidden">
              <div className="h-full rounded-full bg-[#B45309] transition-all duration-300" style={{ width: `${pct}%` }} />
            </div>
            <span className="font-mono text-[11px] text-[#57534E] tabular-nums">{stepIdx + 1}/{totalSteps}</span>
          </div>

          {/* Right Action */}
          <button
            type="button"
            onClick={handleRunLive}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold whitespace-nowrap cursor-pointer shadow-sm"
          >
            <Terminal className="w-3.5 h-3.5" />
            Open in Live Python
          </button>
        </footer>
      </div>
    </div>
  );
};
