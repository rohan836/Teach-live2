import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Play, RotateCcw, Wrench, ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import { ConceptSceneSpec, GlossaryEntry } from '../../types';
import { renderRichInline } from '../../utils/richText';

export interface FamilySnapshot {
  code: string;
  output: string;
  highlightToken?: string;
}

interface FamilySceneProps {
  entry: GlossaryEntry;
  spec: ConceptSceneSpec;
  visualState: string;
  stepIndex: number;
  speed: number;
  reducedMotion: boolean;
  onSnapshot: (snap: FamilySnapshot) => void;
  onSound?: (kind: 'click' | 'success' | 'warn') => void;
  replayNonce?: number;
}

function useSvgPulse(ref: React.RefObject<HTMLDivElement | null>, depKey: string, speed: number, reducedMotion: boolean) {
  useLayoutEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      const targets = ref.current?.querySelectorAll('.anim-stage-in');
      if (!targets || targets.length === 0) return;
      if (reducedMotion) {
        gsap.set(targets, { opacity: 1 });
        return;
      }
      gsap.fromTo(
        targets,
        { opacity: 0.25 },
        {
          opacity: 1,
          duration: 0.36 / speed,
          stagger: 0.05 / speed,
          ease: 'power2.out',
        }
      );
    }, ref);
    return () => ctx.revert();
  }, [ref, depKey, speed, reducedMotion]);
}

/* -------------------------------------------------------------------------- */
/* 1. MEMORY BINDING (variable, label, assignment, memory, address, scope...) */
/* -------------------------------------------------------------------------- */
const MemoryBindingScene: React.FC<FamilySceneProps> = ({ entry, stepIndex, speed, reducedMotion, onSnapshot, onSound, replayNonce }) => {
  const isScope = entry.id === 'scope' || entry.id === 'local' || entry.id === 'global';
  const [val, setVal] = useState(3);
  const [sharedAlias, setSharedAlias] = useState(false);
  const [localVal, setLocalVal] = useState(10);
  const ref = useRef<HTMLDivElement | null>(null);
  const arrowRef = useRef<SVGPathElement | null>(null);

  const snap = useMemo<FamilySnapshot>(() => {
    if (isScope) {
      return {
        code: [
          `score = ${val}  # global`,
          'def add_bonus():',
          `    score = ${localVal}  # local inside function`,
          '    print("Inside:", score)',
          '',
          'add_bonus()',
          'print("Outside:", score)',
        ].join('\n'),
        output: `Inside: ${localVal}\nOutside: ${val}`,
      };
    }
    const lines = [`sugar_cubes = ${val}`];
    if (sharedAlias) {
      lines.push('backup_cubes = sugar_cubes');
      lines.push('print(sugar_cubes, backup_cubes)');
      return { code: lines.join('\n'), output: `${val} ${val}` };
    }
    lines.push('print(sugar_cubes)');
    return { code: lines.join('\n'), output: String(val) };
  }, [isScope, val, localVal, sharedAlias]);

  useEffect(() => {
    onSnapshot(snap);
  }, [snap, onSnapshot]);

  useLayoutEffect(() => {
    if (!ref.current || !arrowRef.current) return;
    const ctx = gsap.context(() => {
      if (reducedMotion) return;
      gsap.fromTo(
        arrowRef.current,
        { strokeDasharray: 180, strokeDashoffset: 180 },
        { strokeDashoffset: 0, duration: 0.55 / speed, ease: 'power2.out' }
      );
    }, ref);
    return () => ctx.revert();
  }, [val, sharedAlias, localVal, stepIndex, speed, reducedMotion, replayNonce]);

  const addr = `0x1A${(val * 13 + 16).toString(16).toUpperCase().padStart(2, '0')}`;

  return (
    <div ref={ref} className="flex flex-col h-full justify-between select-none">
      <div className="flex-1 flex items-center justify-center min-h-[260px]">
        <svg viewBox="0 0 600 350" className="w-full h-full max-h-[385px]" role="img" aria-label={`Memory reference diagram for ${entry.term}`}>
          <rect x="0" y="0" width="600" height="350" fill="transparent" />

          {isScope ? (
            <>
              {/* Global room */}
              <rect x="34" y="42" width="248" height="260" rx="16" fill="#FFFFFF" stroke="#D6CFC2" strokeWidth="1.8" />
              <text x="54" y="70" fontSize="11" fontWeight="700" fill="#57534E" letterSpacing="0.06em">GLOBAL ROOM (OUTSIDE)</text>
              <g className="anim-stage-in" transform="translate(54, 108)">
                <rect width="104" height="46" rx="8" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
                <text x="52" y="29" textAnchor="middle" className="font-mono" fontSize="14" fontWeight="700" fill="#92400E">score</text>
              </g>
              <path ref={arrowRef} d="M158 131 L194 131" stroke="#B45309" strokeWidth="2.5" markerEnd="url(#mem-arrow)" />
              <g className="anim-stage-in" transform="translate(198, 104)">
                <rect width="64" height="54" rx="10" fill="#0F172A" />
                <text x="32" y="34" textAnchor="middle" className="font-mono" fontSize="22" fontWeight="700" fill="#86EFAC">{val}</text>
              </g>

              {/* Scope boundary wall */}
              <line x1="300" y1="30" x2="300" y2="320" stroke="#B45309" strokeWidth="2.5" strokeDasharray="8 6" />
              <rect x="256" y="14" width="88" height="22" rx="6" fill="#B45309" />
              <text x="300" y="29" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">SCOPE WALL</text>

              {/* Local room */}
              <rect x="318" y="42" width="248" height="260" rx="16" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.8" strokeOpacity="0.6" />
              <text x="338" y="70" fontSize="11" fontWeight="700" fill="#B45309" letterSpacing="0.06em">LOCAL ROOM (add_bonus)</text>
              <g className="anim-stage-in" transform="translate(338, 108)">
                <rect width="104" height="46" rx="8" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
                <text x="52" y="29" textAnchor="middle" className="font-mono" fontSize="14" fontWeight="700" fill="#0369A1">score</text>
              </g>
              <line x1="442" y1="131" x2="478" y2="131" stroke="#0284C7" strokeWidth="2.5" />
              <g className="anim-stage-in" transform="translate(482, 104)">
                <rect width="64" height="54" rx="10" fill="#0F172A" />
                <text x="32" y="34" textAnchor="middle" className="font-mono" fontSize="22" fontWeight="700" fill="#38BDF8">{localVal}</text>
              </g>
              <text x="442" y="218" textAnchor="middle" fontSize="12" fill="#57534E">Local name stays inside</text>
              <text x="442" y="236" textAnchor="middle" fontSize="12" fill="#57534E">without changing the outer {val}</text>
              <text x="158" y="218" textAnchor="middle" fontSize="12" fill="#57534E">Outside still sees {val}</text>
            </>
          ) : (
            <>
              <text x="115" y="46" textAnchor="middle" fontSize="11" fontWeight="700" fill="#78716C" letterSpacing="0.06em">NAME TAGS (LABELS)</text>
              <text x="435" y="46" textAnchor="middle" fontSize="11" fontWeight="700" fill="#78716C" letterSpacing="0.06em">MEMORY (OBJECT IN RAM)</text>

              {/* Subtle memory grid */}
              <rect x="316" y="70" width="238" height="224" rx="16" fill="#F3EEE6" stroke="#DDD4C6" strokeWidth="1.5" />
              <rect x="336" y="92" width="198" height="40" rx="8" fill="#FFFFFF" opacity="0.55" />
              <text x="350" y="116" className="font-mono" fontSize="11" fill="#A8A29E">0x1A0C · (free slot)</text>

              {/* Active object slot */}
              <g className="anim-stage-in" transform="translate(336, 146)">
                <rect width="198" height="84" rx="12" fill="#0F172A" stroke="#B45309" strokeWidth="2.5" />
                <text x="14" y="22" className="font-mono" fontSize="10" fill="#94A3B8">ADDRESS {addr} · type: int</text>
                <text x="99" y="60" textAnchor="middle" className="font-mono" fontSize="34" fontWeight="700" fill="#FCD34D">{val}</text>
              </g>

              <rect x="336" y="242" width="198" height="36" rx="8" fill="#FFFFFF" opacity="0.55" />
              <text x="350" y="264" className="font-mono" fontSize="11" fill="#A8A29E">0x1AF4 · (free slot)</text>

              {/* Primary label */}
              <g className="anim-stage-in" transform="translate(46, 134)">
                <rect width="144" height="54" rx="10" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.2" />
                <text x="72" y="20" textAnchor="middle" fontSize="9" fontWeight="700" fill="#92400E" letterSpacing="0.06em">LABEL</text>
                <text x="72" y="40" textAnchor="middle" className="font-mono" fontSize="14.5" fontWeight="700" fill="#1C1917">sugar_cubes</text>
              </g>

              {/* Animated reference arrow */}
              <path
                ref={arrowRef}
                d="M190 161 C248 161 268 188 332 188"
                fill="none"
                stroke="#B45309"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <polygon points="328,182 340,188 328,194" fill="#B45309" />

              {/* Optional alias label */}
              {sharedAlias && (
                <g className="anim-stage-in">
                  <g transform="translate(46, 214)">
                    <rect width="144" height="50" rx="10" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
                    <text x="72" y="18" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0369A1">SECOND LABEL</text>
                    <text x="72" y="38" textAnchor="middle" className="font-mono" fontSize="13.5" fontWeight="700" fill="#0C4A6E">backup_cubes</text>
                  </g>
                  <path d="M190 239 C248 239 278 202 332 202" fill="none" stroke="#0284C7" strokeWidth="2.5" strokeDasharray="5 4" />
                  <polygon points="328,196 340,202 328,208" fill="#0284C7" />
                </g>
              )}

              <text x="300" y="324" textAnchor="middle" fontSize="11.5" fill="#57534E">
                Names are sticky-note references pointing to objects—changing the value re-points the arrow.
              </text>
            </>
          )}
        </svg>
      </div>

      <div className="px-4 py-3 border-t border-[#E7E2D9] bg-[#FCFBF8] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {isScope ? (
            <>
              <button
                type="button"
                onClick={() => { setVal((v) => (v >= 9 ? 3 : v + 2)); onSound?.('click'); }}
                className="px-3 py-1.5 rounded-lg border border-[#E7E2D9] bg-white hover:bg-[#F3EEE6] text-xs font-semibold text-[#1C1917] cursor-pointer"
              >
                Global score: {val} →
              </button>
              <button
                type="button"
                onClick={() => { setLocalVal((v) => (v >= 50 ? 10 : v + 10)); onSound?.('click'); }}
                className="px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-xs font-semibold text-white cursor-pointer"
              >
                Local score: {localVal} →
              </button>
            </>
          ) : (
            <>
              {[3, 7, 12].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => { setVal(n); onSound?.('click'); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    val === n ? 'bg-[#B45309] text-white' : 'border border-[#E7E2D9] bg-white text-[#1C1917] hover:bg-[#F3EEE6]'
                  }`}
                >
                  Reassign → {n}
                </button>
              ))}
              <button
                type="button"
                onClick={() => { setSharedAlias((s) => !s); onSound?.('click'); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  sharedAlias ? 'bg-[#0284C7] text-white' : 'border border-[#E7E2D9] bg-white text-[#1C1917] hover:bg-[#F3EEE6]'
                }`}
              >
                {sharedAlias ? 'Hide second label' : 'Add second label'}
              </button>
            </>
          )}
        </div>
        <span className="font-mono text-[11px] text-[#57534E]">{isScope ? 'Isolated rooms' : `Address ${addr}`}</span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. DATA TYPE LAB (int, float, str, bool, None, binary, bit, byte, unicode) */
/* -------------------------------------------------------------------------- */
const DataTypeLabScene: React.FC<FamilySceneProps> = ({ entry, stepIndex, speed, reducedMotion, onSnapshot, onSound }) => {
  const isBinary = entry.id === 'binary' || entry.id === 'bit' || entry.id === 'byte';
  const isUnicode = entry.id === 'unicode';
  const [bits, setBits] = useState<number[]>([0, 0, 0, 0, 1, 1, 0, 1]); // 13
  const [charChoice, setCharChoice] = useState('A');
  const [sampleKind, setSampleKind] = useState<'int' | 'float' | 'str' | 'bool' | 'none'>(() => {
    if (entry.id === 'float' || entry.id === 'float_fn') return 'float';
    if (entry.id === 'string') return 'str';
    if (entry.id === 'bool' || entry.id === 'truthy' || entry.id === 'falsy') return 'bool';
    if (entry.id === 'none_type') return 'none';
    return 'int';
  });
  const ref = useRef<HTMLDivElement | null>(null);
  useSvgPulse(ref, `${sampleKind}-${charChoice}-${stepIndex}`, speed, reducedMotion);

  const bitValue = bits.reduce((acc, b, i) => acc + b * Math.pow(2, 7 - i), 0);
  const codePoint = charChoice.codePointAt(0) ?? 65;

  const snap = useMemo<FamilySnapshot>(() => {
    if (isBinary) {
      const binStr = bits.join('');
      return {
        code: `number = 0b${binStr}\nprint(number)\nprint(bin(number))`,
        output: `${bitValue}\n0b${bitValue.toString(2)}`,
      };
    }
    if (isUnicode) {
      return {
        code: `ch = "${charChoice}"\nprint(ord(ch))\nprint(chr(${codePoint}))`,
        output: `${codePoint}\n${charChoice}`,
      };
    }
    const samples = {
      int: { code: 'x = 25\nprint(type(x).__name__)\nprint(float(x))', out: 'int\n25.0' },
      float: { code: 'x = 3.5\nprint(type(x).__name__)\nprint(int(x))', out: 'float\n3' },
      str: { code: 'x = "Chai"\nprint(type(x).__name__)\nprint(len(x))', out: 'str\n4' },
      bool: { code: 'x = True\nprint(type(x).__name__)\nprint(bool(0))', out: 'bool\nFalse' },
      none: { code: 'x = None\nprint(type(x).__name__)\nprint(x is None)', out: 'NoneType\nTrue' },
    }[sampleKind];
    return { code: samples.code, output: samples.out };
  }, [isBinary, isUnicode, bits, bitValue, charChoice, codePoint, sampleKind]);

  useEffect(() => {
    onSnapshot(snap);
  }, [snap, onSnapshot]);

  const toggleBit = (idx: number) => {
    setBits((prev) => prev.map((b, i) => (i === idx ? (b ? 0 : 1) : b)));
    onSound?.('click');
  };

  return (
    <div ref={ref} className="flex flex-col h-full justify-between select-none">
      <div className="flex-1 flex items-center justify-center min-h-[260px]">
        {isBinary ? (
          <div className="w-full px-4 space-y-5">
            <div className="text-center space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">8 Bits = 1 Byte (Click any switch)</div>
              <div className="font-mono text-3xl font-bold text-[#1C1917]" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {bitValue} <span className="text-sm font-medium text-[#57534E]">(decimal)</span>
              </div>
            </div>
            <div className="grid grid-cols-8 gap-1.5 max-w-[520px] mx-auto">
              {bits.map((b, idx) => {
                const weight = Math.pow(2, 7 - idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleBit(idx)}
                    className={`rounded-xl border py-3 flex flex-col items-center gap-1 cursor-pointer transition-all ${
                      b ? 'bg-[#0F172A] border-[#B45309] text-[#FCD34D] shadow-sm -translate-y-0.5' : 'bg-white border-[#E7E2D9] text-[#78716C] hover:bg-[#F3EEE6]'
                    }`}
                  >
                    <span className="font-mono text-[10px] opacity-75">{weight}</span>
                    <span className="font-mono text-xl font-bold">{b}</span>
                    <span className="text-[9px] font-semibold">{b ? 'ON' : 'OFF'}</span>
                  </button>
                );
              })}
            </div>
            <div className="text-center text-xs text-[#57534E] font-mono">
              {bits.map((b, i) => (b ? `${Math.pow(2, 7 - i)}` : null)).filter(Boolean).join(' + ') || '0'} = <strong className="text-[#B45309]">{bitValue}</strong>
            </div>
          </div>
        ) : isUnicode ? (
          <svg viewBox="0 0 600 320" className="w-full h-full max-h-[350px]" role="img" aria-label="Unicode character to code point card">
            <g className="anim-stage-in" transform="translate(80, 92)">
              <rect width="160" height="140" rx="18" fill="#FFFFFF" stroke="#B45309" strokeWidth="2.5" />
              <text x="80" y="26" textAnchor="middle" fontSize="10" fontWeight="700" fill="#78716C">CHARACTER</text>
              <text x="80" y="98" textAnchor="middle" fontSize="64" fontWeight="700" fill="#1C1917">{charChoice}</text>
            </g>
            <path d="M248 162 L348 162" stroke="#B45309" strokeWidth="3" strokeDasharray="6 5" />
            <polygon points="344,155 358,162 344,169" fill="#B45309" />
            <text x="302" y="148" textAnchor="middle" className="font-mono" fontSize="11.5" fontWeight="700" fill="#B45309">ord()</text>
            <g className="anim-stage-in" transform="translate(362, 92)">
              <rect width="164" height="140" rx="18" fill="#0F172A" />
              <text x="82" y="26" textAnchor="middle" fontSize="10" fontWeight="700" fill="#94A3B8">UNICODE NUMBER</text>
              <text x="82" y="92" textAnchor="middle" className="font-mono" fontSize="42" fontWeight="700" fill="#FCD34D">{codePoint}</text>
              <text x="82" y="120" textAnchor="middle" className="font-mono" fontSize="12" fill="#38BDF8">U+{codePoint.toString(16).toUpperCase().padStart(4, '0')}</text>
            </g>
          </svg>
        ) : (
          <svg viewBox="0 0 600 320" className="w-full h-full max-h-[360px]" role="img" aria-label={`Data type lab showing ${sampleKind}`}>
            <g className="anim-stage-in" transform="translate(115, 58)">
              <rect width="370" height="205" rx="22" fill="#FFFFFF" stroke="#D6CFC2" strokeWidth="2" />
              <rect x="0" y="0" width="370" height="44" rx="22" fill="#F3EEE6" />
              <rect x="0" y="22" width="370" height="22" fill="#F3EEE6" />
              <text x="185" y="28" textAnchor="middle" className="font-mono" fontSize="12.5" fontWeight="700" fill="#B45309">
                TYPE TAG: {sampleKind === 'none' ? 'NoneType' : sampleKind}
              </text>

              {sampleKind === 'int' && (
                <g transform="translate(55, 86)">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <rect key={i} x={i * 52} y={14} width={44} height={44} rx={8} fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
                  ))}
                  <text x="130" y="88" textAnchor="middle" className="font-mono" fontSize="28" fontWeight="700" fill="#1C1917">25 (whole)</text>
                </g>
              )}
              {sampleKind === 'float' && (
                <g transform="translate(55, 82)">
                  <line x1="0" y1="42" x2="260" y2="42" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
                  {[0, 1, 2, 3, 4].map((t) => (
                    <line key={t} x1={t * 65} y1="30" x2={t * 65} y2="54" stroke="#64748B" strokeWidth="2" />
                  ))}
                  <circle cx={3.5 * 65} cy="42" r="10" fill="#0284C7" />
                  <text x="130" y="92" textAnchor="middle" className="font-mono" fontSize="28" fontWeight="700" fill="#0284C7">3.5 (decimal)</text>
                </g>
              )}
              {sampleKind === 'str' && (
                <g transform="translate(65, 84)">
                  {['C', 'h', 'a', 'i'].map((ch, i) => (
                    <g key={i} transform={`translate(${i * 62}, 0)`}>
                      <rect width="52" height="52" rx="12" fill="#ECFDF5" stroke="#15803D" strokeWidth="2" />
                      <text x="26" y="34" textAnchor="middle" className="font-mono" fontSize="22" fontWeight="700" fill="#15803D">{ch}</text>
                    </g>
                  ))}
                  <text x="120" y="88" textAnchor="middle" className="font-mono" fontSize="20" fontWeight="700" fill="#1C1917">"Chai" · 4 letters</text>
                </g>
              )}
              {sampleKind === 'bool' && (
                <g transform="translate(105, 88)">
                  <rect width="160" height="54" rx="27" fill="#15803D" />
                  <circle cx="132" cy="27" r="20" fill="#FFFFFF" />
                  <text x="64" y="33" textAnchor="middle" className="font-mono" fontSize="18" fontWeight="700" fill="#FFFFFF">True</text>
                  <text x="80" y="92" textAnchor="middle" fontSize="13" fill="#57534E">Only two values: True or False</text>
                </g>
              )}
              {sampleKind === 'none' && (
                <g transform="translate(105, 82)">
                  <rect width="160" height="58" rx="12" fill="none" stroke="#94A3B8" strokeWidth="2" strokeDasharray="6 5" />
                  <text x="80" y="36" textAnchor="middle" className="font-mono" fontSize="20" fontWeight="700" fill="#64748B">None</text>
                  <text x="80" y="90" textAnchor="middle" fontSize="13" fill="#57534E">Intentional absence of a value</text>
                </g>
              )}
            </g>
          </svg>
        )}
      </div>

      <div className="px-4 py-3 border-t border-[#E7E2D9] bg-[#FCFBF8] flex flex-wrap items-center justify-between gap-2">
        {isBinary ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => { setBits([0, 0, 0, 0, 1, 1, 0, 1]); onSound?.('click'); }}
              className="px-2.5 py-1.5 rounded-lg border border-[#E7E2D9] bg-white hover:bg-[#F3EEE6] text-xs font-semibold cursor-pointer"
            >
              Try 13
            </button>
            <button
              type="button"
              onClick={() => { setBits([0, 1, 0, 0, 0, 0, 0, 1]); onSound?.('click'); }}
              className="px-2.5 py-1.5 rounded-lg border border-[#E7E2D9] bg-white hover:bg-[#F3EEE6] text-xs font-semibold cursor-pointer"
            >
              Try 65 ('A')
            </button>
            <button
              type="button"
              onClick={() => { setBits([0, 0, 0, 0, 0, 0, 0, 0]); onSound?.('click'); }}
              className="px-2.5 py-1.5 rounded-lg border border-[#E7E2D9] bg-white hover:bg-[#F3EEE6] text-xs font-semibold cursor-pointer"
            >
              Clear
            </button>
          </div>
        ) : isUnicode ? (
          <div className="flex items-center gap-1.5">
            {['A', 'a', '0', '₹', '☕'].map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => { setCharChoice(ch); onSound?.('click'); }}
                className={`w-9 h-9 rounded-lg font-mono text-sm font-bold cursor-pointer ${
                  charChoice === ch ? 'bg-[#B45309] text-white' : 'border border-[#E7E2D9] bg-white hover:bg-[#F3EEE6]'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            {(['int', 'float', 'str', 'bool', 'none'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => { setSampleKind(k); onSound?.('click'); }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold cursor-pointer ${
                  sampleKind === k ? 'bg-[#B45309] text-white' : 'border border-[#E7E2D9] bg-white text-[#1C1917] hover:bg-[#F3EEE6]'
                }`}
              >
                {k === 'none' ? 'None' : k}
              </button>
            ))}
          </div>
        )}
        <span className="text-[11px] text-[#57534E]">Live type explorer</span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. OPERATOR MACHINE (// floor division number line, %, **, ==, and/or...)  */
/* -------------------------------------------------------------------------- */
const OperatorMachineScene: React.FC<FamilySceneProps> = ({ entry, spec, stepIndex, speed, reducedMotion, onSnapshot, onSound }) => {
  const isFloor = entry.id === 'floor_division';
  const isMod = entry.id === 'modulus';
  const isLogic = entry.id === 'logical';
  const isEq = entry.id === 'equals_check' || entry.id === 'comparison';
  const isConcat = entry.id === 'concatenation';

  const [a, setA] = useState(spec.defaultParamA ?? (isFloor ? -7 : 15));
  const [b, setB] = useState(spec.defaultParamB ?? (isFloor ? 2 : 4));
  const [boolA, setBoolA] = useState(true);
  const [boolB, setBoolB] = useState(false);

  const ref = useRef<HTMLDivElement | null>(null);
  useSvgPulse(ref, `${a}-${b}-${boolA}-${boolB}-${stepIndex}`, speed, reducedMotion);

  const safeB = b === 0 ? 1 : b;
  const floorVal = Math.floor(a / safeB);
  const truncVal = Math.trunc(a / safeB);
  const exactVal = a / safeB;
  const modVal = ((a % safeB) + safeB) % safeB; // matches Python % for positive safeB

  const snap = useMemo<FamilySnapshot>(() => {
    if (isFloor) {
      return {
        code: `print(${a} // ${safeB})      # floor toward -∞\nprint(int(${a} / ${safeB}))  # truncate toward 0`,
        output: `${floorVal}\n${truncVal}`,
      };
    }
    if (isMod) {
      return {
        code: `items = ${a}\ngroups = ${safeB}\nprint(items % groups)  # leftover`,
        output: `${modVal}`,
      };
    }
    if (isLogic) {
      return {
        code: `a = ${boolA ? 'True' : 'False'}\nb = ${boolB ? 'True' : 'False'}\nprint(a and b, a or b, not a)`,
        output: `${boolA && boolB ? 'True' : 'False'} ${boolA || boolB ? 'True' : 'False'} ${!boolA ? 'True' : 'False'}`,
      };
    }
    if (isEq) {
      return {
        code: `a = ${a}\nb = ${safeB}\nprint(a == b)\nprint(a > b)`,
        output: `${a === safeB ? 'True' : 'False'}\n${a > safeB ? 'True' : 'False'}`,
      };
    }
    if (isConcat) {
      return {
        code: 'word = "Chai" + " " + "Time"\nprint(word)\nprint(len(word))',
        output: 'Chai Time\n9',
      };
    }
    return {
      code: entry.example,
      output: entry.exampleOutput || '',
    };
  }, [isFloor, isMod, isLogic, isEq, isConcat, a, safeB, floorVal, truncVal, modVal, boolA, boolB, entry]);

  useEffect(() => {
    onSnapshot(snap);
  }, [snap, onSnapshot]);

  // Number line helpers for floor division (-5 to +5)
  const mapX = (x: number) => 300 + Math.max(-5, Math.min(5, x)) * 46;

  return (
    <div ref={ref} className="flex flex-col h-full justify-between select-none">
      <div className="flex-1 flex items-center justify-center min-h-[260px]">
        {isFloor ? (
          <svg viewBox="0 0 600 330" className="w-full h-full max-h-[360px]" role="img" aria-label="Floor division number line">
            <text x="300" y="42" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1C1917">
              Python <tspan className="font-mono" fill="#B45309">//</tspan> always rounds LEFT toward negative infinity (−∞)
            </text>
            <text x="300" y="64" textAnchor="middle" className="font-mono" fontSize="12" fill="#57534E">
              {a} / {safeB} = {exactVal.toFixed(2)}  ·  {a} // {safeB} = {floorVal}  ·  int({a} / {safeB}) = {truncVal}
            </text>

            {/* Number line */}
            <line x1="52" y1="186" x2="548" y2="186" stroke="#64748B" strokeWidth="2.5" />
            <polygon points="54,180 42,186 54,192" fill="#64748B" />
            <polygon points="546,180 558,186 546,192" fill="#64748B" />
            <text x="24" y="190" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#BE123C">−∞</text>
            <text x="576" y="190" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#57534E">+∞</text>

            {[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((tick) => {
              const tx = mapX(tick);
              return (
                <g key={tick}>
                  <line x1={tx} y1="176" x2={tx} y2="196" stroke={tick === 0 ? '#0F172A' : '#94A3B8'} strokeWidth={tick === 0 ? 3 : 1.5} />
                  <text x={tx} y="218" textAnchor="middle" className="font-mono" fontSize="11.5" fontWeight={tick === floorVal ? '700' : '500'} fill={tick === floorVal ? '#B45309' : '#57534E'}>
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Arrow showing rounding left from exact to floor */}
            {Math.abs(exactVal - floorVal) > 0.01 && (
              <path
                d={`M${mapX(exactVal)} 168 Q${(mapX(exactVal) + mapX(floorVal)) / 2} 124 ${mapX(floorVal)} 168`}
                fill="none"
                stroke="#B45309"
                strokeWidth="3"
              />
            )}

            {/* Exact marker */}
            <circle cx={mapX(exactVal)} cy="186" r="7" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
            <text x={mapX(exactVal)} y="112" textAnchor="middle" className="font-mono" fontSize="11.5" fontWeight="700" fill="#0284C7">
              exact: {exactVal.toFixed(1)}
            </text>

            {/* Floor marker */}
            <g className="anim-stage-in" transform={`translate(${mapX(floorVal)}, 186)`}>
              <circle r="11" fill="#B45309" stroke="#FFFFFF" strokeWidth="2.5" />
              <text y="62" textAnchor="middle" className="font-mono" fontSize="13" fontWeight="700" fill="#B45309">
                // gives {floorVal}
              </text>
            </g>

            {/* Compare badge */}
            {floorVal !== truncVal && (
              <g transform="translate(135, 266)">
                <rect width="330" height="36" rx="10" fill="#FFF1F2" stroke="#FECDD3" strokeWidth="1.5" />
                <text x="165" y="22" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#BE123C">
                  Notice: {floorVal} ≠ {truncVal} because negatives round further left!
                </text>
              </g>
            )}
          </svg>
        ) : isMod ? (
          <div className="w-full px-5 space-y-5 text-center">
            <div className="text-sm font-semibold text-[#1C1917]">
              Sharing <span className="font-mono text-[#B45309]">{a}</span> samosas equally among <span className="font-mono text-[#0284C7]">{safeB}</span> friends
            </div>
            <div className="flex flex-wrap justify-center gap-2 max-w-[440px] mx-auto">
              {Array.from({ length: Math.min(a, 24) }).map((_, i) => {
                const isLeftover = i >= Math.floor(a / safeB) * safeB;
                return (
                  <div
                    key={i}
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-mono font-bold border ${
                      isLeftover
                        ? 'bg-[#FEF3C7] border-[#B45309] text-[#92400E] scale-110 shadow-sm'
                        : 'bg-[#ECFDF5] border-[#86EFAC] text-[#15803D]'
                    }`}
                    title={isLeftover ? 'Leftover (%)' : 'Shared equally'}
                  >
                    {i + 1}
                  </div>
                );
              })}
            </div>
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-xl bg-[#0F172A] text-slate-100 font-mono text-sm">
              <span>{a} // {safeB} = <strong className="text-emerald-300">{Math.floor(a / safeB)}</strong> each</span>
              <span className="text-slate-500">·</span>
              <span>{a} % {safeB} = <strong className="text-amber-300">{modVal}</strong> left</span>
            </div>
          </div>
        ) : isLogic ? (
          <svg viewBox="0 0 600 300" className="w-full h-full max-h-[340px]" role="img" aria-label="Boolean logic gate diagram">
            <g className="anim-stage-in" transform="translate(56, 70)">
              <rect width="128" height="58" rx="12" fill={boolA ? '#ECFDF5' : '#FFF1F2'} stroke={boolA ? '#15803D' : '#BE123C'} strokeWidth="2" />
              <text x="64" y="22" textAnchor="middle" fontSize="10" fontWeight="700" fill="#57534E">INPUT A</text>
              <text x="64" y="45" textAnchor="middle" className="font-mono" fontSize="16" fontWeight="700" fill={boolA ? '#15803D' : '#BE123C'}>{boolA ? 'True' : 'False'}</text>
            </g>
            <g className="anim-stage-in" transform="translate(56, 172)">
              <rect width="128" height="58" rx="12" fill={boolB ? '#ECFDF5' : '#FFF1F2'} stroke={boolB ? '#15803D' : '#BE123C'} strokeWidth="2" />
              <text x="64" y="22" textAnchor="middle" fontSize="10" fontWeight="700" fill="#57534E">INPUT B</text>
              <text x="64" y="45" textAnchor="middle" className="font-mono" fontSize="16" fontWeight="700" fill={boolB ? '#15803D' : '#BE123C'}>{boolB ? 'True' : 'False'}</text>
            </g>
            <line x1="184" y1="99" x2="255" y2="128" stroke="#64748B" strokeWidth="2.5" />
            <line x1="184" y1="201" x2="255" y2="172" stroke="#64748B" strokeWidth="2.5" />

            <g transform="translate(256, 98)">
              <rect width="136" height="104" rx="16" fill="#0F172A" />
              <text x="68" y="34" textAnchor="middle" className="font-mono" fontSize="13" fontWeight="700" fill="#FCD34D">a and b → {String(boolA && boolB)}</text>
              <text x="68" y="60" textAnchor="middle" className="font-mono" fontSize="13" fontWeight="700" fill="#38BDF8">a or b → {String(boolA || boolB)}</text>
              <text x="68" y="86" textAnchor="middle" className="font-mono" fontSize="13" fontWeight="700" fill="#CBD5E1">not a → {String(!boolA)}</text>
            </g>
            <line x1="392" y1="150" x2="432" y2="150" stroke="#B45309" strokeWidth="3" />
            <g className="anim-stage-in" transform="translate(436, 114)">
              <rect width="110" height="72" rx="14" fill={boolA && boolB ? '#15803D' : '#B45309'} />
              <text x="55" y="25" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FFFFFF" opacity="0.85">BOTH TRUE?</text>
              <text x="55" y="52" textAnchor="middle" className="font-mono" fontSize="19" fontWeight="700" fill="#FFFFFF">{boolA && boolB ? 'True' : 'False'}</text>
            </g>
          </svg>
        ) : (
          <svg viewBox="0 0 600 300" className="w-full h-full max-h-[340px]" role="img" aria-label={`Operator machine for ${entry.term}`}>
            <g className="anim-stage-in" transform="translate(54, 108)">
              <rect width="124" height="82" rx="14" fill="#FFFFFF" stroke="#D6CFC2" strokeWidth="2" />
              <text x="62" y="26" textAnchor="middle" fontSize="10" fontWeight="700" fill="#78716C">LEFT</text>
              <text x="62" y="59" textAnchor="middle" className="font-mono" fontSize="28" fontWeight="700" fill="#1C1917">{isConcat ? '"Chai"' : a}</text>
            </g>
            <path d="M178 149 L224 149" stroke="#B45309" strokeWidth="3" />
            <g className="anim-stage-in" transform="translate(226, 98)">
              <rect width="144" height="102" rx="20" fill="#0F172A" stroke="#B45309" strokeWidth="2.5" />
              <text x="72" y="34" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#94A3B8">OPERATOR</text>
              <text x="72" y="72" textAnchor="middle" className="font-mono" fontSize="28" fontWeight="700" fill="#FCD34D">{entry.term.split(' ')[0]}</text>
            </g>
            <path d="M370 149 L416 149" stroke="#15803D" strokeWidth="3" />
            <g className="anim-stage-in" transform="translate(418, 108)">
              <rect width="130" height="82" rx="14" fill="#ECFDF5" stroke="#15803D" strokeWidth="2" />
              <text x="65" y="26" textAnchor="middle" fontSize="10" fontWeight="700" fill="#15803D">RESULT</text>
              <text x="65" y="56" textAnchor="middle" className="font-mono" fontSize="19" fontWeight="700" fill="#14532D">
                {isEq ? String(a === safeB) : isConcat ? '"Chai Time"' : (entry.exampleOutput || 'Value').slice(0, 10)}
              </text>
            </g>
            <text x="300" y="256" textAnchor="middle" fontSize="12" fill="#57534E">
              {entry.analogy.slice(0, 96)}{entry.analogy.length > 96 ? '…' : ''}
            </text>
          </svg>
        )}
      </div>

      <div className="px-4 py-3 border-t border-[#E7E2D9] bg-[#FCFBF8] flex flex-wrap items-center justify-between gap-3">
        {isLogic ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => { setBoolA((v) => !v); onSound?.('click'); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold cursor-pointer ${boolA ? 'bg-[#15803D] text-white' : 'bg-[#BE123C] text-white'}`}
            >
              a = {boolA ? 'True' : 'False'}
            </button>
            <button
              type="button"
              onClick={() => { setBoolB((v) => !v); onSound?.('click'); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold cursor-pointer ${boolB ? 'bg-[#15803D] text-white' : 'bg-[#BE123C] text-white'}`}
            >
              b = {boolB ? 'True' : 'False'}
            </button>
          </div>
        ) : (isFloor || isMod || isEq) ? (
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#1C1917]">
            <label className="flex items-center gap-2">
              <span className="font-mono font-bold">a={a}</span>
              <input
                type="range"
                min={isFloor ? -9 : 1}
                max={isFloor ? 9 : 24}
                value={a}
                onChange={(e) => setA(Number(e.target.value))}
                className="w-24 accent-[#B45309]"
              />
            </label>
            <label className="flex items-center gap-2">
              <span className="font-mono font-bold">b={safeB}</span>
              <input
                type="range"
                min={2}
                max={6}
                value={safeB}
                onChange={(e) => setB(Number(e.target.value))}
                className="w-20 accent-[#0284C7]"
              />
            </label>
          </div>
        ) : (
          <span className="text-xs text-[#57534E]">Adjust or open in Live Python to test custom inputs.</span>
        )}
        <span className="font-mono text-[11px] text-[#57534E]">Single source of truth</span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. I/O STATION (print, input, f-string, comment, quotes, colon, brackets)  */
/* -------------------------------------------------------------------------- */
const IoStationScene: React.FC<FamilySceneProps> = ({ entry, stepIndex, speed, reducedMotion, onSnapshot }) => {
  const [nameInput, setNameInput] = useState('Asha');
  const isComment = entry.id === 'comment';
  const ref = useRef<HTMLDivElement | null>(null);
  useSvgPulse(ref, `${nameInput}-${stepIndex}`, speed, reducedMotion);

  const snap = useMemo<FamilySnapshot>(() => {
    if (isComment) {
      return {
        code: `# This line is ignored by Python\nname = "${nameInput}"\nprint(name)`,
        output: nameInput,
      };
    }
    if (entry.id === 'input_fn') {
      return {
        code: `name = input("Your name: ")\nprint(f"Hello, {name}!")\nprint(type(name).__name__)`,
        output: `Hello, ${nameInput}!\nstr`,
      };
    }
    return {
      code: `name = "${nameInput}"\nprint(f"Namaste, {name}!")`,
      output: `Namaste, ${nameInput}!`,
    };
  }, [entry.id, isComment, nameInput]);

  useEffect(() => {
    onSnapshot(snap);
  }, [snap, onSnapshot]);

  return (
    <div ref={ref} className="flex flex-col h-full justify-between select-none">
      <div className="flex-1 flex items-center justify-center min-h-[260px]">
        <svg viewBox="0 0 600 320" className="w-full h-full max-h-[350px]" role="img" aria-label={`Input output visual for ${entry.term}`}>
          {/* Sealed envelope or input box */}
          <g className="anim-stage-in" transform="translate(36, 98)">
            <rect width="154" height="104" rx="14" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
            <path d="M8 106 L77 148 L146 106" transform="translate(0, -98)" fill="none" stroke="#B45309" strokeWidth="1.5" opacity="0.45" />
            <text x="77" y="42" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400E">
              {entry.id === 'input_fn' ? 'ENVELOPE (STR)' : isComment ? 'HUMAN NOTE' : 'VALUE'}
            </text>
            <text x="77" y="74" textAnchor="middle" className="font-mono" fontSize="18" fontWeight="700" fill="#1C1917">
              "{nameInput}"
            </text>
          </g>

          <path d="M196 150 L254 150" stroke="#B45309" strokeWidth="3" />
          <polygon points="250,143 264,150 250,157" fill="#B45309" />

          {/* Python processing box */}
          <g transform="translate(268, 106)">
            <rect width="110" height="88" rx="14" fill="#0F172A" stroke="#334155" strokeWidth="2" />
            <text x="55" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#94A3B8">PYTHON</text>
            <text x="55" y="60" textAnchor="middle" className="font-mono" fontSize="13" fontWeight="700" fill="#FCD34D">
              {isComment ? 'skips #' : entry.id === 'f_string' ? 'f"{name}"' : 'print()'}
            </text>
          </g>

          <path d="M382 150 L432 150" stroke="#15803D" strokeWidth="3" />
          <polygon points="428,143 442,150 428,157" fill="#15803D" />

          {/* Whiteboard output */}
          <g className="anim-stage-in" transform="translate(446, 98)">
            <rect width="130" height="104" rx="14" fill="#070B14" stroke="#15803D" strokeWidth="2" />
            <text x="65" y="26" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#86EFAC">SCREEN</text>
            <text x="65" y="62" textAnchor="middle" className="font-mono" fontSize="13.5" fontWeight="700" fill="#F8FAFC">
              {isComment ? nameInput : `Hello, ${nameInput}!`}
            </text>
          </g>
        </svg>
      </div>
      <div className="px-4 py-3 border-t border-[#E7E2D9] bg-[#FCFBF8] flex items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-xs font-semibold text-[#1C1917]">
          Try a name:
          <input
            type="text"
            maxLength={14}
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value || 'Friend')}
            className="px-2.5 py-1 rounded-lg border border-[#E7E2D9] bg-white font-mono text-xs text-[#1C1917] w-32"
          />
        </label>
        <span className="text-[11px] text-[#57534E]">Always stored as <code className="font-mono text-[#B45309]">str</code> from input()</span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. FLOW TRACK (condition, branch, indentation, block)                      */
/* -------------------------------------------------------------------------- */
const FlowTrackScene: React.FC<FamilySceneProps> = ({ entry, stepIndex, speed, reducedMotion, onSnapshot }) => {
  const [score, setScore] = useState(82);
  const ref = useRef<HTMLDivElement | null>(null);
  useSvgPulse(ref, `${score >= 80 ? 'A' : score >= 50 ? 'B' : 'C'}-${stepIndex}`, speed, reducedMotion);

  const track = score >= 80 ? 'A' : score >= 50 ? 'B' : 'C';
  const grade = track === 'A' ? 'Distinction' : track === 'B' ? 'Pass' : 'Retry';

  const snap = useMemo<FamilySnapshot>(() => ({
    code: [
      `score = ${score}`,
      'if score >= 80:',
      '    print("Distinction")',
      'elif score >= 50:',
      '    print("Pass")',
      'else:',
      '    print("Retry")',
    ].join('\n'),
    output: grade,
  }), [score, grade]);

  useEffect(() => {
    onSnapshot(snap);
  }, [snap, onSnapshot]);

  return (
    <div ref={ref} className="flex flex-col h-full justify-between select-none">
      <div className="flex-1 flex items-center justify-center min-h-[260px]">
        <svg viewBox="0 0 600 320" className="w-full h-full max-h-[360px]" role="img" aria-label={`Branching railway switch for ${entry.term}`}>
          {/* Incoming rail */}
          <line x1="38" y1="160" x2="180" y2="160" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
          <g transform="translate(46, 126)">
            <rect width="110" height="30" rx="8" fill="#0F172A" />
            <text x="55" y="20" textAnchor="middle" className="font-mono" fontSize="13" fontWeight="700" fill="#FCD34D">score = {score}</text>
          </g>

          {/* Switch node */}
          <circle cx="190" cy="160" r="22" fill="#FEF3C7" stroke="#B45309" strokeWidth="3" />
          <text x="190" y="164" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400E">if?</text>

          {/* 3 output rails */}
          <path d="M210 150 C268 122 292 78 360 78" fill="none" stroke={track === 'A' ? '#15803D' : '#D6CFC2'} strokeWidth={track === 'A' ? 6 : 3} />
          <path d="M212 160 L360 160" fill="none" stroke={track === 'B' ? '#0284C7' : '#D6CFC2'} strokeWidth={track === 'B' ? 6 : 3} />
          <path d="M210 170 C268 198 292 242 360 242" fill="none" stroke={track === 'C' ? '#BE123C' : '#D6CFC2'} strokeWidth={track === 'C' ? 6 : 3} />

          {[
            { id: 'A', y: 50, title: 'if score >= 80:', out: 'Distinction', color: '#15803D', bg: '#ECFDF5' },
            { id: 'B', y: 132, title: 'elif score >= 50:', out: 'Pass', color: '#0284C7', bg: '#E0F2FE' },
            { id: 'C', y: 214, title: 'else:', out: 'Retry', color: '#BE123C', bg: '#FFF1F2' },
          ].map((b) => {
            const active = track === b.id;
            return (
              <g key={b.id} className="anim-stage-in" transform={`translate(362, ${b.y})`} opacity={active ? 1 : 0.5}>
                <rect width="196" height="58" rx="12" fill={active ? b.bg : '#FFFFFF'} stroke={active ? b.color : '#E7E2D9'} strokeWidth={active ? 2.5 : 1.5} />
                <text x="14" y="23" className="font-mono" fontSize="11.5" fontWeight="700" fill={active ? b.color : '#57534E'}>{b.title}</text>
                <text x="14" y="44" className="font-mono" fontSize="12" fill="#1C1917">    print("{b.out}")</text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="px-4 py-3 border-t border-[#E7E2D9] bg-[#FCFBF8] flex items-center justify-between gap-3">
        <label className="flex items-center gap-3 text-xs font-semibold text-[#1C1917]">
          Score: <span className="font-mono text-[#B45309] w-7">{score}</span>
          <input type="range" min={0} max={100} value={score} onChange={(e) => setScore(Number(e.target.value))} className="w-40 accent-[#B45309]" />
        </label>
        <span className="text-xs font-semibold text-[#15803D]">Takes path: {grade}</span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. LOOP RUNNER (loop, iteration, range, break, continue, pass, infinite)   */
/* -------------------------------------------------------------------------- */
const LoopRunnerScene: React.FC<FamilySceneProps> = ({ entry, speed, reducedMotion, onSnapshot, onSound }) => {
  const [start, setStart] = useState(1);
  const [stop, setStop] = useState(6);
  const [step, setStep] = useState(1);
  const [activeLap, setActiveLap] = useState(0);
  const [running, setRunning] = useState(false);

  const values = useMemo(() => {
    const out: number[] = [];
    for (let i = start; i < stop && out.length < 10; i += step) {
      out.push(i);
    }
    return out;
  }, [start, stop, step]);

  const snap = useMemo<FamilySnapshot>(() => {
    if (entry.id === 'break_kw') {
      const kept = values.slice(0, values.indexOf(3) >= 0 ? values.indexOf(3) : values.length);
      return {
        code: `for n in range(${start}, ${stop}, ${step}):\n    if n == 3:\n        break\n    print(n)`,
        output: kept.join('\n') || '(stopped immediately)',
      };
    }
    if (entry.id === 'continue_kw') {
      const kept = values.filter((v) => v !== 3);
      return {
        code: `for n in range(${start}, ${stop}, ${step}):\n    if n == 3:\n        continue\n    print(n)`,
        output: kept.join('\n') || '(none)',
      };
    }
    return {
      code: `for n in range(${start}, ${stop}, ${step}):\n    print(n)`,
      output: values.join('\n') || '(empty range)',
    };
  }, [entry.id, start, stop, step, values]);

  useEffect(() => {
    onSnapshot(snap);
  }, [snap, onSnapshot]);

  useEffect(() => {
    if (!running || values.length === 0) return;
    const t = setInterval(() => {
      setActiveLap((prev) => {
        if (prev >= values.length - 1) {
          setRunning(false);
          return prev;
        }
        return prev + 1;
      });
    }, (reducedMotion ? 120 : 520) / speed);
    return () => clearInterval(t);
  }, [running, values.length, speed, reducedMotion]);

  const playLaps = () => {
    setActiveLap(0);
    setRunning(true);
    onSound?.('click');
  };

  return (
    <div className="flex flex-col h-full justify-between select-none">
      <div className="flex-1 flex flex-col items-center justify-center gap-6 px-5 min-h-[260px]">
        <div className="font-mono text-sm font-semibold text-[#1C1917]">
          range(<span className="text-[#15803D]">{start}</span>, <span className="text-[#BE123C]">{stop}</span>, <span className="text-[#0284C7]">{step}</span>)
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {values.map((v, i) => {
            const isCurrent = i === activeLap;
            const isSkipped = entry.id === 'continue_kw' && v === 3;
            const isStopped = entry.id === 'break_kw' && v === 3;
            return (
              <div
                key={`${v}-${i}`}
                className={`w-12 h-14 rounded-xl border-2 flex flex-col items-center justify-center transition-all ${
                  isStopped
                    ? 'bg-[#FFF1F2] border-[#BE123C] text-[#BE123C]'
                    : isSkipped
                      ? 'bg-[#F3EEE6] border-dashed border-[#A8A29E] text-[#78716C] opacity-60'
                      : isCurrent
                        ? 'bg-[#B45309] border-[#92400E] text-white scale-110 shadow-md'
                        : 'bg-white border-[#E7E2D9] text-[#1C1917]'
                }`}
              >
                <span className="font-mono text-lg font-bold">{v}</span>
                <span className="text-[9px] font-semibold">
                  {isStopped ? 'STOP' : isSkipped ? 'SKIP' : `lap ${i + 1}`}
                </span>
              </div>
            );
          })}
          {/* Excluded stop wall */}
          <div className="w-14 h-14 rounded-xl border-2 border-dashed border-[#BE123C]/50 bg-[#FFF1F2]/70 flex flex-col items-center justify-center text-[#BE123C]">
            <span className="font-mono text-base font-bold line-through">{stop}</span>
            <span className="text-[8.5px] font-bold">STOP WALL</span>
          </div>
        </div>
        <div className="text-xs text-[#57534E]">
          Stop value <code className="font-mono text-[#BE123C]">{stop}</code> is excluded—Python stops right before it.
        </div>
      </div>

      <div className="px-4 py-3 border-t border-[#E7E2D9] bg-[#FCFBF8] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
          <label className="flex items-center gap-1">
            start:{start}
            <input type="range" min={0} max={3} value={start} onChange={(e) => { setStart(Number(e.target.value)); setActiveLap(0); }} className="w-14 accent-[#15803D]" />
          </label>
          <label className="flex items-center gap-1">
            stop:{stop}
            <input type="range" min={4} max={10} value={stop} onChange={(e) => { setStop(Number(e.target.value)); setActiveLap(0); }} className="w-14 accent-[#BE123C]" />
          </label>
          <label className="flex items-center gap-1">
            step:{step}
            <input type="range" min={1} max={3} value={step} onChange={(e) => { setStep(Number(e.target.value)); setActiveLap(0); }} className="w-14 accent-[#0284C7]" />
          </label>
        </div>
        <button
          type="button"
          onClick={playLaps}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#B45309] hover:bg-[#92400E] text-white text-xs font-semibold cursor-pointer"
        >
          <Play className="w-3.5 h-3.5" /> Run Laps
        </button>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. FUNCTION MACHINE (def, call, parameter, argument, return)               */
/* -------------------------------------------------------------------------- */
const FunctionMachineScene: React.FC<FamilySceneProps> = ({ entry, speed, reducedMotion, onSnapshot, onSound }) => {
  const [argVal, setArgVal] = useState(3);
  const [calledCount, setCalledCount] = useState(0);
  const ref = useRef<HTMLDivElement | null>(null);
  const gearRef = useRef<SVGCircleElement | null>(null);

  const snap = useMemo<FamilySnapshot>(() => ({
    code: [
      'def make_chai(cups):',
      '    return cups * 15',
      '',
      `total = make_chai(${argVal})`,
      'print(total)',
    ].join('\n'),
    output: String(argVal * 15),
  }), [argVal]);

  useEffect(() => {
    onSnapshot(snap);
  }, [snap, onSnapshot]);

  const triggerCall = (nextArg: number) => {
    setArgVal(nextArg);
    setCalledCount((c) => c + 1);
    onSound?.('success');
    if (!reducedMotion && gearRef.current) {
      gsap.fromTo(
        gearRef.current,
        { strokeDashoffset: 0 },
        { strokeDashoffset: -60, duration: 0.55 / speed, ease: 'power2.out' }
      );
    }
  };

  return (
    <div ref={ref} className="flex flex-col h-full justify-between select-none">
      <div className="flex-1 flex items-center justify-center min-h-[260px]">
        <svg viewBox="0 0 600 320" className="w-full h-full max-h-[350px]" role="img" aria-label={`Function machine diagram for ${entry.term}`}>
          {/* Input chute (argument) */}
          <g transform="translate(40, 108)">
            <rect width="122" height="84" rx="14" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.2" />
            <text x="61" y="24" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#92400E">ARGUMENT</text>
            <text x="61" y="60" textAnchor="middle" className="font-mono" fontSize="30" fontWeight="700" fill="#1C1917">{argVal}</text>
          </g>
          <path d="M164 150 L208 150" stroke="#B45309" strokeWidth="3.5" />
          <polygon points="204,143 218,150 204,157" fill="#B45309" />

          {/* Machine body */}
          <g transform="translate(220, 68)">
            <rect width="176" height="164" rx="20" fill="#0F172A" stroke="#334155" strokeWidth="2.5" />
            <text x="88" y="28" textAnchor="middle" className="font-mono" fontSize="11.5" fontWeight="700" fill="#38BDF8">def make_chai(cups):</text>
            <circle
              ref={gearRef}
              cx="88"
              cy="88"
              r="32"
              fill="none"
              stroke="#FCD34D"
              strokeWidth="4"
              strokeDasharray="10 8"
            />
            <text x="88" y="93" textAnchor="middle" className="font-mono" fontSize="13" fontWeight="700" fill="#F8FAFC">
              {argVal} × 15
            </text>
            <text x="88" y="144" textAnchor="middle" className="font-mono" fontSize="10.5" fill="#86EFAC">
              return hands value back
            </text>
          </g>

          <path d="M398 150 L440 150" stroke="#15803D" strokeWidth="3.5" />
          <polygon points="436,143 450,150 436,157" fill="#15803D" />

          {/* Output tray */}
          <g transform="translate(452, 108)">
            <rect width="116" height="84" rx="14" fill="#ECFDF5" stroke="#15803D" strokeWidth="2.2" />
            <text x="58" y="24" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#15803D">RETURNED</text>
            <text x="58" y="60" textAnchor="middle" className="font-mono" fontSize="30" fontWeight="700" fill="#14532D">{argVal * 15}</text>
          </g>

          <text x="300" y="274" textAnchor="middle" fontSize="11.5" fill="#57534E">
            Parameter <code className="font-mono">cups</code> receives argument <code className="font-mono">{argVal}</code> (called {calledCount + 1}×)
          </text>
        </svg>
      </div>
      <div className="px-4 py-3 border-t border-[#E7E2D9] bg-[#FCFBF8] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {[1, 2, 3, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => triggerCall(n)}
              className={`px-3 py-1.5 rounded-lg font-mono text-xs font-semibold cursor-pointer ${
                argVal === n ? 'bg-[#B45309] text-white' : 'border border-[#E7E2D9] bg-white hover:bg-[#F3EEE6]'
              }`}
            >
              make_chai({n})
            </button>
          ))}
        </div>
        <span className="font-mono text-xs text-[#15803D] font-bold">→ {argVal * 15}</span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 8. EXECUTION PIPELINE (program, algorithm, lexer, parser, bytecode, pvm)   */
/* -------------------------------------------------------------------------- */
const PIPELINE_STAGES = [
  { id: 'source_code', label: 'Source', detail: 'Readable Python text you write' },
  { id: 'lexer', label: 'Lexer', detail: 'Splits text into tokens & words' },
  { id: 'parser', label: 'Parser', detail: 'Checks grammar & builds a tree' },
  { id: 'bytecode', label: 'Bytecode', detail: 'Compact instructions for Python' },
  { id: 'pvm', label: 'PVM', detail: 'Runs instructions step by step' },
];

const ExecutionPipelineScene: React.FC<FamilySceneProps> = ({ entry, stepIndex, speed, reducedMotion, onSnapshot }) => {
  const defaultIdx = Math.max(0, PIPELINE_STAGES.findIndex((s) => s.id === entry.id));
  const [stageIdx, setStageIdx] = useState(defaultIdx);
  const ref = useRef<HTMLDivElement | null>(null);
  useSvgPulse(ref, `${stageIdx}-${stepIndex}`, speed, reducedMotion);

  useEffect(() => {
    onSnapshot({
      code: entry.example,
      output: entry.exampleOutput || '',
    });
  }, [entry, onSnapshot]);

  return (
    <div ref={ref} className="flex flex-col h-full justify-between select-none">
      <div className="flex-1 flex flex-col items-center justify-center gap-6 px-5 min-h-[260px]">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {PIPELINE_STAGES.map((st, idx) => {
            const active = idx === stageIdx;
            return (
              <React.Fragment key={st.id}>
                <button
                  type="button"
                  onClick={() => setStageIdx(idx)}
                  className={`px-3.5 py-4 rounded-xl border-2 text-center min-w-[88px] cursor-pointer transition-all ${
                    active
                      ? 'bg-[#0F172A] border-[#B45309] text-[#FCD34D] scale-105 shadow-md'
                      : idx < stageIdx
                        ? 'bg-[#ECFDF5] border-[#86EFAC] text-[#15803D]'
                        : 'bg-white border-[#E7E2D9] text-[#57534E] hover:bg-[#F3EEE6]'
                  }`}
                >
                  <div className="text-[10px] font-mono opacity-75">0{idx + 1}</div>
                  <div className="text-xs font-bold mt-0.5">{st.label}</div>
                </button>
                {idx < PIPELINE_STAGES.length - 1 && (
                  <ArrowRight className={`w-4 h-4 shrink-0 ${idx < stageIdx ? 'text-[#15803D]' : 'text-[#A8A29E]'}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className="max-w-md w-full rounded-xl border border-[#E7E2D9] bg-white px-5 py-4 text-center space-y-1 anim-stage-in">
          <div className="text-xs font-bold text-[#B45309] uppercase tracking-wider">
            Stage {stageIdx + 1}: {PIPELINE_STAGES[stageIdx].label}
          </div>
          <p className="text-sm text-[#1C1917] font-medium">{PIPELINE_STAGES[stageIdx].detail}</p>
        </div>
      </div>

      <div className="px-4 py-3 border-t border-[#E7E2D9] bg-[#FCFBF8] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setStageIdx((s) => (s + 1) % PIPELINE_STAGES.length)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#B45309] hover:bg-[#92400E] text-white text-xs font-semibold cursor-pointer"
        >
          Advance Stage <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <span className="text-xs text-[#57534E]">Click any box to inspect</span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 9. ERROR DETECTIVE (bug, traceback, syntax/indent/name/type/value/zero...) */
/* -------------------------------------------------------------------------- */
const ErrorDetectiveScene: React.FC<FamilySceneProps> = ({ entry, spec, visualState, onSnapshot, onSound }) => {
  const [repaired, setRepaired] = useState(visualState === 'fixed');
  useEffect(() => {
    setRepaired(visualState === 'fixed');
  }, [visualState]);

  const brokenCode = spec.steps[0]?.code || entry.example;
  const fixedCode = spec.fixedCode || entry.example;
  const activeCode = repaired ? fixedCode : brokenCode;

  useEffect(() => {
    onSnapshot({
      code: activeCode,
      output: repaired ? (entry.exampleOutput || 'Runs cleanly!') : `${entry.title} triggered (deliberate demo)`,
    });
  }, [activeCode, repaired, entry, onSnapshot]);

  return (
    <div className="flex flex-col h-full justify-between select-none">
      <div className="flex-1 flex flex-col items-center justify-center gap-4 px-5 min-h-[260px]">
        <div
          className={`w-full max-w-lg rounded-2xl border-2 p-5 transition-colors ${
            repaired ? 'bg-[#ECFDF5] border-[#15803D]' : 'bg-[#FFF1F2] border-[#BE123C]'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-bold mb-3">
            {repaired ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                <span className="text-[#15803D]">REPAIRED — Runs cleanly</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4 text-[#BE123C]" />
                <span className="text-[#BE123C]">DELIBERATE MISTAKE — {entry.title}</span>
              </>
            )}
          </div>
          <pre className="rounded-xl bg-[#0F172A] text-slate-100 p-4 font-mono text-xs sm:text-sm leading-relaxed overflow-x-auto">
            <code>{activeCode}</code>
          </pre>
          <p className="mt-3 text-xs text-[#1C1917] leading-relaxed">
            {repaired
              ? 'Fixed! Notice the exact tiny change that made Python happy.'
              : renderRichInline(entry.mixUp)}
          </p>
        </div>
      </div>

      <div className="px-4 py-3 border-t border-[#E7E2D9] bg-[#FCFBF8] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => { setRepaired((r) => !r); onSound?.(repaired ? 'click' : 'success'); }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            repaired
              ? 'border border-[#E7E2D9] bg-white text-[#1C1917] hover:bg-[#F3EEE6]'
              : 'bg-[#15803D] hover:bg-[#166534] text-white shadow-sm'
          }`}
        >
          {repaired ? <RotateCcw className="w-3.5 h-3.5" /> : <Wrench className="w-3.5 h-3.5" />}
          {repaired ? 'Break it again' : 'Repair Code'}
        </button>
        <span className="text-[11px] text-[#57534E]">Click Repair Code, then run live</span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Dispatcher                                                                 */
/* -------------------------------------------------------------------------- */
export const FamilyScene: React.FC<FamilySceneProps> = (props) => {
  switch (props.spec.family) {
    case 'memory_binding':
      return <MemoryBindingScene {...props} />;
    case 'data_type_lab':
      return <DataTypeLabScene {...props} />;
    case 'operator_machine':
      return <OperatorMachineScene {...props} />;
    case 'io_station':
      return <IoStationScene {...props} />;
    case 'flow_track':
      return <FlowTrackScene {...props} />;
    case 'loop_runner':
      return <LoopRunnerScene {...props} />;
    case 'function_machine':
      return <FunctionMachineScene {...props} />;
    case 'error_detective':
      return <ErrorDetectiveScene {...props} />;
    case 'execution_pipeline':
    default:
      return <ExecutionPipelineScene {...props} />;
  }
};
