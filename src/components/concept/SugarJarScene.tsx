import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Minus, Plus, RotateCcw, Sparkles } from 'lucide-react';

export interface SugarJarSnapshot {
  cubeCount: number;
  code: string;
  output: string;
  liveCalc: string | null;
  highlightToken: string | null;
  checkQuestion: string;
}

interface SugarJarSceneProps {
  visualState: string;
  stepIndex: number;
  highlightPart: 'name' | 'op' | 'value' | null;
  speed: number;
  reducedMotion: boolean;
  onSnapshot: (snap: SugarJarSnapshot) => void;
  onSound?: (kind: 'click' | 'success' | 'warn') => void;
  replayNonce?: number;
}

interface CubePos {
  x: number;
  y: number;
  rot: number;
}

const CUBE_SIZE = 40;
const CUBE_SLOTS: CubePos[] = [
  { x: 184, y: 274, rot: -3 },
  { x: 230, y: 275, rot: 2 },
  { x: 276, y: 273, rot: -1.5 },
  { x: 204, y: 231, rot: 3 },
  { x: 254, y: 232, rot: -2.5 },
  { x: 184, y: 189, rot: 1.5 },
  { x: 230, y: 188, rot: -2 },
  { x: 275, y: 190, rot: 2.8 },
];

export const SugarJarScene: React.FC<SugarJarSceneProps> = ({
  visualState,
  stepIndex,
  highlightPart,
  speed,
  reducedMotion,
  onSnapshot,
  onSound,
  replayNonce = 0,
}) => {
  const [cubeCount, setCubeCount] = useState<number>(3);
  const [historyOps, setHistoryOps] = useState<Array<1 | -1>>([]);
  const [countedUpTo, setCountedUpTo] = useState<number>(0);
  const [liveCalc, setLiveCalc] = useState<string | null>(null);
  const [animating, setAnimating] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const jarGroupRef = useRef<SVGGElement | null>(null);
  const lidGroupRef = useRef<SVGGElement | null>(null);
  const labelGroupRef = useRef<SVGGElement | null>(null);
  const arrowPathRef = useRef<SVGPathElement | null>(null);
  const arrowHeadRef = useRef<SVGPolygonElement | null>(null);
  const countBadgeRef = useRef<SVGGElement | null>(null);
  const fallingCubeRef = useRef<SVGGElement | null>(null);
  const floatingCubeRef = useRef<SVGGElement | null>(null);
  const prevStepRef = useRef<number>(stepIndex);

  const generated = useMemo(() => {
    if (visualState === 'count' && historyOps.length === 0) {
      return {
        code: '# Counting what is inside the jar:\n3',
        output: '3 sugar cubes counted',
        highlightToken: '3',
      };
    }
    if (visualState === 'label' && historyOps.length === 0) {
      return {
        code: `# Connecting a readable label to the value:\nsugar_cubes  →  ${cubeCount}`,
        output: `sugar_cubes points to ${cubeCount}`,
        highlightToken: 'sugar_cubes',
      };
    }
    if (visualState === 'bind' && historyOps.length === 0) {
      return {
        code: `sugar_cubes = ${cubeCount}`,
        output: `Name sugar_cubes bound to value ${cubeCount}`,
        highlightToken: '=',
      };
    }
    if (visualState === 'check' && historyOps.length === 0) {
      return {
        code: `sugar_cubes = ${cubeCount}`,
        output: `Tap the value (${cubeCount}) in the instruction`,
        highlightToken: String(cubeCount),
      };
    }

    const lines: string[] = ['sugar_cubes = 3'];
    const recentOps = historyOps.slice(-6);
    if (historyOps.length > 6) {
      lines.push(`# ... ${historyOps.length - 6} earlier adjustment(s)`);
      const netBefore = historyOps.slice(0, -6).reduce<number>((a, b) => a + b, 3);
      lines[0] = `sugar_cubes = ${netBefore}`;
    }
    for (const op of recentOps) {
      lines.push(op === 1 ? 'sugar_cubes = sugar_cubes + 1' : 'sugar_cubes = sugar_cubes - 1');
    }
    if (visualState === 'run' || recentOps.length > 0) {
      lines.push('print(sugar_cubes)');
    }
    return {
      code: lines.join('\n'),
      output: String(cubeCount),
      highlightToken: recentOps.length > 0
        ? (recentOps[recentOps.length - 1] === 1 ? 'sugar_cubes + 1' : 'sugar_cubes - 1')
        : 'print(sugar_cubes)',
    };
  }, [cubeCount, historyOps, visualState]);

  useEffect(() => {
    onSnapshot({
      cubeCount,
      code: generated.code,
      output: generated.output,
      liveCalc,
      highlightToken: generated.highlightToken,
      checkQuestion: `Can you tap the value in sugar_cubes = ${cubeCount}?`,
    });
  }, [cubeCount, generated, liveCalc, onSnapshot]);

  useLayoutEffect(() => {
    if (!rootRef.current) return;
    const ctx = gsap.context(() => {
      const dur = (d: number) => (reducedMotion ? 0 : d / speed);
      const showLabel = visualState !== 'count';
      const showArrow = visualState !== 'count';

      if (labelGroupRef.current) {
        if (showLabel) {
          gsap.fromTo(
            labelGroupRef.current,
            { opacity: 0, x: -24, scale: 0.92, transformOrigin: 'right center' },
            { opacity: 1, x: 0, scale: 1, duration: dur(0.55), ease: 'back.out(1.4)' }
          );
        } else {
          gsap.to(labelGroupRef.current, { opacity: 0, x: -16, duration: dur(0.25) });
        }
      }

      if (arrowPathRef.current && arrowHeadRef.current) {
        const len = 260;
        if (showArrow) {
          gsap.set(arrowPathRef.current, { strokeDasharray: len, strokeDashoffset: reducedMotion ? 0 : len });
          gsap.to(arrowPathRef.current, { strokeDashoffset: 0, duration: dur(0.55), delay: dur(0.15), ease: 'power2.out' });
          gsap.fromTo(arrowHeadRef.current, { opacity: 0 }, { opacity: 1, duration: dur(0.2), delay: dur(0.6) });
        } else {
          gsap.set(arrowPathRef.current, { strokeDasharray: len, strokeDashoffset: len });
          gsap.set(arrowHeadRef.current, { opacity: 0 });
        }
      }

      if (countBadgeRef.current) {
        gsap.fromTo(
          countBadgeRef.current,
          { scale: reducedMotion ? 1 : 0.92, y: reducedMotion ? 0 : 6, transformOrigin: '81px 52px' },
          { scale: 1, y: 0, duration: dur(0.38), ease: 'back.out(1.4)' }
        );
      }

      if (visualState === 'count') {
        const cubes = rootRef.current?.querySelectorAll('.sugar-cube-bounce');
        if (cubes && cubes.length > 0 && !reducedMotion) {
          setCountedUpTo(0);
          const tl = gsap.timeline();
          cubes.forEach((el, idx) => {
            tl.to(el, {
              y: -12,
              scale: 1.09,
              transformOrigin: '20px 20px',
              duration: 0.22 / speed,
              ease: 'power2.out',
              onStart: () => setCountedUpTo(idx + 1),
            }).to(el, {
              y: 0,
              scale: 1,
              duration: 0.28 / speed,
              ease: 'bounce.out',
            }, '+=0.08');
          });
        } else {
          setCountedUpTo(cubeCount);
        }
      } else {
        setCountedUpTo(cubeCount);
      }

      if (visualState === 'experiment' && prevStepRef.current !== stepIndex && !reducedMotion && lidGroupRef.current) {
        gsap.fromTo(
          lidGroupRef.current,
          { y: 0 },
          { y: -12, duration: 0.22 / speed, yoyo: true, repeat: 1, ease: 'power2.inOut' }
        );
      }
      prevStepRef.current = stepIndex;
    }, rootRef);

    return () => ctx.revert();
  }, [visualState, stepIndex, reducedMotion, speed, replayNonce]);

  const handleAddCube = () => {
    if (animating || cubeCount >= CUBE_SLOTS.length) return;
    const prev = cubeCount;
    const next = prev + 1;
    const target = CUBE_SLOTS[prev];
    onSound?.('click');
    setLiveCalc(`${prev} + 1  →  ${next}`);

    if (reducedMotion || !lidGroupRef.current || !fallingCubeRef.current || !jarGroupRef.current) {
      setCubeCount(next);
      setHistoryOps((ops) => [...ops, 1]);
      onSound?.('success');
      return;
    }

    setAnimating(true);
    const tl = gsap.timeline({
      onComplete: () => {
        setCubeCount(next);
        setHistoryOps((ops) => [...ops, 1]);
        setAnimating(false);
        onSound?.('success');
        if (countBadgeRef.current) {
          gsap.fromTo(
            countBadgeRef.current,
            { scale: 1.24, transformOrigin: 'center' },
            { scale: 1, duration: 0.32 / speed, ease: 'back.out(2)' }
          );
        }
      },
    });

    tl.set(fallingCubeRef.current, {
      opacity: 1,
      x: 230,
      y: 20,
      rotation: -16,
      scaleX: 1,
      scaleY: 1,
      transformOrigin: 'center center',
    });

    tl.to(lidGroupRef.current, {
      y: -36,
      x: 18,
      rotation: 9,
      transformOrigin: 'right center',
      duration: 0.24 / speed,
      ease: 'power2.out',
    });

    tl.to(fallingCubeRef.current, {
      x: target.x,
      y: target.y,
      rotation: target.rot,
      duration: 0.44 / speed,
      ease: 'power2.in',
    }, '-=0.06');

    tl.to(fallingCubeRef.current, {
      scaleX: 1.18,
      scaleY: 0.8,
      y: target.y + 4,
      duration: 0.08 / speed,
      ease: 'power1.out',
    });
    tl.to(jarGroupRef.current, {
      y: 3,
      duration: 0.07 / speed,
      yoyo: true,
      repeat: 1,
      ease: 'power1.inOut',
    }, '<');
    tl.to(fallingCubeRef.current, {
      scaleX: 1,
      scaleY: 1,
      y: target.y,
      duration: 0.22 / speed,
      ease: 'bounce.out',
    });

    tl.to(lidGroupRef.current, {
      y: 0,
      x: 0,
      rotation: 0,
      duration: 0.24 / speed,
      ease: 'power2.inOut',
    }, '-=0.1');
    tl.set(fallingCubeRef.current, { opacity: 0 });
  };

  const handleRemoveCube = () => {
    if (animating || cubeCount <= 0) return;
    const prev = cubeCount;
    const next = prev - 1;
    const removedSlot = CUBE_SLOTS[next];
    onSound?.('click');
    setLiveCalc(`${prev} - 1  →  ${next}`);

    if (reducedMotion || !lidGroupRef.current || !floatingCubeRef.current) {
      setCubeCount(next);
      setHistoryOps((ops) => [...ops, -1]);
      return;
    }

    setAnimating(true);
    setCubeCount(next);
    const tl = gsap.timeline({
      onComplete: () => {
        setHistoryOps((ops) => [...ops, -1]);
        setAnimating(false);
        if (countBadgeRef.current) {
          gsap.fromTo(
            countBadgeRef.current,
            { scale: 0.86, transformOrigin: 'center' },
            { scale: 1, duration: 0.28 / speed, ease: 'back.out(2)' }
          );
        }
      },
    });

    tl.set(floatingCubeRef.current, {
      opacity: 1,
      x: removedSlot.x,
      y: removedSlot.y,
      rotation: removedSlot.rot,
      scale: 1,
      transformOrigin: 'center center',
    });
    tl.to(lidGroupRef.current, {
      y: -36,
      x: -16,
      rotation: -8,
      transformOrigin: 'left center',
      duration: 0.22 / speed,
      ease: 'power2.out',
    });
    tl.to(floatingCubeRef.current, {
      x: 230,
      y: 16,
      rotation: 18,
      opacity: 0,
      scale: 0.82,
      duration: 0.44 / speed,
      ease: 'power2.inOut',
    }, '-=0.06');
    tl.to(lidGroupRef.current, {
      y: 0,
      x: 0,
      rotation: 0,
      duration: 0.24 / speed,
      ease: 'power2.inOut',
    }, '-=0.14');
  };

  const handleReset = () => {
    if (animating) return;
    setCubeCount(3);
    setHistoryOps([]);
    setLiveCalc(null);
    setCountedUpTo(3);
    onSound?.('click');
  };

  const nameActive = highlightPart === 'name' || visualState === 'label';
  const opActive = highlightPart === 'op' || visualState === 'bind';
  const valueActive = highlightPart === 'value' || visualState === 'count' || visualState === 'check';

  return (
    <div ref={rootRef} className="flex flex-col h-full justify-between select-none">
      <div className="relative flex-1 flex items-center justify-center min-h-[250px] sm:min-h-[300px]">
        <svg
          viewBox="0 0 600 375"
          className="w-full h-full max-h-[410px]"
          role="img"
          aria-label={`Interactive glass jar holding ${cubeCount} sugar cubes labeled sugar_cubes`}
        >
          <defs>
            <linearGradient id="sj-table" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EFE9DF" />
              <stop offset="100%" stopColor="#E5DDD0" />
            </linearGradient>
            <linearGradient id="sj-glass" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
              <stop offset="22%" stopColor="#E0F2FE" stopOpacity="0.22" />
              <stop offset="70%" stopColor="#F8FAFC" stopOpacity="0.16" />
              <stop offset="92%" stopColor="#BAE6FD" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.6" />
            </linearGradient>
            <linearGradient id="sj-wood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D6A56E" />
              <stop offset="55%" stopColor="#B88248" />
              <stop offset="100%" stopColor="#8F5F30" />
            </linearGradient>
            <linearGradient id="sj-cube-top" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#F5F0E6" />
            </linearGradient>
            <linearGradient id="sj-cube-side" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FAF6EE" />
              <stop offset="100%" stopColor="#E7DEC9" />
            </linearGradient>
            <radialGradient id="sj-shadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#1C1917" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#1C1917" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect x="0" y="318" width="600" height="57" fill="url(#sj-table)" />
          <line x1="0" y1="318" x2="600" y2="318" stroke="#DDD4C6" strokeWidth="1.5" />

          <circle cx="118" cy="140" r="3" fill="#B45309" opacity="0.22" />
          <circle cx="385" cy="96" r="2.5" fill="#0284C7" opacity="0.28" />
          <circle cx="496" cy="242" r="3" fill="#15803D" opacity="0.18" />

          <ellipse cx="250" cy="326" rx="108" ry="12" fill="url(#sj-shadow)" />

          <g ref={jarGroupRef}>
            <ellipse cx="250" cy="126" rx="76" ry="11" fill="#E0F2FE" fillOpacity="0.45" stroke="#94A3B8" strokeWidth="1.5" />
            <path
              d="M174 126 L160 156 Q152 174 152 198 L152 296 Q152 324 184 324 L316 324 Q348 324 348 296 L348 198 Q348 174 340 156 L326 126 Z"
              fill="#FFFFFF"
              fillOpacity="0.62"
            />

            {CUBE_SLOTS.slice(0, cubeCount).map((slot, idx) => {
              const isHighlighted = visualState === 'count' && countedUpTo === idx + 1;
              return (
                <g key={idx} transform={`translate(${slot.x}, ${slot.y}) rotate(${slot.rot})`}>
                  <g className="sugar-cube-bounce">
                    <rect x="2" y={CUBE_SIZE - 4} width={CUBE_SIZE - 4} height="7" rx="3" fill="#B6AA94" opacity="0.32" />
                    <rect
                      x="0"
                      y="6"
                      width={CUBE_SIZE}
                      height={CUBE_SIZE - 6}
                      rx="6"
                      fill="url(#sj-cube-side)"
                      stroke={isHighlighted || valueActive ? '#B45309' : '#D6CBB8'}
                      strokeWidth={isHighlighted ? 2.5 : 1.4}
                    />
                    <path
                      d={`M4 6 L${CUBE_SIZE - 4} 6 L${CUBE_SIZE - 8} 0 L8 0 Z`}
                      fill="url(#sj-cube-top)"
                      stroke={isHighlighted ? '#B45309' : '#DDD4C3'}
                      strokeWidth="1"
                    />
                    <circle cx="11" cy="17" r="1.4" fill="#FFFFFF" opacity="0.95" />
                    <circle cx="28" cy="24" r="1.2" fill="#FFFFFF" opacity="0.9" />
                    <circle cx="19" cy="31" r="1.3" fill="#D6CBB8" opacity="0.7" />
                    {visualState === 'count' && countedUpTo >= idx + 1 && (
                      <g transform="translate(20, 23)">
                        <circle r="9.5" fill={isHighlighted ? '#B45309' : '#FEF3C7'} stroke="#B45309" strokeWidth="1.2" />
                        <text
                          y="3.5"
                          textAnchor="middle"
                          className="font-mono"
                          fontSize="10.5"
                          fontWeight="700"
                          fill={isHighlighted ? '#FFFFFF' : '#92400E'}
                        >
                          {idx + 1}
                        </text>
                      </g>
                    )}
                  </g>
                </g>
              );
            })}

            <g ref={fallingCubeRef} opacity="0">
              <rect x="0" y="6" width={CUBE_SIZE} height={CUBE_SIZE - 6} rx="6" fill="url(#sj-cube-side)" stroke="#B45309" strokeWidth="2" />
              <path d={`M4 6 L${CUBE_SIZE - 4} 6 L${CUBE_SIZE - 8} 0 L8 0 Z`} fill="url(#sj-cube-top)" stroke="#B45309" strokeWidth="1" />
              <circle cx="12" cy="18" r="1.6" fill="#FFFFFF" />
              <circle cx="28" cy="24" r="1.5" fill="#FFFFFF" />
            </g>

            <g ref={floatingCubeRef} opacity="0">
              <rect x="0" y="6" width={CUBE_SIZE} height={CUBE_SIZE - 6} rx="6" fill="url(#sj-cube-side)" stroke="#BE123C" strokeWidth="2" />
              <path d={`M4 6 L${CUBE_SIZE - 4} 6 L${CUBE_SIZE - 8} 0 L8 0 Z`} fill="url(#sj-cube-top)" stroke="#BE123C" strokeWidth="1" />
            </g>

            {cubeCount === 0 && (
              <text x="250" y="255" textAnchor="middle" fontSize="13" fill="#78716C" fontWeight="600">
                Empty jar (0)
              </text>
            )}

            <path
              d="M174 126 L160 156 Q152 174 152 198 L152 296 Q152 324 184 324 L316 324 Q348 324 348 296 L348 198 Q348 174 340 156 L326 126 Z"
              fill="url(#sj-glass)"
              stroke="#64748B"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M164 307 Q250 321 336 307" fill="none" stroke="#94A3B8" strokeWidth="2" opacity="0.55" />
            <path d="M172 162 Q165 182 165 204 L165 282" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.72" />
            <path d="M179 166 L178 212" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />
            <path d="M332 166 Q336 184 336 210 L336 276" fill="none" stroke="#BAE6FD" strokeWidth="4" strokeLinecap="round" opacity="0.58" />

            <rect x="172" y="114" width="156" height="14" rx="5" fill="#E2E8F0" fillOpacity="0.85" stroke="#64748B" strokeWidth="2" />

            <g ref={lidGroupRef}>
              <rect x="163" y="88" width="174" height="30" rx="8" fill="url(#sj-wood)" stroke="#6B421D" strokeWidth="2" />
              <line x1="176" y1="98" x2="324" y2="98" stroke="#E5BE90" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
              <line x1="184" y1="108" x2="310" y2="108" stroke="#7A4C22" strokeWidth="1.2" strokeLinecap="round" opacity="0.45" />
              <rect x="228" y="75" width="44" height="14" rx="5" fill="#A67038" stroke="#6B421D" strokeWidth="1.8" />
            </g>
          </g>

          <g ref={labelGroupRef} opacity={visualState === 'count' ? 0 : 1} filter={undefined}>
            <rect
              x="22"
              y="188"
              width="126"
              height="48"
              rx="8"
              fill={nameActive ? '#FEF3C7' : '#FFFFFF'}
              stroke={nameActive ? '#B45309' : '#D6CFC2'}
              strokeWidth={nameActive ? 2.5 : 1.5}
            />
            <text x="85" y="206" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#78716C" letterSpacing="0.06em">
              LABEL (NAME)
            </text>
            <text
              x="85"
              y="225"
              textAnchor="middle"
              className="font-mono"
              fontSize="13.5"
              fontWeight="700"
              fill={nameActive ? '#92400E' : '#1C1917'}
            >
              sugar_cubes
            </text>
          </g>

          <path
            ref={arrowPathRef}
            d="M148 212 C180 212 180 156 384 156"
            fill="none"
            stroke={opActive ? '#B45309' : '#78716C'}
            strokeWidth={opActive ? 3.2 : 2.2}
            strokeLinecap="round"
            opacity={visualState === 'count' ? 0 : 0.85}
          />
          <polygon
            ref={arrowHeadRef}
            points="382,150 396,156 382,162"
            fill={opActive ? '#B45309' : '#78716C'}
            opacity={visualState === 'count' ? 0 : 1}
          />

          <g transform="translate(402, 118)">
            <g ref={countBadgeRef}>
              <rect
                x="0"
                y="0"
                width="162"
                height="104"
                rx="14"
                fill={valueActive ? '#FFFBEB' : '#FFFFFF'}
                stroke={valueActive ? '#B45309' : '#D6CFC2'}
                strokeWidth={valueActive ? 2.6 : 1.5}
              />
              <text x="81" y="24" textAnchor="middle" fontSize="10" fontWeight="700" fill="#78716C" letterSpacing="0.06em">
                {visualState === 'count' ? 'COUNTED SO FAR' : 'VALUE'}
              </text>
              <text
                x="81"
                y="72"
                textAnchor="middle"
                className="font-mono"
                fontSize="48"
                fontWeight="700"
                fill={valueActive ? '#B45309' : '#1C1917'}
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {visualState === 'count' ? countedUpTo : cubeCount}
              </text>
              <text x="81" y="92" textAnchor="middle" fontSize="11" fontWeight="500" fill="#57534E">
                {(visualState === 'count' ? countedUpTo : cubeCount) === 1 ? 'sugar cube' : 'sugar cubes'}
              </text>
            </g>
          </g>

          {liveCalc && (
            <g transform="translate(402, 236)">
              <rect x="0" y="0" width="162" height="44" rx="10" fill="#0F172A" />
              <text x="81" y="16" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#94A3B8" letterSpacing="0.06em">
                RIGHT SIDE SOLVED FIRST
              </text>
              <text x="81" y="34" textAnchor="middle" className="font-mono" fontSize="13.5" fontWeight="700" fill="#FCD34D">
                {liveCalc}
              </text>
            </g>
          )}

          <g transform="translate(152, 333)">
            <rect x="0" y="0" width="296" height="30" rx="8" fill="#0F172A" />
            <text x="148" y="20" textAnchor="middle" className="font-mono" fontSize="14.5" fontWeight="600" fill="#F8FAFC">
              <tspan fill={nameActive ? '#FCD34D' : '#F8FAFC'}>sugar_cubes</tspan>
              <tspan fill={opActive ? '#38BDF8' : '#CBD5E1'}> = </tspan>
              <tspan fill={valueActive ? '#86EFAC' : '#FCD34D'}>{cubeCount}</tspan>
            </text>
          </g>
        </svg>
      </div>

      <div className="px-4 py-3 border-t border-[#E7E2D9] bg-[#FCFBF8] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRemoveCube}
            disabled={animating || cubeCount <= 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E7E2D9] bg-white hover:bg-[#F3EEE6] disabled:opacity-40 text-xs font-semibold text-[#1C1917] cursor-pointer transition-colors"
          >
            <Minus className="w-3.5 h-3.5 text-[#BE123C]" />
            Remove a cube
          </button>
          <button
            type="button"
            onClick={handleAddCube}
            disabled={animating || cubeCount >= CUBE_SLOTS.length}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#B45309] hover:bg-[#92400E] disabled:opacity-40 text-xs font-semibold text-white cursor-pointer transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Add a cube
          </button>
          <button
            type="button"
            onClick={handleReset}
            disabled={animating || (cubeCount === 3 && historyOps.length === 0)}
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-[#E7E2D9] bg-white hover:bg-[#F3EEE6] disabled:opacity-40 text-xs font-medium text-[#57534E] cursor-pointer"
            title="Reset jar back to 3 cubes"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#57534E]">
          <Sparkles className="w-3.5 h-3.5 text-[#B45309]" />
          <span className="font-mono text-[#1C1917]" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {cubeCount}/{CUBE_SLOTS.length} cubes
          </span>
          <span>·</span>
          <span>Same name, live value</span>
        </div>
      </div>
    </div>
  );
};
