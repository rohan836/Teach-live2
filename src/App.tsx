import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Menu,
  ArrowLeftRight,
  Shuffle,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  Printer,
  Lightbulb,
} from 'lucide-react';
import { LESSONS, LESSON_MAP } from './data/lessons';
import {
  AppPreferences,
  FriendlyError,
  HubSection,
  LeftTab,
  MiniProjectState,
  RightTab,
  TableId,
  TextScale,
  TraceStep,
} from './types';
import { loadPrefs, savePrefs } from './utils/storage';
import { SoundFX } from './utils/sound';
import { PyodideStatus, runRealPython } from './utils/pyodideEngine';
import { LinkedText } from './components/LinkedText';
import { ConfusionCardStrip, ReferenceTableCard } from './components/ReferenceTablesView';
import { VisualStage } from './components/VisualStage';
import { MiniProjectLab } from './components/MiniProjectLab';
import { CodeBreakdownView } from './components/CodeBreakdownView';
import { PracticeLab } from './components/PracticeLab';
import { LivePythonLab } from './components/LivePythonLab';
import { DrawerMenu } from './components/DrawerMenu';
import { ConceptPopup, HubModal, PickerModal, PrintCheatSheet } from './components/Modals';

const INITIAL_PROJECT_STATE: MiniProjectState = {
  chaiOrder: [],
  ticketMovie: 'Monsoon Tales',
  ticketSeat: 'B7',
  ticketPrice: 220,
  badgeName: 'Asha',
  badgeAge: 20,
  badgeCity: 'Pune',
  groceryGuess: {},
  billTotal: 150,
  billFriends: 4,
  inputName: 'Rohan',
  inputYear: '2006',
  gateAge: 14,
  gateHeight: 135,
  gateHasPass: true,
  lightMode: 'traffic',
  lightColor: 'yellow',
  gradeScore: 84,
  loopStart: 1,
  loopStop: 6,
  loopStep: 1,
  loopTableNum: 7,
  whileMode: 'kettle',
  kettleTemp: 70,
  pinAttempts: [],
  vendDrink: 'Masala Chai',
  vendCups: 2,
  vendSugar: 1,
  quizBase: 78,
  quizBonus: 14,
};

export default function App() {
  const [prefs, setPrefs] = useState<AppPreferences>(() => loadPrefs());
  const [activeLessonId, setActiveLessonId] = useState<string>(LESSONS[0].id);
  const [leftTab, setLeftTab] = useState<LeftTab>('learn');
  const [rightTab, setRightTab] = useState<RightTab>('project');
  const [stepIdx, setStepIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [usePipelineAlt, setUsePipelineAlt] = useState(false);
  const [projectState, setProjectState] = useState<MiniProjectState>(INITIAL_PROJECT_STATE);

  // Overlays & modals
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [hubSection, setHubSection] = useState<HubSection>(null);
  const [jumpTableId, setJumpTableId] = useState<TableId | null>(null);
  const [glossaryId, setGlossaryId] = useState<string | null>(null);
  const [glossaryHistory, setGlossaryHistory] = useState<string[]>([]);
  const [printTarget, setPrintTarget] = useState<TableId | 'ALL' | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Live Python Engine state
  const [liveCode, setLiveCode] = useState<string>(LESSONS[0].liveStarter);
  const [pyStatus, setPyStatus] = useState<PyodideStatus>('idle');
  const [isRunning, setIsRunning] = useState(false);
  const [stdout, setStdout] = useState('');
  const [pyError, setPyError] = useState<FriendlyError | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const inputResolverRef = useRef<((val: string) => void) | null>(null);
  const [traceSteps, setTraceSteps] = useState<TraceStep[]>([]);
  const [traceIndex, setTraceIndex] = useState(0);

  // Split resize drag
  const workspaceRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const lesson = LESSON_MAP[activeLessonId] || LESSONS[0];
  const lessonIdx = LESSONS.findIndex((l) => l.id === lesson.id);

  const updatePrefs = useCallback((patch: Partial<AppPreferences>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      savePrefs(next);
      return next;
    });
  }, []);

  const selectLesson = useCallback((id: string) => {
    const next = LESSON_MAP[id];
    if (!next) return;
    setActiveLessonId(id);
    setStepIdx(0);
    setAutoPlay(false);
    setUsePipelineAlt(false);
    setLiveCode(next.liveStarter);
    setStdout('');
    setPyError(null);
    setTraceSteps([]);
    setTraceIndex(0);
    SoundFX.click(prefs.soundOn);
  }, [prefs.soundOn]);

  const openGlossary = useCallback((id: string) => {
    SoundFX.click(prefs.soundOn);
    setGlossaryHistory((prev) => (glossaryId && glossaryId !== id ? [...prev, glossaryId] : prev));
    setGlossaryId(id);
  }, [glossaryId, prefs.soundOn]);

  const closeGlossary = useCallback(() => {
    setGlossaryId(null);
    setGlossaryHistory([]);
  }, []);

  const goBackGlossary = useCallback(() => {
    setGlossaryHistory((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setGlossaryId(last);
      return prev.slice(0, -1);
    });
  }, []);

  const runCode = useCallback(async (codeToRun: string, trace: boolean) => {
    setIsRunning(true);
    setStdout('');
    setPyError(null);
    setTraceSteps([]);
    setTraceIndex(0);
    setPendingPrompt(null);

    const res = await runRealPython(codeToRun, {
      trace,
      onStatus: setPyStatus,
      onStdout: (chunk) => setStdout((prev) => prev + chunk),
      onInput: (promptText) =>
        new Promise<string>((resolve) => {
          setPendingPrompt(promptText || 'Input:');
          inputResolverRef.current = (ans: string) => {
            setPendingPrompt(null);
            resolve(ans);
          };
        }),
    });

    setStdout(res.stdout);
    setPyError(res.error);
    if (res.traceSteps.length > 0) {
      setTraceSteps(res.traceSteps);
      setTraceIndex(0);
    }
    setIsRunning(false);
    if (res.error) SoundFX.warn(prefs.soundOn);
    else SoundFX.success(prefs.soundOn);
  }, [prefs.soundOn]);

  const handleTryLive = useCallback((snippet: string) => {
    setLiveCode(snippet);
    setRightTab('live');
    runCode(snippet, false);
  }, [runCode]);

  const triggerPrint = useCallback((target: TableId | 'ALL') => {
    setPrintTarget(target);
    setTimeout(() => {
      window.print();
    }, 120);
  }, []);

  const markComplete = useCallback((lessonId: string) => {
    setPrefs((prev) => {
      if (prev.completedLessons.includes(lessonId)) return prev;
      const next = { ...prev, completedLessons: [...prev.completedLessons, lessonId] };
      savePrefs(next);
      return next;
    });
  }, []);

  // Autoplay visual stage steps
  useEffect(() => {
    if (!autoPlay) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % lesson.visualSteps.length);
    }, 2400);
    return () => clearInterval(timer);
  }, [autoPlay, lesson.visualSteps.length]);

  // Split handle mouse drag
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!draggingRef.current || !workspaceRef.current) return;
      const rect = workspaceRef.current.getBoundingClientRect();
      let pct = ((e.clientX - rect.left) / rect.width) * 100;
      if (prefs.swapped) pct = 100 - pct;
      updatePrefs({ splitPct: Math.min(72, Math.max(34, pct)) });
    };
    const onUp = () => {
      draggingRef.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [prefs.swapped, updatePrefs]);

  // Keyboard presenter shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');

      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setPickerOpen(false);
        setHubSection(null);
        closeGlossary();
        return;
      }
      if (typing) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setStepIdx((s) => Math.min(lesson.visualSteps.length - 1, s + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setStepIdx((s) => Math.max(0, s - 1));
      } else if (e.key === ' ' && leftTab === 'stage') {
        e.preventDefault();
        setAutoPlay((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lesson.visualSteps.length, leftTab, closeGlossary]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => undefined);
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => undefined);
      setIsFullscreen(false);
    }
  };

  const cycleScale = () => {
    const order: TextScale[] = ['sm', 'md', 'lg'];
    const next = order[(order.indexOf(prefs.textScale) + 1) % order.length];
    updatePrefs({ textScale: next });
    SoundFX.click(prefs.soundOn);
  };

  const activeLineNum = lesson.visualSteps[stepIdx]?.codeLine;

  return (
    <div className={`min-h-screen lg:h-screen flex flex-col bg-[#FAF7F2] text-[#1C1917] scale-prose-${prefs.textScale}`}>
      {/* Clean 58px Top Bar */}
      <header className="no-print h-[58px] px-3 sm:px-4 border-b border-[#E7E2D9] bg-white flex items-center justify-between gap-3 shrink-0 z-30">
        {/* Left: Menu + Active Lesson */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => { SoundFX.click(prefs.soundOn); setDrawerOpen(true); }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#E7E2D9] hover:bg-[#FAF7F2] text-xs font-semibold text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Open curriculum menu"
          >
            <Menu className="w-4 h-4" />
            <span className="hidden sm:inline">Menu</span>
          </button>
          <div className="min-w-0 flex-1 flex items-center gap-2 overflow-hidden">
            <span className="font-display text-sm sm:text-base font-semibold text-[#1C1917] truncate whitespace-nowrap">
              {lesson.num}. {lesson.title}
            </span>
          </div>
        </div>

        {/* Right: Presenter Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => { SoundFX.click(prefs.soundOn); updatePrefs({ wordHints: !prefs.wordHints }); }}
            className={`hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              prefs.wordHints
                ? 'border-[#B45309]/40 bg-[#FEF3C7] text-[#B45309]'
                : 'border-[#E7E2D9] bg-white text-[#57534E]'
            }`}
            title="Toggle dashed clickable word hints"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            Hints {prefs.wordHints ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={cycleScale}
            className="px-2 py-1.5 rounded-md border border-[#E7E2D9] bg-white hover:bg-[#FAF7F2] text-[11px] font-mono font-semibold text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer"
            title="Adjust projector text scale"
          >
            {prefs.textScale === 'sm' ? 'A-' : prefs.textScale === 'lg' ? 'A+' : 'A'}
          </button>
          <button
            type="button"
            onClick={() => { SoundFX.click(prefs.soundOn); updatePrefs({ swapped: !prefs.swapped }); }}
            className="hidden lg:inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-[#E7E2D9] bg-white hover:bg-[#FAF7F2] text-[11px] font-medium text-[#57534E] hover:text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer"
            title="Swap left and right panels"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => { SoundFX.click(prefs.soundOn); setPickerOpen(true); }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#E7E2D9] bg-white hover:bg-[#FAF7F2] text-[11px] font-semibold text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 text-[#B45309]" />
            <span className="hidden sm:inline">Pick (1–40)</span>
          </button>
          <button
            type="button"
            onClick={() => updatePrefs({ soundOn: !prefs.soundOn })}
            className="p-1.5 rounded-md border border-[#E7E2D9] bg-white hover:bg-[#FAF7F2] text-[#57534E] hover:text-[#1C1917] shrink-0 cursor-pointer"
            title={prefs.soundOn ? 'Mute sound' : 'Unmute sound'}
          >
            {prefs.soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="hidden sm:inline-flex p-1.5 rounded-md border border-[#E7E2D9] bg-white hover:bg-[#FAF7F2] text-[#57534E] hover:text-[#1C1917] shrink-0 cursor-pointer"
            title="Toggle fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          {/* Real Pyodide runtime status indicator */}
          <div
            className="hidden xl:flex items-center gap-1.5 pl-2 ml-1 border-l border-[#E7E2D9] text-[11px] font-medium text-[#57534E] whitespace-nowrap shrink-0"
            title="In-browser CPython 3.12 status"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                pyStatus === 'ready'
                  ? 'bg-[#15803D]'
                  : pyStatus === 'loading'
                    ? 'bg-[#B45309]'
                    : pyStatus === 'offline'
                      ? 'bg-[#BE123C]'
                      : 'bg-[#A8A29E]'
              }`}
            />
            <span>{pyStatus === 'ready' ? 'Python Ready' : pyStatus === 'loading' ? 'Loading...' : pyStatus === 'offline' ? 'Offline' : 'Real Python'}</span>
          </div>
        </div>
      </header>

      {/* Main 16:9 Split Workspace */}
      <main
        ref={workspaceRef}
        className={`no-print flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden ${prefs.swapped ? 'lg:flex-row-reverse' : ''}`}
      >
        {/* LEFT PANEL — Warm Paper Learn & Visual Stage */}
        <section
          className="flex flex-col min-w-0 min-h-0 bg-[#FAF7F2] lg:h-full lg:basis-[var(--split-pct)] lg:shrink-0"
          style={{ '--split-pct': `${prefs.splitPct}%` } as React.CSSProperties}
        >
          {/* Left Panel Tabs */}
          <div className="px-4 py-2 border-b border-[#E7E2D9] bg-[#FCFBF8] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1 p-0.5 bg-[#F3EEE6] rounded-lg">
              <button
                type="button"
                onClick={() => { SoundFX.click(prefs.soundOn); setLeftTab('learn'); }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  leftTab === 'learn' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Learn & Tables
              </button>
              <button
                type="button"
                onClick={() => { SoundFX.click(prefs.soundOn); setLeftTab('stage'); }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  leftTab === 'stage' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Visual Story
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {leftTab === 'learn' && (
                <button
                  type="button"
                  onClick={() => triggerPrint('ALL')}
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#E7E2D9] bg-white hover:bg-[#F3EEE6] text-[11px] font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-3 h-3" /> Print Tables
                </button>
              )}
              <button
                type="button"
                disabled={lessonIdx <= 0}
                onClick={() => selectLesson(LESSONS[lessonIdx - 1].id)}
                className="p-1 rounded border border-[#E7E2D9] bg-white hover:bg-[#F3EEE6] disabled:opacity-35 cursor-pointer"
                title="Previous lesson"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={lessonIdx >= LESSONS.length - 1}
                onClick={() => selectLesson(LESSONS[lessonIdx + 1].id)}
                className="p-1 rounded border border-[#E7E2D9] bg-white hover:bg-[#F3EEE6] disabled:opacity-35 cursor-pointer"
                title="Next lesson"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Left Content Area */}
          <div className="flex-1 overflow-y-auto scroll-warm p-4 sm:p-5 space-y-5">
            {/* Lesson Header */}
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-[#B45309]">
                Module {lesson.module} · {lesson.moduleTitle}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917] leading-tight">
                {lesson.num}. {lesson.title}
              </h1>
              <p className="scalable-text text-[#57534E] font-medium leading-relaxed max-w-[70ch]">
                <LinkedText text={lesson.tagline} enabled={prefs.wordHints} onOpenGlossary={openGlossary} />
              </p>
            </div>

            {leftTab === 'learn' ? (
              <>
                {/* Conversational Intro */}
                <div className="space-y-3 max-w-[72ch]">
                  {lesson.introParagraphs.map((para, idx) => (
                    <p key={idx} className="scalable-sm text-[#1C1917] leading-[1.68]">
                      <LinkedText text={para} enabled={prefs.wordHints} onOpenGlossary={openGlossary} />
                    </p>
                  ))}
                </div>

                {/* Try This Demo prompt */}
                <div className="rounded-xl border border-[#E7E2D9] bg-[#FFFBF2] px-4 py-3 text-xs text-[#1C1917] leading-relaxed">
                  <strong className="text-[#B45309]">Try This Demo:</strong>{' '}
                  <LinkedText text={lesson.demoPrompt} enabled={prefs.wordHints} onOpenGlossary={openGlossary} />
                </div>

                {/* Confusion Cards */}
                <ConfusionCardStrip
                  confusionIds={lesson.confusionIds}
                  onTryLive={handleTryLive}
                />

                {/* Matching Reference Tables */}
                <div className="space-y-4">
                  {lesson.tableIds.map((tid) => (
                    <ReferenceTableCard
                      key={tid}
                      tableId={tid}
                      wordHints={prefs.wordHints}
                      onOpenGlossary={openGlossary}
                      onTryLive={handleTryLive}
                      onPrintTable={triggerPrint}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="space-y-4">
                {lesson.miniProject.altStageKind && (
                  <div className="flex items-center gap-1.5 p-1 bg-[#F3EEE6] rounded-lg w-fit">
                    <button
                      type="button"
                      onClick={() => setUsePipelineAlt(false)}
                      className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${!usePipelineAlt ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'}`}
                    >
                      Masala Chai Simulator
                    </button>
                    <button
                      type="button"
                      onClick={() => setUsePipelineAlt(true)}
                      className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${usePipelineAlt ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'}`}
                    >
                      Execution Pipeline
                    </button>
                  </div>
                )}

                <VisualStage
                  lesson={lesson}
                  stepIdx={stepIdx}
                  projectState={projectState}
                  altPipeline={usePipelineAlt}
                />

                {/* Playback controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E7E2D9] bg-white px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => { setAutoPlay(false); setStepIdx(0); SoundFX.click(prefs.soundOn); }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#E7E2D9] hover:bg-[#FAF7F2] text-xs font-medium text-[#1C1917] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset
                    </button>
                    <button
                      type="button"
                      disabled={stepIdx <= 0}
                      onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#E7E2D9] hover:bg-[#FAF7F2] disabled:opacity-40 text-xs font-medium text-[#1C1917] cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" /> Prev
                    </button>
                    <button
                      type="button"
                      disabled={stepIdx >= lesson.visualSteps.length - 1}
                      onClick={() => setStepIdx((s) => Math.min(lesson.visualSteps.length - 1, s + 1))}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#E7E2D9] hover:bg-[#FAF7F2] disabled:opacity-40 text-xs font-medium text-[#1C1917] cursor-pointer"
                    >
                      Next <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setAutoPlay((p) => !p)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                        autoPlay ? 'bg-[#B45309] text-white' : 'border border-[#B45309]/40 bg-[#FEF3C7] text-[#B45309]'
                      }`}
                    >
                      {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {autoPlay ? 'Pause' : 'Auto'}
                    </button>
                  </div>
                  <div className="text-xs font-medium text-[#1C1917]">
                    {lesson.visualSteps[stepIdx]?.label}
                  </div>
                </div>

                <p className="text-xs text-[#57534E] leading-relaxed px-1">
                  <LinkedText text={lesson.visualSteps[stepIdx]?.caption || ''} enabled={prefs.wordHints} onOpenGlossary={openGlossary} />
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Draggable Split Handle (Desktop) */}
        <div
          id="splitHandle"
          onMouseDown={() => {
            draggingRef.current = true;
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
          }}
          className="hidden lg:flex w-1.5 bg-[#E7E2D9] hover:bg-[#B45309]/60 cursor-col-resize items-center justify-center shrink-0 transition-colors"
          title="Drag to resize panels"
        >
          <div className="w-0.5 h-10 rounded-full bg-[#A8A29E]" />
        </div>

        {/* RIGHT PANEL — Dark Slate Interactive Lab */}
        <section className="flex-1 flex flex-col min-w-0 min-h-[420px] lg:min-h-0 lg:h-full bg-[#0F172A] text-slate-100 border-t lg:border-t-0 border-slate-800">
          {/* Right Studio Tabs */}
          <div className="px-3 py-2 border-b border-slate-800 bg-[#0B1220] flex items-center gap-1 overflow-x-auto scroll-dark shrink-0">
            {([
              { id: 'project', label: 'Mini-Project' },
              { id: 'code', label: 'Code Breakdown' },
              { id: 'practice', label: 'Practice' },
              { id: 'live', label: 'Live Python' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => { SoundFX.click(prefs.soundOn); setRightTab(tab.id); }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  rightTab === tab.id
                    ? 'bg-slate-800 text-amber-300 ring-1 ring-amber-400/30'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto scroll-dark p-4 sm:p-5">
            {rightTab === 'project' && (
              <MiniProjectLab
                lesson={lesson}
                state={projectState}
                onChange={(patch) => setProjectState((prev) => ({ ...prev, ...patch }))}
                onOpenStage={() => setLeftTab('stage')}
                onLoadInLive={handleTryLive}
                soundClick={() => SoundFX.click(prefs.soundOn)}
                soundSuccess={() => SoundFX.success(prefs.soundOn)}
                soundWarn={() => SoundFX.warn(prefs.soundOn)}
              />
            )}

            {rightTab === 'code' && (
              <CodeBreakdownView
                lesson={lesson}
                activeLineNum={activeLineNum}
                onOpenGlossary={openGlossary}
              />
            )}

            {rightTab === 'practice' && (
              <PracticeLab
                lesson={lesson}
                isCompleted={prefs.completedLessons.includes(lesson.id)}
                onMarkComplete={markComplete}
                soundClick={() => SoundFX.click(prefs.soundOn)}
                soundSuccess={() => SoundFX.success(prefs.soundOn)}
                soundWarn={() => SoundFX.warn(prefs.soundOn)}
              />
            )}

            {rightTab === 'live' && (
              <LivePythonLab
                code={liveCode}
                onCodeChange={setLiveCode}
                onResetCode={() => { setLiveCode(lesson.liveStarter); setStdout(''); setPyError(null); setTraceSteps([]); }}
                onRun={(trace) => runCode(liveCode, trace)}
                isRunning={isRunning}
                stdout={stdout}
                error={pyError}
                pendingPrompt={pendingPrompt}
                onSubmitInput={(ans) => inputResolverRef.current?.(ans)}
                traceSteps={traceSteps}
                traceIndex={traceIndex}
                onTraceIndexChange={setTraceIndex}
                pyStatus={pyStatus}
                onOpenGlossary={openGlossary}
              />
            )}
          </div>
        </section>
      </main>

      {/* Overlays & Modals */}
      <DrawerMenu
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        activeLessonId={activeLessonId}
        completedLessons={prefs.completedLessons}
        onSelectLesson={selectLesson}
        onOpenHub={(sec) => { setJumpTableId(null); setHubSection(sec); }}
        onOpenGlossary={openGlossary}
        onPrintAllTables={() => triggerPrint('ALL')}
        onJumpTable={(tid) => { setJumpTableId(tid); setHubSection('tables'); }}
      />

      <HubModal
        section={hubSection}
        jumpTableId={jumpTableId}
        onClose={() => setHubSection(null)}
        wordHints={prefs.wordHints}
        onOpenGlossary={openGlossary}
        onTryLive={handleTryLive}
        onPrintTable={triggerPrint}
        roster={prefs.roster}
        onSaveRoster={(roster) => updatePrefs({ roster })}
      />

      <PickerModal
        open={pickerOpen}
        roster={prefs.roster}
        onClose={() => setPickerOpen(false)}
        onEditRoster={() => setHubSection('roster')}
        soundTick={() => SoundFX.tick(prefs.soundOn)}
        soundSuccess={() => SoundFX.success(prefs.soundOn)}
      />

      <ConceptPopup
        glossaryId={glossaryId}
        history={glossaryHistory}
        onBack={goBackGlossary}
        onClose={closeGlossary}
        onOpenGlossary={openGlossary}
        onTryLive={handleTryLive}
      />

      <PrintCheatSheet target={printTarget} />
    </div>
  );
}
