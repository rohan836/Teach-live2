import React, { useMemo, useState } from 'react';
import { X, Search, CheckCircle2, Table2, BookOpen, AlertTriangle, Users, Printer } from 'lucide-react';
import { GLOSSARY } from '../data/glossary';
import { LESSONS, MODULES } from '../data/lessons';
import { TABLE_ORDER, TABLES } from '../data/tables';
import { HubSection, TableId } from '../types';

interface DrawerMenuProps {
  open: boolean;
  onClose: () => void;
  activeLessonId: string;
  completedLessons: string[];
  onSelectLesson: (id: string) => void;
  onOpenHub: (section: HubSection) => void;
  onOpenGlossary: (id: string) => void;
  onPrintAllTables: () => void;
  onJumpTable: (tableId: TableId) => void;
}

export const DrawerMenu: React.FC<DrawerMenuProps> = ({
  open,
  onClose,
  activeLessonId,
  completedLessons,
  onSelectLesson,
  onOpenHub,
  onOpenGlossary,
  onPrintAllTables,
  onJumpTable,
}) => {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    const lessonHits = LESSONS.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.tagline.toLowerCase().includes(q) ||
        l.miniProject.title.toLowerCase().includes(q)
    );
    const glossaryHits = GLOSSARY.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.term.toLowerCase().includes(q) ||
        g.basically.toLowerCase().includes(q)
    ).slice(0, 8);
    const tableHits = TABLE_ORDER.map((id) => TABLES[id]).filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.rows.some((r) => r.symbol.toLowerCase().includes(q) || r.plainName.toLowerCase().includes(q))
    );
    return { lessonHits, glossaryHits, tableHits };
  }, [query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex no-print">
      <div className="fixed inset-0 bg-[#1C1917]/40 backdrop-blur-[2px]" onClick={onClose} />
      <aside className="relative w-full max-w-sm bg-[#FAF7F2] border-r border-[#E7E2D9] h-full flex flex-col shadow-xl z-10">
        <div className="px-4 py-3.5 border-b border-[#E7E2D9] bg-white flex items-center justify-between gap-3">
          <div>
            <div className="font-display text-lg font-semibold text-[#1C1917]">PyStudio Curriculum</div>
            <div className="text-[11px] text-[#57534E] tabular-nums">
              {completedLessons.length} / {LESSONS.length} lessons completed
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-[#57534E] hover:text-[#1C1917] hover:bg-[#F3EEE6] cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Global Instant Search */}
        <div className="p-3 border-b border-[#E7E2D9] bg-white">
          <div className="relative">
            <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search %, while, scope, NameError..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg bg-[#FAF7F2] border border-[#E7E2D9] text-[#1C1917] focus:outline-none focus:border-[#B45309]"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scroll-warm p-3 space-y-4">
          {results ? (
            <div className="space-y-4">
              {results.lessonHits.length === 0 && results.tableHits.length === 0 && results.glossaryHits.length === 0 && (
                <div className="text-xs text-[#57534E] px-2 py-6 text-center">
                  No matches found for "{query}".
                </div>
              )}
              {results.lessonHits.length > 0 && (
                <div className="space-y-1">
                  <div className="px-2 text-[11px] font-semibold text-[#B45309]">Lessons</div>
                  {results.lessonHits.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => { onSelectLesson(l.id); onClose(); }}
                      className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-white border border-transparent hover:border-[#E7E2D9] text-xs cursor-pointer"
                    >
                      <div className="font-semibold text-[#1C1917]">{l.num}. {l.title}</div>
                      <div className="text-[11px] text-[#57534E] truncate">{l.miniProject.title}</div>
                    </button>
                  ))}
                </div>
              )}
              {results.tableHits.length > 0 && (
                <div className="space-y-1">
                  <div className="px-2 text-[11px] font-semibold text-[#15803D]">Reference Tables</div>
                  {results.tableHits.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => { onJumpTable(t.id); onClose(); }}
                      className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-white border border-transparent hover:border-[#E7E2D9] text-xs font-medium text-[#1C1917] cursor-pointer"
                    >
                      {t.title}
                    </button>
                  ))}
                </div>
              )}
              {results.glossaryHits.length > 0 && (
                <div className="space-y-1">
                  <div className="px-2 text-[11px] font-semibold text-[#0284C7]">Word & Symbol Guide</div>
                  {results.glossaryHits.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => { onOpenGlossary(g.id); onClose(); }}
                      className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-white border border-transparent hover:border-[#E7E2D9] text-xs cursor-pointer"
                    >
                      <div className="font-semibold text-[#1C1917]">{g.title}</div>
                      <div className="text-[11px] text-[#57534E] truncate">{g.category}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Quick Reference Hub Links */}
              <div className="grid grid-cols-2 gap-1.5">
                <button type="button" onClick={() => { onOpenHub('tables'); onClose(); }} className="flex items-center gap-2 px-2.5 py-2 rounded-lg border border-[#E7E2D9] bg-white hover:border-[#B45309] text-xs font-medium text-[#1C1917] cursor-pointer">
                  <Table2 className="w-3.5 h-3.5 text-[#B45309]" /> All Tables
                </button>
                <button type="button" onClick={() => { onOpenHub('guide'); onClose(); }} className="flex items-center gap-2 px-2.5 py-2 rounded-lg border border-[#E7E2D9] bg-white hover:border-[#B45309] text-xs font-medium text-[#1C1917] cursor-pointer">
                  <BookOpen className="w-3.5 h-3.5 text-[#15803D]" /> Word Guide
                </button>
                <button type="button" onClick={() => { onOpenHub('errors'); onClose(); }} className="flex items-center gap-2 px-2.5 py-2 rounded-lg border border-[#E7E2D9] bg-white hover:border-[#B45309] text-xs font-medium text-[#1C1917] cursor-pointer">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#BE123C]" /> Error Fixes
                </button>
                <button type="button" onClick={() => { onOpenHub('roster'); onClose(); }} className="flex items-center gap-2 px-2.5 py-2 rounded-lg border border-[#E7E2D9] bg-white hover:border-[#B45309] text-xs font-medium text-[#1C1917] cursor-pointer">
                  <Users className="w-3.5 h-3.5 text-[#57534E]" /> 40-Slot List
                </button>
              </div>

              <button
                type="button"
                onClick={() => { onPrintAllTables(); onClose(); }}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[#1C1917]/20 bg-white hover:bg-[#F3EEE6] text-xs font-semibold text-[#1C1917] cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print All Reference Tables (PDF)
              </button>

              {/* Modules 1 to 3 */}
              {MODULES.map((mod) => (
                <div key={mod.id} className="space-y-1">
                  <div className="px-2 text-[11px] font-semibold text-[#57534E]">{mod.title}</div>
                  {LESSONS.filter((l) => l.module === mod.id).map((lesson) => {
                    const active = lesson.id === activeLessonId;
                    const done = completedLessons.includes(lesson.id);
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => { onSelectLesson(lesson.id); onClose(); }}
                        className={`w-full text-left px-2.5 py-2 rounded-lg border transition-colors flex items-start justify-between gap-2 cursor-pointer ${
                          active
                            ? 'bg-white border-[#B45309] text-[#1C1917]'
                            : 'bg-transparent border-transparent hover:bg-white hover:border-[#E7E2D9] text-[#1C1917]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold leading-snug">
                            <span className="font-mono text-[#B45309] mr-1.5">{lesson.num}.</span>
                            {lesson.title}
                          </div>
                          <div className="text-[11px] text-[#57534E] truncate mt-0.5">
                            {lesson.miniProject.title}
                          </div>
                        </div>
                        {done && <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />}
                      </button>
                    );
                  })}
                </div>
              ))}
            </>
          )}
        </div>
      </aside>
    </div>
  );
};
