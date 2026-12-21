import React, { useState } from 'react';
import { Play, Printer, CheckCircle2, XCircle } from 'lucide-react';
import { CONFUSION_CARDS, TABLES } from '../data/tables';
import { ReferenceTable, TableId } from '../types';
import { LinkedText } from './LinkedText';

interface ReferenceTableCardProps {
  tableId: TableId;
  wordHints: boolean;
  onOpenGlossary: (id: string) => void;
  onTryLive: (code: string) => void;
  onPrintTable?: (tableId: TableId) => void;
}

function evalArithmetic(key: string, a: number, b: number): { expr: string; out: string } {
  const safeDiv = b === 0 ? 'ZeroDivisionError' : String(Number((a / b).toFixed(2)));
  const safeFdiv = b === 0 ? 'ZeroDivisionError' : String(Math.floor(a / b));
  const safeMod = b === 0 ? 'ZeroDivisionError' : String(((a % b) + b) % b);
  switch (key) {
    case 'add': return { expr: `${a} + ${b}`, out: String(a + b) };
    case 'sub': return { expr: `${a} - ${b}`, out: String(a - b) };
    case 'mul': return { expr: `${a} * ${b}`, out: String(a * b) };
    case 'div': return { expr: `${a} / ${b}`, out: safeDiv };
    case 'fdiv': return { expr: `${a} // ${b}`, out: safeFdiv };
    case 'mod': return { expr: `${a} % ${b}`, out: safeMod };
    case 'pow': {
      const clampedB = Math.min(b, 6);
      return { expr: `${a} ** ${clampedB}`, out: String(Math.pow(a, clampedB)) };
    }
    default: return { expr: '', out: '' };
  }
}

function evalComparison(key: string, a: number, b: number): { expr: string; out: string } {
  switch (key) {
    case 'eq': return { expr: `${a} == ${b}`, out: a === b ? 'True' : 'False' };
    case 'ne': return { expr: `${a} != ${b}`, out: a !== b ? 'True' : 'False' };
    case 'lt': return { expr: `${a} < ${b}`, out: a < b ? 'True' : 'False' };
    case 'gt': return { expr: `${a} > ${b}`, out: a > b ? 'True' : 'False' };
    case 'lte': return { expr: `${a} <= ${b}`, out: a <= b ? 'True' : 'False' };
    case 'gte': return { expr: `${a} >= ${b}`, out: a >= b ? 'True' : 'False' };
    default: return { expr: '', out: '' };
  }
}

export const ReferenceTableCard: React.FC<ReferenceTableCardProps> = ({
  tableId,
  wordHints,
  onOpenGlossary,
  onTryLive,
  onPrintTable,
}) => {
  const table: ReferenceTable = TABLES[tableId];
  const [groupFilter, setGroupFilter] = useState<string>('All');
  const [liveA, setLiveA] = useState<number>(15);
  const [liveB, setLiveB] = useState<number>(4);
  const [boolA, setBoolA] = useState<boolean>(true);
  const [boolB, setBoolB] = useState<boolean>(false);

  const visibleRows = table.groups && groupFilter !== 'All'
    ? table.rows.filter((r) => r.group === groupFilter)
    : table.rows;

  return (
    <section className="rounded-xl border border-[#E7E2D9] bg-white overflow-hidden">
      <div className="px-4 py-3 border-b border-[#E7E2D9] flex flex-wrap items-start justify-between gap-3 bg-[#FCFBF8]">
        <div className="min-w-0">
          <h3 className="font-display text-lg font-semibold text-[#1C1917] leading-snug">
            {table.title}
          </h3>
          <p className="text-xs text-[#57534E] mt-0.5 leading-relaxed">
            <LinkedText text={table.subtitle} enabled={wordHints} onOpenGlossary={onOpenGlossary} />
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {onPrintTable && (
            <button
              type="button"
              onClick={() => onPrintTable(tableId)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#57534E] hover:text-[#1C1917] border border-[#E7E2D9] rounded-md bg-white hover:bg-[#F3EEE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Table
            </button>
          )}
        </div>
      </div>

      {/* Group filter tabs */}
      {table.groups && (
        <div className="px-4 py-2 border-b border-[#E7E2D9] bg-[#FAF7F2] flex flex-wrap items-center gap-1.5">
          {['All', ...table.groups].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroupFilter(g)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                groupFilter === g
                  ? 'bg-[#1C1917] text-white'
                  : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#E7E2D9]/60'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      )}

      {/* Live Sliders for Arithmetic / Comparison */}
      {(table.hasLiveVars === 'arithmetic' || table.hasLiveVars === 'comparison') && (
        <div className="px-4 py-3 border-b border-[#E7E2D9] bg-[#FFFBF2] flex flex-wrap items-center gap-5">
          <div className="text-xs font-semibold text-[#B45309] whitespace-nowrap">
            Live Values:
          </div>
          <label className="flex items-center gap-2 text-xs text-[#1C1917] font-medium">
            <span className="font-mono tabular-nums">a = {liveA}</span>
            <input
              type="range"
              min={0}
              max={30}
              value={liveA}
              onChange={(e) => setLiveA(Number(e.target.value))}
              className="accent-[#B45309] w-24 cursor-pointer"
            />
          </label>
          <label className="flex items-center gap-2 text-xs text-[#1C1917] font-medium">
            <span className="font-mono tabular-nums">b = {liveB}</span>
            <input
              type="range"
              min={0}
              max={12}
              value={liveB}
              onChange={(e) => setLiveB(Number(e.target.value))}
              className="accent-[#B45309] w-24 cursor-pointer"
            />
          </label>
          <span className="text-[11px] text-[#57534E]">
            {table.hasLiveVars === 'arithmetic' && liveB === 0
              ? 'Note: b = 0 triggers ZeroDivisionError on /, //, %!'
              : 'Every row recalculates live.'}
          </span>
        </div>
      )}

      {/* Interactive Truth Table for Logical Operators */}
      {table.hasLiveVars === 'truth' && (
        <div className="px-4 py-3 border-b border-[#E7E2D9] bg-[#FFFBF2] space-y-2.5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-[#B45309]">Interactive Truth Tester:</span>
            <button
              type="button"
              onClick={() => setBoolA((v) => !v)}
              className={`px-3 py-1 rounded-md text-xs font-mono font-semibold border transition-colors cursor-pointer ${
                boolA
                  ? 'bg-[#DCFCE7] border-[#15803D]/30 text-[#15803D]'
                  : 'bg-[#FFE4E6] border-[#BE123C]/30 text-[#BE123C]'
              }`}
            >
              A = {boolA ? 'True' : 'False'}
            </button>
            <button
              type="button"
              onClick={() => setBoolB((v) => !v)}
              className={`px-3 py-1 rounded-md text-xs font-mono font-semibold border transition-colors cursor-pointer ${
                boolB
                  ? 'bg-[#DCFCE7] border-[#15803D]/30 text-[#15803D]'
                  : 'bg-[#FFE4E6] border-[#BE123C]/30 text-[#BE123C]'
              }`}
            >
              B = {boolB ? 'True' : 'False'}
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono tabular-nums">
            {[
              { label: 'A and B', val: boolA && boolB },
              { label: 'A or B', val: boolA || boolB },
              { label: 'not A', val: !boolA },
              { label: 'not B', val: !boolB },
            ].map((item) => (
              <div
                key={item.label}
                className="px-2.5 py-2 rounded-lg border border-[#E7E2D9] bg-white flex items-center justify-between gap-2"
              >
                <span className="text-[#57534E]">{item.label}</span>
                <span className={item.val ? 'text-[#15803D] font-semibold' : 'text-[#BE123C] font-semibold'}>
                  {item.val ? 'True' : 'False'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Responsive Table */}
      <div className="overflow-x-auto scroll-warm">
        <table className="w-full text-left border-collapse text-[11.5px] tabular-nums">
          <thead>
            <tr className="border-b border-[#E7E2D9] bg-[#FAF7F2] text-[#57534E]">
              {table.columns.map((col, ci) => (
                <th
                  key={col}
                  className={`px-2 py-2 font-semibold leading-tight ${ci === 3 ? 'hidden xl:table-cell' : ''}`}
                >
                  {col}
                </th>
              ))}
              <th className="px-2 py-2 font-semibold text-right whitespace-nowrap sticky right-0 bg-[#FAF7F2]">Action</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row, idx) => {
              const dynamic =
                table.hasLiveVars === 'arithmetic' && row.evalKey
                  ? evalArithmetic(row.evalKey, liveA, liveB)
                  : table.hasLiveVars === 'comparison' && row.evalKey
                    ? evalComparison(row.evalKey, liveA, liveB)
                    : null;

              const shownExpr = dynamic ? dynamic.expr : row.example;
              const shownOut = dynamic ? dynamic.out : row.output;
              const liveSnippet = dynamic
                ? `a = ${liveA}\nb = ${table.hasLiveVars === 'arithmetic' && row.evalKey === 'pow' ? Math.min(liveB, 6) : liveB}\nprint("${dynamic.expr} =", ${dynamic.expr})`
                : row.liveCode;

              return (
                <tr
                  key={`${row.symbol}-${idx}`}
                  className="group border-b border-[#E7E2D9]/70 last:border-b-0 hover:bg-[#FAF7F2]/80 transition-colors"
                >
                  <td className="px-2 py-2 font-mono font-semibold text-[#1C1917] whitespace-nowrap align-top">
                    {row.glossaryId ? (
                      <button
                        type="button"
                        onClick={() => onOpenGlossary(row.glossaryId!)}
                        className="concept-link font-mono font-semibold text-[#B45309] cursor-pointer"
                      >
                        {row.symbol}
                      </button>
                    ) : (
                      row.symbol
                    )}
                  </td>
                  <td className="px-2 py-2 text-[#1C1917] font-medium align-top leading-snug">
                    {typeof row.isValid === 'boolean' ? (
                      <span className={`inline-flex items-center gap-1 font-semibold ${row.isValid ? 'text-[#15803D]' : 'text-[#BE123C]'}`}>
                        {row.isValid ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <XCircle className="w-3.5 h-3.5 shrink-0" />}
                        {row.plainName}
                      </span>
                    ) : (
                      row.plainName
                    )}
                  </td>
                  <td className="px-2 py-2 text-[#57534E] leading-snug align-top">
                    <LinkedText text={row.does} enabled={wordHints} onOpenGlossary={onOpenGlossary} />
                  </td>
                  <td className="hidden xl:table-cell px-2 py-2 text-[#57534E] leading-snug align-top">
                    {row.analogy}
                  </td>
                  <td className="px-2 py-2 font-mono align-top">
                    <div className="text-[#1C1917] break-words">{shownExpr}</div>
                    <div
                      className={`text-[10.5px] mt-0.5 font-medium ${
                        shownOut.includes('Error') || shownOut === 'False'
                          ? 'text-[#BE123C]'
                          : 'text-[#15803D]'
                      }`}
                    >
                      → {shownOut}
                    </div>
                  </td>
                  <td className="px-2 py-2 text-[#57534E] leading-snug align-top">
                    <LinkedText text={row.watchOut} enabled={wordHints} onOpenGlossary={onOpenGlossary} />
                  </td>
                  <td className="px-2 py-2 text-right align-top whitespace-nowrap sticky right-0 bg-white group-hover:bg-[#FAF7F2]">
                    {liveSnippet ? (
                      <button
                        type="button"
                        onClick={() => onTryLive(liveSnippet)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-semibold text-[#15803D] hover:bg-[#DCFCE7] border border-[#15803D]/25 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Play className="w-2.5 h-2.5" />
                        Try
                      </button>
                    ) : (
                      <span className="text-[11px] text-[#A8A29E]">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};

interface ConfusionCardStripProps {
  confusionIds: string[];
  onTryLive: (code: string) => void;
}

export const ConfusionCardStrip: React.FC<ConfusionCardStripProps> = ({
  confusionIds,
  onTryLive,
}) => {
  const cards = CONFUSION_CARDS.filter((c) => confusionIds.includes(c.id));
  if (!cards.length) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-display text-base font-semibold text-[#1C1917]">
          Easy to Confuse — Side by Side
        </h4>
      </div>
      <div className="grid grid-cols-1 gap-3">
        {cards.map((card) => (
          <div
            key={card.id}
            className="rounded-xl border border-[#E7E2D9] bg-white p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="font-mono text-sm font-semibold text-[#B45309]">
                {card.title}
              </div>
              <button
                type="button"
                onClick={() => onTryLive(card.liveCode)}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#15803D] hover:bg-[#DCFCE7] border border-[#15803D]/25 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3 h-3" />
                Try Live
              </button>
            </div>
            <div className={`grid gap-2.5 ${card.thirdLabel ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'}`}>
              <div className="rounded-lg bg-[#FAF7F2] border border-[#E7E2D9] p-3">
                <div className="text-[11px] font-semibold text-[#57534E]">{card.leftLabel}</div>
                <div className="font-mono text-xs font-semibold text-[#1C1917] mt-1">{card.leftCode}</div>
                <p className="text-xs text-[#57534E] mt-1 leading-relaxed">{card.leftMeaning}</p>
              </div>
              <div className="rounded-lg bg-[#FAF7F2] border border-[#E7E2D9] p-3">
                <div className="text-[11px] font-semibold text-[#57534E]">{card.rightLabel}</div>
                <div className="font-mono text-xs font-semibold text-[#1C1917] mt-1">{card.rightCode}</div>
                <p className="text-xs text-[#57534E] mt-1 leading-relaxed">{card.rightMeaning}</p>
              </div>
              {card.thirdLabel && card.thirdCode && (
                <div className="rounded-lg bg-[#FAF7F2] border border-[#E7E2D9] p-3">
                  <div className="text-[11px] font-semibold text-[#57534E]">{card.thirdLabel}</div>
                  <div className="font-mono text-xs font-semibold text-[#1C1917] mt-1">{card.thirdCode}</div>
                  <p className="text-xs text-[#57534E] mt-1 leading-relaxed">{card.thirdMeaning}</p>
                </div>
              )}
            </div>
            <p className="text-xs text-[#57534E] leading-relaxed">
              <strong className="text-[#1C1917]">Tip:</strong> {card.tip}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
