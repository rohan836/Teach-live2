import React from 'react';
import { LessonDefinition, MiniProjectState } from '../types';

interface VisualStageProps {
  lesson: LessonDefinition;
  stepIdx: number;
  projectState: MiniProjectState;
  altPipeline?: boolean;
}

export const VisualStage: React.FC<VisualStageProps> = ({
  lesson,
  stepIdx,
  projectState,
  altPipeline = false,
}) => {
  const kind = altPipeline && lesson.miniProject.altStageKind
    ? lesson.miniProject.altStageKind
    : lesson.miniProject.stageKind;

  // Chai safety evaluation
  const waterIdx = projectState.chaiOrder.indexOf('water');
  const stoveIdx = projectState.chaiOrder.indexOf('stove');
  const teaIdx = projectState.chaiOrder.indexOf('tea');
  const strainIdx = projectState.chaiOrder.indexOf('strain');
  const dryPanWarning = stoveIdx !== -1 && (waterIdx === -1 || stoveIdx < waterIdx);
  const chaiReady = waterIdx !== -1 && stoveIdx !== -1 && waterIdx < stoveIdx && teaIdx > stoveIdx && strainIdx > teaIdx;

  const billExact = projectState.billFriends > 0 ? (projectState.billTotal / projectState.billFriends).toFixed(2) : 'ERR';
  const billWhole = projectState.billFriends > 0 ? Math.floor(projectState.billTotal / projectState.billFriends) : 0;
  const billRem = projectState.billFriends > 0 ? projectState.billTotal % projectState.billFriends : 0;

  const gateTall = projectState.gateHeight >= 120;
  const gateOpen = gateTall && (projectState.gateAge >= 12 || projectState.gateHasPass);

  const gradeInfo = (() => {
    const s = projectState.gradeScore;
    if (s >= 90) return { label: 'A+ Distinction', branch: 0, color: '#15803D' };
    if (s >= 75) return { label: 'A First Class', branch: 1, color: '#0284C7' };
    if (s >= 50) return { label: 'B Pass', branch: 2, color: '#B45309' };
    return { label: 'Retry', branch: 3, color: '#BE123C' };
  })();

  const loopNumbers: number[] = [];
  if (projectState.loopStep !== 0) {
    if (projectState.loopStep > 0) {
      for (let v = projectState.loopStart; v < projectState.loopStop && loopNumbers.length < 10; v += projectState.loopStep) {
        loopNumbers.push(v);
      }
    } else {
      for (let v = projectState.loopStart; v > projectState.loopStop && loopNumbers.length < 10; v += projectState.loopStep) {
        loopNumbers.push(v);
      }
    }
  }

  return (
    <div className="w-full rounded-xl border border-[#E7E2D9] bg-white overflow-hidden">
      <div className="px-4 py-2 border-b border-[#E7E2D9] bg-[#FCFBF8] flex items-center justify-between text-[11px]">
        <span className="font-semibold text-[#B45309]">Conceptual Visual Stage</span>
        <span className="text-[#57534E] font-mono tabular-nums">
          Step {stepIdx + 1} / {lesson.visualSteps.length}
        </span>
      </div>

      <div className="p-4 bg-[#FAF7F2]/60">
        {kind === 'pipeline' && (
          <svg viewBox="0 0 600 220" className="w-full h-auto max-h-[260px]" role="img" aria-label="Python execution pipeline">
            {[
              { x: 20, title: 'Source', sub: '.py text', col: '#1C1917' },
              { x: 162, title: 'Lexer', sub: 'tokens', col: '#B45309' },
              { x: 304, title: 'Parser', sub: 'syntax tree', col: '#0284C7' },
              { x: 446, title: 'PVM', sub: 'bytecode run', col: '#15803D' },
            ].map((box, i) => {
              const active = i <= stepIdx;
              return (
                <g key={box.title}>
                  <rect
                    x={box.x}
                    y={64}
                    width={132}
                    height={92}
                    rx={14}
                    fill={active ? '#FFFFFF' : '#F3EEE6'}
                    stroke={active ? box.col : '#D6CFC3'}
                    strokeWidth={active ? 2.5 : 1.5}
                  />
                  <text x={box.x + 66} y={102} textAnchor="middle" fill={active ? box.col : '#78716C'} fontSize="15" fontWeight="700">
                    {box.title}
                  </text>
                  <text x={box.x + 66} y={126} textAnchor="middle" fill="#57534E" fontSize="12" fontFamily="JetBrains Mono">
                    {box.sub}
                  </text>
                  {i < 3 && (
                    <g>
                      <line x1={box.x + 132} y1={110} x2={box.x + 144} y2={110} stroke={active ? '#B45309' : '#CBD5E1'} strokeWidth={2.5} />
                      <polygon points={`${box.x + 142},104 ${box.x + 152},110 ${box.x + 142},116`} fill={active ? '#B45309' : '#CBD5E1'} />
                    </g>
                  )}
                </g>
              );
            })}
            <text x={300} y={194} textAnchor="middle" fill="#57534E" fontSize="12.5">
              {lesson.visualSteps[stepIdx]?.caption}
            </text>
          </svg>
        )}

        {kind === 'chai' && (
          <svg viewBox="0 0 600 245" className="w-full h-auto max-h-[260px]" role="img" aria-label="Masala Chai Order Simulator">
            {/* Stove base */}
            <rect x={165} y={175} width={270} height={24} rx={8} fill="#1E293B" />
            <rect x={235} y={165} width={130} height={12} rx={4} fill="#334155" />

            {/* Gas flame when stove is placed */}
            {stoveIdx !== -1 && (
              <g>
                {[255, 280, 305, 330, 355].map((fx, i) => (
                  <path
                    key={fx}
                    className="anim-flame"
                    style={{ animationDelay: `${i * 0.08}s` }}
                    d={`M ${fx} 165 Q ${fx - 6} 145 ${fx} 135 Q ${fx + 6} 145 ${fx} 165 Z`}
                    fill={dryPanWarning ? '#E11D48' : '#EA580C'}
                  />
                ))}
              </g>
            )}

            {/* Pan */}
            <rect x={210} y={88} width={180} height={54} rx={12} fill="#475569" stroke="#1E293B" strokeWidth={3} />
            <rect x={390} y={98} width={85} height={14} rx={6} fill="#334155" />

            {/* Liquid inside pan */}
            {waterIdx !== -1 && (
              <rect
                x={216}
                y={104}
                width={168}
                height={33}
                rx={6}
                fill={teaIdx !== -1 ? '#B45309' : '#BAE6FD'}
              />
            )}

            {/* Tea leaves */}
            {teaIdx !== -1 && (
              <g>
                {[240, 270, 298, 325, 355].map((lx) => (
                  <circle key={lx} cx={lx} cy={120} r={3.5} fill="#451A03" />
                ))}
              </g>
            )}

            {/* Dry-pan smoke warning */}
            {dryPanWarning && (
              <g>
                {[260, 300, 340].map((sx, i) => (
                  <circle
                    key={sx}
                    className="anim-smoke"
                    style={{ animationDelay: `${i * 0.35}s` }}
                    cx={sx}
                    cy={82}
                    r={16}
                    fill="#94A3B8"
                  />
                ))}
                <rect x={155} y={14} width={290} height={32} rx={8} fill="#FFE4E6" stroke="#BE123C" strokeWidth={1.5} />
                <text x={300} y={35} textAnchor="middle" fill="#BE123C" fontSize="12.5" fontWeight="700">
                  Dry pan smoke! Add water before stove ON.
                </text>
              </g>
            )}

            {/* Steam when valid & simmering */}
            {!dryPanWarning && waterIdx !== -1 && stoveIdx !== -1 && (
              <g>
                {[255, 300, 345].map((sx, i) => (
                  <path
                    key={sx}
                    className="anim-steam"
                    style={{ animationDelay: `${i * 0.4}s` }}
                    d={`M ${sx} 80 Q ${sx - 8} 66 ${sx} 52`}
                    fill="none"
                    stroke="#A8A29E"
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                ))}
              </g>
            )}

            {/* Ready Cup */}
            {chaiReady && (
              <g className="anim-drop">
                <rect x={490} y={132} width={52} height={46} rx={10} fill="#FFFFFF" stroke="#B45309" strokeWidth={2.5} />
                <rect x={496} y={139} width={40} height={10} rx={3} fill="#B45309" />
                <path d="M 542 144 Q 558 144 558 156 Q 558 168 542 168" fill="none" stroke="#B45309" strokeWidth={3} />
                <text x={516} y={196} textAnchor="middle" fill="#15803D" fontSize="11.5" fontWeight="700">Ready!</text>
              </g>
            )}

            <text x={300} y={226} textAnchor="middle" fill={dryPanWarning ? '#BE123C' : chaiReady ? '#15803D' : '#57534E'} fontSize="12.5" fontWeight="600">
              {dryPanWarning
                ? 'Logic error: the stove ran first on an empty pan.'
                : chaiReady
                  ? 'Safe sequence! Steaming Masala Chai is ready.'
                  : 'Add steps in order from the Mini-Project panel.'}
            </text>
          </svg>
        )}

        {kind === 'ticket' && (
          <svg viewBox="0 0 600 220" className="w-full h-auto max-h-[250px]" role="img" aria-label="Movie ticket output">
            <rect x={85} y={32} width={430} height={156} rx={16} fill="#FFFFFF" stroke="#1C1917" strokeWidth={2} />
            <line x1={390} y1={32} x2={390} y2={188} stroke="#B45309" strokeWidth={2} strokeDasharray="6 6" />
            <circle cx={390} cy={32} r={10} fill="#FAF7F2" stroke="#1C1917" strokeWidth={2} />
            <circle cx={390} cy={188} r={10} fill="#FAF7F2" stroke="#1C1917" strokeWidth={2} />
            <text x={115} y={66} fill="#B45309" fontSize="11.5" fontWeight="700" fontFamily="JetBrains Mono">
              STARLIGHT CINEMAS · OUTPUT
            </text>
            <text x={115} y={102} fill="#1C1917" fontSize="22" fontWeight="700" fontFamily="Fraunces">
              {projectState.ticketMovie || 'Monsoon Tales'}
            </text>
            <text x={115} y={136} fill="#57534E" fontSize="13.5" fontFamily="JetBrains Mono">
              Seat : {projectState.ticketSeat || 'B7'}
            </text>
            <text x={115} y={160} fill="#15803D" fontSize="14" fontWeight="600" fontFamily="JetBrains Mono">
              Price: ₹{projectState.ticketPrice}
            </text>
            <text x={452} y={96} textAnchor="middle" fill="#1C1917" fontSize="12" fontWeight="700">ADMIT 1</text>
            <text x={452} y={122} textAnchor="middle" fill="#B45309" fontSize="22" fontWeight="700" fontFamily="JetBrains Mono">
              {projectState.ticketSeat || 'B7'}
            </text>
            <text x={452} y={152} textAnchor="middle" fill="#57534E" fontSize="11">Enjoy the show!</text>
          </svg>
        )}

        {kind === 'boxes' && (
          <svg viewBox="0 0 600 225" className="w-full h-auto max-h-[250px]" role="img" aria-label="Variable labeled boxes">
            {[
              { label: 'name', val: `"${projectState.badgeName}"`, type: 'str', x: 35, col: '#B45309' },
              { label: 'age', val: String(projectState.badgeAge), type: 'int', x: 222, col: '#15803D' },
              { label: 'city', val: `"${projectState.badgeCity}"`, type: 'str', x: 409, col: '#0284C7' },
            ].map((b) => (
              <g key={b.label}>
                <rect x={b.x} y={62} width={156} height={106} rx={12} fill="#FFFFFF" stroke={b.col} strokeWidth={2.2} />
                <rect x={b.x + 14} y={44} width={78} height={24} rx={6} fill={b.col} />
                <text x={b.x + 53} y={60} textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono">
                  {b.label}
                </text>
                <text x={b.x + 78} y={118} textAnchor="middle" fill="#1C1917" fontSize="17" fontWeight="700" fontFamily="JetBrains Mono">
                  {b.val.slice(0, 12)}
                </text>
                <text x={b.x + 78} y={148} textAnchor="middle" fill="#57534E" fontSize="11.5" fontFamily="JetBrains Mono">
                  type: {b.type}
                </text>
              </g>
            ))}
            <text x={300} y={200} textAnchor="middle" fill="#57534E" fontSize="12.5">
              Each variable label sticks onto a value stored inside computer memory (RAM).
            </text>
          </svg>
        )}

        {kind === 'typeTags' && (
          <svg viewBox="0 0 600 225" className="w-full h-auto max-h-[250px]" role="img" aria-label="Grocery type tags">
            {[
              { id: 'apples', val: '6', actual: 'int', x: 24 },
              { id: 'milk', val: '54.5', actual: 'float', x: 166 },
              { id: 'label', val: '"Chai ₹"', actual: 'str', x: 308 },
              { id: 'fresh', val: 'True', actual: 'bool', x: 450 },
            ].map((item) => {
              const guess = projectState.groceryGuess[item.id];
              const right = guess === item.actual;
              const col = !guess ? '#D6CFC3' : right ? '#15803D' : '#BE123C';
              return (
                <g key={item.id}>
                  <rect x={item.x} y={48} width={126} height={122} rx={12} fill="#FFFFFF" stroke={col} strokeWidth={2.2} />
                  <text x={item.x + 63} y={88} textAnchor="middle" fill="#1C1917" fontSize="17" fontWeight="700" fontFamily="JetBrains Mono">
                    {item.val}
                  </text>
                  <line x1={item.x + 16} y1={108} x2={item.x + 110} y2={108} stroke="#E7E2D9" strokeWidth={1.5} />
                  <text x={item.x + 63} y={134} textAnchor="middle" fill={col === '#D6CFC3' ? '#78716C' : col} fontSize="12.5" fontWeight="700" fontFamily="JetBrains Mono">
                    {guess ? `Guess: ${guess}` : 'Pick type →'}
                  </text>
                  <text x={item.x + 63} y={156} textAnchor="middle" fill="#57534E" fontSize="11">
                    {guess ? (right ? 'Matches type()' : `Actual: ${item.actual}`) : 'type() waiting'}
                  </text>
                </g>
              );
            })}
            <text x={300} y={202} textAnchor="middle" fill="#57534E" fontSize="12.5">
              Same characters inside quotes become text (str) instead of numbers!
            </text>
          </svg>
        )}

        {kind === 'billSplitter' && (
          <svg viewBox="0 0 600 225" className="w-full h-auto max-h-[250px]" role="img" aria-label="Canteen bill splitter">
            <rect x={210} y={20} width={180} height={54} rx={12} fill="#1C1917" />
            <text x={300} y={43} textAnchor="middle" fill="#FDE68A" fontSize="11" fontFamily="JetBrains Mono">TOTAL BILL</text>
            <text x={300} y={64} textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="700" fontFamily="JetBrains Mono">
              ₹{projectState.billTotal} ÷ {projectState.billFriends}
            </text>

            {[
              { title: 'Exact (/)', val: `₹${billExact}`, sub: 'float division', x: 32, col: '#0284C7' },
              { title: 'Whole (//)', val: `₹${billWhole}`, sub: 'each pays whole', x: 220, col: '#15803D' },
              { title: 'Leftover (%)', val: `₹${billRem}`, sub: 'remaining coin', x: 408, col: '#B45309' },
            ].map((card) => (
              <g key={card.title}>
                <line x1={300} y1={74} x2={card.x + 80} y2={106} stroke="#CBD5E1" strokeWidth={2} />
                <rect x={card.x} y={106} width={160} height={90} rx={12} fill="#FFFFFF" stroke={card.col} strokeWidth={2.2} />
                <text x={card.x + 80} y={132} textAnchor="middle" fill={card.col} fontSize="12.5" fontWeight="700" fontFamily="JetBrains Mono">
                  {card.title}
                </text>
                <text x={card.x + 80} y={162} textAnchor="middle" fill="#1C1917" fontSize="22" fontWeight="700" fontFamily="JetBrains Mono">
                  {card.val}
                </text>
                <text x={card.x + 80} y={184} textAnchor="middle" fill="#57534E" fontSize="11">
                  {card.sub}
                </text>
              </g>
            ))}
          </svg>
        )}

        {kind === 'envelope' && (
          <svg viewBox="0 0 600 220" className="w-full h-auto max-h-[250px]" role="img" aria-label="input sealed envelope">
            <rect x={32} y={62} width={150} height={92} rx={12} fill="#FEF3C7" stroke="#B45309" strokeWidth={2.2} />
            <polygon points="32,62 107,108 182,62" fill="none" stroke="#B45309" strokeWidth={2} />
            <text x={107} y={128} textAnchor="middle" fill="#1C1917" fontSize="15" fontWeight="700" fontFamily="JetBrains Mono">
              "{projectState.inputYear}"
            </text>
            <text x={107} y={146} textAnchor="middle" fill="#B45309" fontSize="11" fontFamily="JetBrains Mono">input() → str</text>

            <line x1={182} y1={108} x2={232} y2={108} stroke="#B45309" strokeWidth={2.5} />
            <rect x={232} y={76} width={120} height={64} rx={12} fill="#1C1917" />
            <text x={292} y={113} textAnchor="middle" fill="#FDE68A" fontSize="15" fontWeight="700" fontFamily="JetBrains Mono">
              int(...)
            </text>

            <line x1={352} y1={108} x2={402} y2={108} stroke="#15803D" strokeWidth={2.5} />
            <rect x={402} y={62} width={166} height={92} rx={12} fill="#DCFCE7" stroke="#15803D" strokeWidth={2.2} />
            {(() => {
              const parsed = /^\d+$/.test(projectState.inputYear.trim()) ? Number(projectState.inputYear.trim()) : null;
              return (
                <>
                  <text x={485} y={102} textAnchor="middle" fill={parsed === null ? '#BE123C' : '#15803D'} fontSize="17" fontWeight="700" fontFamily="JetBrains Mono">
                    {parsed === null ? 'ValueError' : `Age: ${2026 - parsed}`}
                  </text>
                  <text x={485} y={126} textAnchor="middle" fill="#57534E" fontSize="11.5" fontFamily="JetBrains Mono">
                    {parsed === null ? 'digits only!' : `Hi ${projectState.inputName || 'Friend'}`}
                  </text>
                </>
              );
            })()}
          </svg>
        )}

        {kind === 'gate' && (
          <svg viewBox="0 0 600 225" className="w-full h-auto max-h-[250px]" role="img" aria-label="Theme park eligibility gate">
            <rect x={38} y={40} width={175} height={58} rx={10} fill={gateTall ? '#DCFCE7' : '#FFE4E6'} stroke={gateTall ? '#15803D' : '#BE123C'} strokeWidth={2} />
            <text x={125} y={64} textAnchor="middle" fill="#1C1917" fontSize="12" fontFamily="JetBrains Mono">height &gt;= 120</text>
            <text x={125} y={84} textAnchor="middle" fill={gateTall ? '#15803D' : '#BE123C'} fontSize="14" fontWeight="700" fontFamily="JetBrains Mono">
              {gateTall ? 'True' : 'False'} ({projectState.gateHeight}cm)
            </text>

            <rect x={38} y={120} width={175} height={58} rx={10} fill={projectState.gateAge >= 12 || projectState.gateHasPass ? '#DCFCE7' : '#FFE4E6'} stroke={projectState.gateAge >= 12 || projectState.gateHasPass ? '#15803D' : '#BE123C'} strokeWidth={2} />
            <text x={125} y={144} textAnchor="middle" fill="#1C1917" fontSize="11.5" fontFamily="JetBrains Mono">age &gt;= 12 or pass</text>
            <text x={125} y={164} textAnchor="middle" fill={projectState.gateAge >= 12 || projectState.gateHasPass ? '#15803D' : '#BE123C'} fontSize="14" fontWeight="700" fontFamily="JetBrains Mono">
              {projectState.gateAge >= 12 || projectState.gateHasPass ? 'True' : 'False'}
            </text>

            <line x1={213} y1={69} x2={265} y2={108} stroke="#57534E" strokeWidth={2} />
            <line x1={213} y1={149} x2={265} y2={108} stroke="#57534E" strokeWidth={2} />

            <rect x={265} y={82} width={88} height={52} rx={26} fill="#1C1917" />
            <text x={309} y={113} textAnchor="middle" fill="#FDE68A" fontSize="15" fontWeight="700" fontFamily="JetBrains Mono">and</text>

            <line x1={353} y1={108} x2={402} y2={108} stroke={gateOpen ? '#15803D' : '#BE123C'} strokeWidth={3} />

            <rect x={402} y={56} width={162} height={106} rx={14} fill={gateOpen ? '#DCFCE7' : '#FFE4E6'} stroke={gateOpen ? '#15803D' : '#BE123C'} strokeWidth={2.5} />
            <text x={483} y={102} textAnchor="middle" fill={gateOpen ? '#15803D' : '#BE123C'} fontSize="18" fontWeight="700">
              {gateOpen ? 'GATE OPEN' : 'BLOCKED'}
            </text>
            <text x={483} y={128} textAnchor="middle" fill="#57534E" fontSize="11.5" fontFamily="JetBrains Mono">
              not blocked = {String(gateOpen)}
            </text>
          </svg>
        )}

        {kind === 'trafficLight' && (
          <svg viewBox="0 0 600 225" className="w-full h-auto max-h-[250px]" role="img" aria-label="Traffic light and grade branch">
            {projectState.lightMode === 'traffic' ? (
              <g>
                <rect x={70} y={24} width={92} height={176} rx={20} fill="#1E293B" />
                {[
                  { id: 'red', cy: 62, on: '#E11D48', off: '#4C1D24', msg: 'STOP' },
                  { id: 'yellow', cy: 112, on: '#F59E0B', off: '#453112', msg: 'SLOW' },
                  { id: 'green', cy: 162, on: '#22C55E', off: '#143823', msg: 'GO' },
                ].map((l) => {
                  const active = projectState.lightColor === l.id;
                  return (
                    <g key={l.id}>
                      <circle cx={116} cy={l.cy} r={20} fill={active ? l.on : l.off} stroke={active ? '#FFFFFF' : 'none'} strokeWidth={2} />
                      <line x1={162} y1={l.cy} x2={252} y2={l.cy} stroke={active ? l.on : '#CBD5E1'} strokeWidth={active ? 3.5 : 1.5} />
                      <rect x={252} y={l.cy - 20} width={275} height={40} rx={10} fill={active ? '#FFFFFF' : '#F3EEE6'} stroke={active ? l.on : '#D6CFC3'} strokeWidth={active ? 2.5 : 1} />
                      <text x={272} y={l.cy + 5} fill={active ? '#1C1917' : '#78716C'} fontSize="13" fontWeight={active ? '700' : '500'} fontFamily="JetBrains Mono">
                        {l.id === 'red' ? 'if light == "red":' : l.id === 'yellow' ? 'elif light == "yellow":' : 'else:'}  → {l.msg}
                      </text>
                    </g>
                  );
                })}
              </g>
            ) : (
              <g>
                <rect x={40} y={82} width={125} height={60} rx={12} fill="#1C1917" />
                <text x={102} y={106} textAnchor="middle" fill="#FDE68A" fontSize="11" fontFamily="JetBrains Mono">SCORE</text>
                <text x={102} y={128} textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="700" fontFamily="JetBrains Mono">{projectState.gradeScore}</text>
                {[
                  { y: 26, text: 'if score >= 90:   → A+ Distinction', idx: 0, col: '#15803D' },
                  { y: 74, text: 'elif score >= 75: → A First Class', idx: 1, col: '#0284C7' },
                  { y: 122, text: 'elif score >= 50: → B Pass', idx: 2, col: '#B45309' },
                  { y: 170, text: 'else:             → Retry', idx: 3, col: '#BE123C' },
                ].map((b) => {
                  const active = gradeInfo.branch === b.idx;
                  return (
                    <g key={b.text}>
                      <line x1={165} y1={112} x2={212} y2={b.y + 18} stroke={active ? b.col : '#CBD5E1'} strokeWidth={active ? 3 : 1.5} />
                      <rect x={212} y={b.y} width={348} height={36} rx={9} fill={active ? '#FFFFFF' : '#F3EEE6'} stroke={active ? b.col : '#D6CFC3'} strokeWidth={active ? 2.5 : 1} />
                      <text x={228} y={b.y + 22} fill={active ? b.col : '#78716C'} fontSize="12.5" fontWeight={active ? '700' : '500'} fontFamily="JetBrains Mono">
                        {b.text}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}
          </svg>
        )}

        {kind === 'loopTrack' && (
          <svg viewBox="0 0 600 225" className="w-full h-auto max-h-[250px]" role="img" aria-label="for loop range track">
            <text x={300} y={34} textAnchor="middle" fill="#B45309" fontSize="14" fontWeight="700" fontFamily="JetBrains Mono">
              range({projectState.loopStart}, {projectState.loopStop}, {projectState.loopStep})
            </text>
            <g>
              {loopNumbers.length === 0 ? (
                <text x={300} y={118} textAnchor="middle" fill="#BE123C" fontSize="14" fontWeight="600">
                  Empty range! Adjust start, stop, or step.
                </text>
              ) : (
                loopNumbers.map((val, i) => {
                  const spacing = Math.min(54, 520 / Math.max(loopNumbers.length, 1));
                  const startX = 300 - ((loopNumbers.length - 1) * spacing) / 2;
                  const x = startX + i * spacing;
                  const active = i === stepIdx % loopNumbers.length;
                  return (
                    <g key={`${val}-${i}`}>
                      <circle cx={x} cy={98} r={20} fill={active ? '#B45309' : '#FFFFFF'} stroke={active ? '#B45309' : '#D6CFC3'} strokeWidth={2.2} />
                      <text x={x} y={103} textAnchor="middle" fill={active ? '#FFFFFF' : '#1C1917'} fontSize="14" fontWeight="700" fontFamily="JetBrains Mono">
                        {val}
                      </text>
                      <text x={x} y={142} textAnchor="middle" fill="#57534E" fontSize="10.5" fontFamily="JetBrains Mono">
                        ×{projectState.loopTableNum}={val * projectState.loopTableNum}
                      </text>
                    </g>
                  );
                })
              )}
            </g>
            <rect x={150} y={168} width={300} height={32} rx={8} fill="#FFE4E6" stroke="#BE123C" strokeWidth={1.2} />
            <text x={300} y={189} textAnchor="middle" fill="#BE123C" fontSize="11.5" fontWeight="600" fontFamily="JetBrains Mono">
              Stop value ({projectState.loopStop}) is EXCLUDED!
            </text>
          </svg>
        )}

        {kind === 'kettleWhile' && (
          <svg viewBox="0 0 600 225" className="w-full h-auto max-h-[250px]" role="img" aria-label="while loop kettle thermostat">
            {projectState.whileMode === 'kettle' ? (
              <g>
                <rect x={180} y={76} width={160} height={96} rx={18} fill="#FFFFFF" stroke="#1E293B" strokeWidth={3} />
                <rect
                  x={186}
                  y={Math.max(82, 166 - ((projectState.kettleTemp - 20) / 80) * 80)}
                  width={148}
                  height={Math.min(84, ((projectState.kettleTemp - 20) / 80) * 80 + 4)}
                  rx={12}
                  fill={projectState.kettleTemp >= 100 ? '#DC2626' : '#38BDF8'}
                  opacity={0.75}
                />
                {projectState.kettleTemp >= 100 && [220, 260, 300].map((sx, i) => (
                  <circle key={sx} className="anim-steam" style={{ animationDelay: `${i * 0.28}s` }} cx={sx} cy={68} r={12} fill="#94A3B8" />
                ))}
                <text x={260} y={134} textAnchor="middle" fill="#1C1917" fontSize="26" fontWeight="700" fontFamily="JetBrains Mono">
                  {projectState.kettleTemp}°C
                </text>
                <rect x={378} y={84} width={186} height={80} rx={12} fill={projectState.kettleTemp < 100 ? '#FEF3C7' : '#DCFCE7'} stroke={projectState.kettleTemp < 100 ? '#B45309' : '#15803D'} strokeWidth={2} />
                <text x={471} y={114} textAnchor="middle" fill="#1C1917" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono">
                  while temp &lt; 100:
                </text>
                <text x={471} y={142} textAnchor="middle" fill={projectState.kettleTemp < 100 ? '#B45309' : '#15803D'} fontSize="13.5" fontWeight="700">
                  {projectState.kettleTemp < 100 ? 'True → Keep heating' : 'False → Auto STOP!'}
                </text>
              </g>
            ) : (
              <g>
                <text x={300} y={40} textAnchor="middle" fill="#1C1917" fontSize="14" fontWeight="700">
                  ATM PIN Retry Loop (Secret PIN: 4321 · Max 3 Tries)
                </text>
                {[0, 1, 2].map((idx) => {
                  const val = projectState.pinAttempts[idx];
                  const ok = val === '4321';
                  return (
                    <g key={idx}>
                      <rect x={76 + idx * 158} y={72} width={134} height={92} rx={12} fill={!val ? '#FFFFFF' : ok ? '#DCFCE7' : '#FFE4E6'} stroke={!val ? '#D6CFC3' : ok ? '#15803D' : '#BE123C'} strokeWidth={2.2} />
                      <text x={143 + idx * 158} y={102} textAnchor="middle" fill="#57534E" fontSize="11.5" fontFamily="JetBrains Mono">Attempt {idx + 1}</text>
                      <text x={143 + idx * 158} y={134} textAnchor="middle" fill={!val ? '#A8A29E' : ok ? '#15803D' : '#BE123C'} fontSize="17" fontWeight="700" fontFamily="JetBrains Mono">
                        {val || '----'}
                      </text>
                      <text x={143 + idx * 158} y={154} textAnchor="middle" fill="#57534E" fontSize="10.5">
                        {!val ? 'waiting' : ok ? 'break (unlocked!)' : 'wrong PIN'}
                      </text>
                    </g>
                  );
                })}
                <text x={300} y={198} textAnchor="middle" fill="#57534E" fontSize="12">
                  Correct PIN triggers break immediately—skips remaining tries.
                </text>
              </g>
            )}
          </svg>
        )}

        {kind === 'machine' && (
          <svg viewBox="0 0 600 225" className="w-full h-auto max-h-[250px]" role="img" aria-label="Reusable function vending machine">
            <rect x={28} y={74} width={160} height={80} rx={12} fill="#FEF3C7" stroke="#B45309" strokeWidth={2} />
            <text x={108} y={98} textAnchor="middle" fill="#B45309" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono">ARGUMENTS IN</text>
            <text x={108} y={120} textAnchor="middle" fill="#1C1917" fontSize="12" fontWeight="600" fontFamily="JetBrains Mono">"{projectState.vendDrink}"</text>
            <text x={108} y={140} textAnchor="middle" fill="#57534E" fontSize="11.5" fontFamily="JetBrains Mono">cups={projectState.vendCups}, sugar={projectState.vendSugar}</text>

            <line x1={188} y1={114} x2={224} y2={114} stroke="#B45309" strokeWidth={2.5} />

            <rect x={224} y={42} width={164} height={144} rx={16} fill="#1E293B" />
            <text x={306} y={76} textAnchor="middle" fill="#FDE68A" fontSize="12.5" fontWeight="700" fontFamily="JetBrains Mono">def serve_drink()</text>
            <rect x={246} y={94} width={120} height={46} rx={8} fill="#0F172A" stroke="#334155" />
            <text x={306} y={114} textAnchor="middle" fill="#7DD3FC" fontSize="11" fontFamily="JetBrains Mono">cost = cups * 20</text>
            <text x={306} y={131} textAnchor="middle" fill="#86EFAC" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono">= ₹{projectState.vendCups * 20}</text>
            <text x={306} y={168} textAnchor="middle" fill="#94A3B8" fontSize="10.5">One reusable machine</text>

            <line x1={388} y1={114} x2={424} y2={114} stroke="#15803D" strokeWidth={2.5} />

            <rect x={424} y={74} width={150} height={80} rx={12} fill="#DCFCE7" stroke="#15803D" strokeWidth={2} />
            <text x={499} y={98} textAnchor="middle" fill="#15803D" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono">SERVED OUT</text>
            <text x={499} y={120} textAnchor="middle" fill="#1C1917" fontSize="13" fontWeight="700">{projectState.vendCups}× {projectState.vendDrink}</text>
            <text x={499} y={140} textAnchor="middle" fill="#57534E" fontSize="11.5">{projectState.vendSugar} sugar · ₹{projectState.vendCups * 20}</text>
          </svg>
        )}

        {kind === 'scopeFrames' && (
          <svg viewBox="0 0 600 225" className="w-full h-auto max-h-[250px]" role="img" aria-label="Local and global scope frames">
            {/* Global frame */}
            <rect x={28} y={32} width={236} height={164} rx={14} fill="#FFFFFF" stroke="#1C1917" strokeWidth={2} />
            <text x={48} y={58} fill="#1C1917" fontSize="12.5" fontWeight="700" fontFamily="JetBrains Mono">Global Shelf (whole file)</text>
            <text x={48} y={90} fill="#57534E" fontSize="12.5" fontFamily="JetBrains Mono">bonus = {projectState.quizBonus}</text>
            <rect x={44} y={114} width={204} height={60} rx={10} fill="#DCFCE7" stroke="#15803D" strokeWidth={1.8} />
            <text x={146} y={139} textAnchor="middle" fill="#15803D" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono">
              result = {projectState.quizBase + projectState.quizBonus}
            </text>
            <text x={146} y={160} textAnchor="middle" fill="#57534E" fontSize="11">
              Badge: {projectState.quizBase + projectState.quizBonus >= 90 ? 'Gold' : projectState.quizBase + projectState.quizBonus >= 70 ? 'Silver' : 'Starter'}
            </text>

            {/* Arrow return */}
            <line x1={336} y1={144} x2={264} y2={144} stroke="#15803D" strokeWidth={2.5} />
            <text x={300} y={136} textAnchor="middle" fill="#15803D" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono">return</text>

            {/* Local frame */}
            <rect x={336} y={48} width={236} height={134} rx={14} fill="#FEF3C7" stroke="#B45309" strokeWidth={2.2} strokeDasharray="6 4" />
            <text x={356} y={76} fill="#B45309" fontSize="12.5" fontWeight="700" fontFamily="JetBrains Mono">Local Room: calc_badge()</text>
            <text x={356} y={108} fill="#1C1917" fontSize="12.5" fontFamily="JetBrains Mono">score = {projectState.quizBase}</text>
            <text x={356} y={132} fill="#1C1917" fontSize="12.5" fontFamily="JetBrains Mono">total = {projectState.quizBase + projectState.quizBonus}</text>
            <text x={356} y={162} fill="#57534E" fontSize="11">Clears automatically on return!</text>
          </svg>
        )}
      </div>
    </div>
  );
};
