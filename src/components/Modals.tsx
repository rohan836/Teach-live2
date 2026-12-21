import React, { useEffect, useState } from 'react';
import { X, ArrowLeft, Play, Shuffle, Printer, Search } from 'lucide-react';
import { GLOSSARY, GLOSSARY_MAP } from '../data/glossary';
import { TABLE_ORDER, TABLES } from '../data/tables';
import { HubSection, TableId } from '../types';
import { ReferenceTableCard } from './ReferenceTablesView';
import { renderRichInline } from '../utils/richText';

interface ConceptPopupProps {
  glossaryId: string | null;
  history: string[];
  onBack: () => void;
  onClose: () => void;
  onOpenGlossary: (id: string) => void;
  onTryLive: (code: string) => void;
}

export const ConceptPopup: React.FC<ConceptPopupProps> = ({
  glossaryId,
  history,
  onBack,
  onClose,
  onOpenGlossary,
  onTryLive,
}) => {
  const [showCheck, setShowCheck] = useState(false);

  useEffect(() => {
    setShowCheck(false);
  }, [glossaryId]);

  if (!glossaryId) return null;
  const entry = GLOSSARY_MAP[glossaryId];
  if (!entry) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 no-print">
      <div className="fixed inset-0 bg-[#1C1917]/45 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl max-h-[88vh] bg-white rounded-2xl border border-[#E7E2D9] shadow-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E7E2D9] bg-[#FAF7F2] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-[#B45309]">
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={onBack}
                  className="inline-flex items-center gap-1 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
              )}
              {history.length > 0 && <span className="text-[#D6CFC3]">·</span>}
              <span>{entry.category}</span>
            </div>
            <h3 className="font-display text-2xl font-semibold text-[#1C1917] leading-tight mt-0.5">
              {entry.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-[#57534E] hover:text-[#1C1917] hover:bg-[#E7E2D9]/60 cursor-pointer"
            aria-label="Close popup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto scroll-warm space-y-4 text-sm text-[#1C1917]">
          <div>
            <div className="text-[11px] font-semibold text-[#B45309] mb-1">Basically...</div>
            <p className="leading-relaxed text-[#1C1917]">{renderRichInline(entry.basically)}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#FAF7F2] border border-[#E7E2D9] p-3">
              <div className="text-[11px] font-semibold text-[#57534E] mb-1">Everyday Analogy</div>
              <p className="text-xs text-[#1C1917] leading-relaxed">{renderRichInline(entry.analogy)}</p>
            </div>
            <div className="rounded-xl bg-[#FAF7F2] border border-[#E7E2D9] p-3">
              <div className="text-[11px] font-semibold text-[#57534E] mb-1">Why We Use It</div>
              <p className="text-xs text-[#1C1917] leading-relaxed">{renderRichInline(entry.why)}</p>
            </div>
          </div>

          <div className="rounded-xl bg-[#0F172A] border border-slate-700 overflow-hidden">
            <div className="px-3 py-2 border-b border-slate-700 flex items-center justify-between text-[11px] text-slate-300">
              <span>Quick Example</span>
              <button
                type="button"
                onClick={() => {
                  onTryLive(entry.example);
                  onClose();
                }}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-semibold cursor-pointer"
              >
                <Play className="w-3 h-3" /> Load in Live Python
              </button>
            </div>
            <pre className="p-3 text-xs font-mono text-slate-100 whitespace-pre-wrap overflow-x-auto">{entry.example}</pre>
            {entry.exampleOutput && (
              <div className="px-3 py-2 bg-slate-950 border-t border-slate-800 text-[11px] font-mono text-emerald-300 whitespace-pre-wrap">
                → {entry.exampleOutput}
              </div>
            )}
          </div>

          <div className="space-y-2 text-xs leading-relaxed">
            <p><strong className="text-[#1C1917]">Behind the scenes:</strong> <span className="text-[#57534E]">{renderRichInline(entry.behindScenes)}</span></p>
            <p><strong className="text-[#BE123C]">Common mix-up:</strong> <span className="text-[#57534E]">{renderRichInline(entry.mixUp)}</span></p>
          </div>

          {/* Quick Check */}
          <div className="rounded-xl bg-[#FFFBF2] border border-[#E7E2D9] p-3.5 space-y-2">
            <div className="text-[11px] font-semibold text-[#B45309]">Quick Check</div>
            <p className="text-xs font-medium text-[#1C1917]">{renderRichInline(entry.checkQ)}</p>
            <button
              type="button"
              onClick={() => setShowCheck((v) => !v)}
              className="text-xs font-semibold text-[#B45309] hover:underline cursor-pointer"
            >
              {showCheck ? 'Hide answer' : 'Tap to reveal answer'}
            </button>
            {showCheck && (
              <p className="text-xs text-[#15803D] font-medium leading-relaxed pt-0.5">{renderRichInline(entry.checkA)}</p>
            )}
          </div>

          {/* Related Words */}
          {entry.related.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-[#57534E]">See Related Words</div>
              <div className="flex flex-wrap gap-1.5">
                {entry.related.map((rid) => {
                  const target = GLOSSARY_MAP[rid];
                  if (!target) return null;
                  return (
                    <button
                      key={rid}
                      type="button"
                      onClick={() => onOpenGlossary(rid)}
                      className="px-2.5 py-1 rounded-md border border-[#E7E2D9] bg-[#FAF7F2] hover:border-[#B45309] hover:text-[#B45309] text-xs font-medium text-[#1C1917] cursor-pointer transition-colors"
                    >
                      {target.term}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface PickerModalProps {
  open: boolean;
  roster: string[];
  onClose: () => void;
  onEditRoster: () => void;
  soundTick: () => void;
  soundSuccess: () => void;
}

export const PickerModal: React.FC<PickerModalProps> = ({
  open,
  roster,
  onClose,
  onEditRoster,
  soundTick,
  soundSuccess,
}) => {
  const [spinning, setSpinning] = useState(false);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [picked, setPicked] = useState<number | null>(null);

  if (!open) return null;

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    setPicked(null);
    let ticks = 0;
    const maxTicks = 18;
    const timer = setInterval(() => {
      const next = Math.floor(Math.random() * 40);
      setCurrentIdx(next);
      soundTick();
      ticks++;
      if (ticks >= maxTicks) {
        clearInterval(timer);
        setSpinning(false);
        setPicked(next);
        soundSuccess();
      }
    }, 65);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 no-print">
      <div className="fixed inset-0 bg-[#1C1917]/45 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-sm bg-white rounded-2xl border border-[#E7E2D9] shadow-2xl p-6 text-center space-y-5">
        <button type="button" onClick={onClose} className="absolute top-3.5 right-3.5 p-1.5 text-[#57534E] hover:text-[#1C1917] cursor-pointer" aria-label="Close spinner">
          <X className="w-5 h-5" />
        </button>
        <div>
          <div className="text-xs font-semibold text-[#B45309]">Quick Spinner</div>
          <h3 className="font-display text-2xl font-semibold text-[#1C1917] mt-0.5">Random Pick (1–40)</h3>
        </div>
        <div className={`rounded-2xl border-2 py-8 px-4 transition-colors ${picked !== null ? 'border-[#15803D] bg-[#DCFCE7]/50' : 'border-[#E7E2D9] bg-[#FAF7F2]'}`}>
          <div className="font-mono text-4xl font-bold text-[#1C1917] tabular-nums">
            #{currentIdx + 1}
          </div>
          <div className="text-sm font-medium text-[#57534E] mt-2 truncate">
            {roster[currentIdx] || `Slot ${currentIdx + 1}`}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={spin}
            disabled={spinning}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#1C1917] hover:bg-[#332E2B] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            <Shuffle className="w-4 h-4" />
            {spinning ? 'Picking...' : 'Spin Again'}
          </button>
          <button
            type="button"
            onClick={() => { onClose(); onEditRoster(); }}
            className="text-xs text-[#57534E] hover:text-[#1C1917] underline cursor-pointer"
          >
            Edit custom names (Slots 1–40)
          </button>
        </div>
      </div>
    </div>
  );
};

interface HubModalProps {
  section: HubSection;
  jumpTableId: TableId | null;
  onClose: () => void;
  wordHints: boolean;
  onOpenGlossary: (id: string) => void;
  onTryLive: (code: string) => void;
  onPrintTable: (tableId: TableId | 'ALL') => void;
  roster: string[];
  onSaveRoster: (next: string[]) => void;
}

export const HubModal: React.FC<HubModalProps> = ({
  section,
  jumpTableId,
  onClose,
  wordHints,
  onOpenGlossary,
  onTryLive,
  onPrintTable,
  roster,
  onSaveRoster,
}) => {
  const [guideSearch, setGuideSearch] = useState('');
  const [activeTable, setActiveTable] = useState<TableId>(jumpTableId || 'arithmetic');

  useEffect(() => {
    if (jumpTableId) setActiveTable(jumpTableId);
  }, [jumpTableId]);

  if (!section) return null;

  const filteredGlossary = GLOSSARY.filter((g) => {
    const q = guideSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      g.title.toLowerCase().includes(q) ||
      g.term.toLowerCase().includes(q) ||
      g.category.toLowerCase().includes(q) ||
      g.basically.toLowerCase().includes(q)
    );
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print">
      <div className="fixed inset-0 bg-[#1C1917]/45 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-5xl max-h-[90vh] bg-[#FAF7F2] rounded-2xl border border-[#E7E2D9] shadow-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E7E2D9] bg-white flex items-center justify-between gap-3">
          <h3 className="font-display text-xl font-semibold text-[#1C1917]">
            {section === 'tables' && 'All Reference Tables Hub'}
            {section === 'guide' && 'Word & Symbol Guide'}
            {section === 'errors' && 'Quick Reference Errors Guide'}
            {section === 'roster' && 'Edit 40-Slot Picker List'}
          </h3>
          <div className="flex items-center gap-2">
            {(section === 'tables' || section === 'errors') && (
              <button
                type="button"
                onClick={() => onPrintTable(section === 'errors' ? 'errors' : 'ALL')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E7E2D9] bg-[#FAF7F2] hover:bg-[#E7E2D9]/60 text-xs font-semibold text-[#1C1917] cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print PDF
              </button>
            )}
            <button type="button" onClick={onClose} className="p-1.5 rounded-md text-[#57534E] hover:text-[#1C1917] cursor-pointer" aria-label="Close modal">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto scroll-warm flex-1 space-y-4">
          {section === 'tables' && (
            <>
              <div className="flex flex-wrap gap-1.5">
                {TABLE_ORDER.map((tid) => (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => setActiveTable(tid)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md border cursor-pointer transition-colors ${
                      activeTable === tid
                        ? 'bg-[#1C1917] border-[#1C1917] text-white'
                        : 'bg-white border-[#E7E2D9] text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {TABLES[tid].title.split('(')[0].trim()}
                  </button>
                ))}
              </div>
              <ReferenceTableCard
                tableId={activeTable}
                wordHints={wordHints}
                onOpenGlossary={onOpenGlossary}
                onTryLive={(code) => { onTryLive(code); onClose(); }}
                onPrintTable={(id) => onPrintTable(id)}
              />
            </>
          )}

          {section === 'errors' && (
            <ReferenceTableCard
              tableId="errors"
              wordHints={wordHints}
              onOpenGlossary={onOpenGlossary}
              onTryLive={(code) => { onTryLive(code); onClose(); }}
              onPrintTable={(id) => onPrintTable(id)}
            />
          )}

          {section === 'guide' && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={guideSearch}
                  onChange={(e) => setGuideSearch(e.target.value)}
                  placeholder="Filter 70+ Python words, operators, and symbols..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-white border border-[#E7E2D9] text-sm focus:outline-none focus:border-[#B45309]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredGlossary.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => onOpenGlossary(g.id)}
                    className="text-left rounded-xl border border-[#E7E2D9] bg-white hover:border-[#B45309] p-3.5 transition-colors cursor-pointer space-y-1"
                  >
                    <div className="text-[11px] font-medium text-[#B45309]">{g.category}</div>
                    <div className="font-semibold text-sm text-[#1C1917]">{g.title}</div>
                    <p className="text-xs text-[#57534E] line-clamp-2 leading-relaxed">{renderRichInline(g.basically)}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {section === 'roster' && (
            <div className="space-y-3">
              <p className="text-xs text-[#57534E]">
                Customize any of the 40 slots used by the Quick Spinner (saved automatically in your browser).
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {roster.map((name, i) => (
                  <label key={i} className="flex items-center gap-1.5 rounded-lg border border-[#E7E2D9] bg-white px-2 py-1.5 text-xs">
                    <span className="font-mono text-[#B45309] w-5 text-right shrink-0 tabular-nums">{i + 1}</span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => {
                        const copy = [...roster];
                        copy[i] = e.target.value;
                        onSaveRoster(copy);
                      }}
                      className="w-full min-w-0 bg-transparent text-[#1C1917] focus:outline-none"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface PrintSheetProps {
  target: TableId | 'ALL' | null;
}

export const PrintCheatSheet: React.FC<PrintSheetProps> = ({ target }) => {
  if (!target) return null;
  const ids: TableId[] = target === 'ALL' ? TABLE_ORDER : [target];

  return (
    <div className="hidden print-only-sheet p-6">
      <div className="mb-4 pb-2 border-b border-slate-300 flex items-baseline justify-between">
        <h1 className="text-xl font-bold font-display">PyStudio — Python Reference Cheat Sheet</h1>
        <span className="text-xs text-slate-600">{target === 'ALL' ? 'Complete Tables Hub' : TABLES[target].title}</span>
      </div>
      {ids.map((id) => {
        const t = TABLES[id];
        return (
          <div key={id} className="print-table-block">
            <h2 className="text-sm font-bold mb-1">{t.title}</h2>
            <table>
              <thead>
                <tr>
                  {t.columns.map((c) => (
                    <th key={c}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.rows.map((r, i) => (
                  <tr key={i}>
                    <td className="font-mono font-semibold">{r.symbol}</td>
                    <td>{r.plainName}</td>
                    <td>{r.does}</td>
                    <td>{r.analogy}</td>
                    <td className="font-mono">{r.example} → {r.output}</td>
                    <td>{r.watchOut}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
};
