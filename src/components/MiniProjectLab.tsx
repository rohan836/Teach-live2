import React, { useState } from 'react';
import { RotateCcw, Play, CheckCircle2, AlertTriangle } from 'lucide-react';
import { LessonDefinition, MiniProjectState } from '../types';

interface MiniProjectLabProps {
  lesson: LessonDefinition;
  state: MiniProjectState;
  onChange: (patch: Partial<MiniProjectState>) => void;
  onOpenStage: () => void;
  onLoadInLive: (code: string) => void;
  soundClick: () => void;
  soundSuccess: () => void;
  soundWarn: () => void;
}

const CHAI_STEPS = [
  { id: 'water', label: '1. Pour water & milk into pan' },
  { id: 'stove', label: '2. Turn gas stove ON' },
  { id: 'tea', label: '3. Add tea leaves, ginger & sugar' },
  { id: 'strain', label: '4. Strain & pour into cup' },
];

export const MiniProjectLab: React.FC<MiniProjectLabProps> = ({
  lesson,
  state,
  onChange,
  onOpenStage,
  onLoadInLive,
  soundClick,
  soundSuccess,
  soundWarn,
}) => {
  const [pinInput, setPinInput] = useState('');
  const kind = lesson.miniProject.stageKind;

  const waterIdx = state.chaiOrder.indexOf('water');
  const stoveIdx = state.chaiOrder.indexOf('stove');
  const dryPan = stoveIdx !== -1 && (waterIdx === -1 || stoveIdx < waterIdx);
  const chaiDone = state.chaiOrder.length === 4 && !dryPan && state.chaiOrder.indexOf('tea') > stoveIdx && state.chaiOrder.indexOf('strain') > state.chaiOrder.indexOf('tea');

  const addChaiStep = (id: string) => {
    onOpenStage();
    if (state.chaiOrder.includes(id)) return;
    const next = [...state.chaiOrder, id];
    onChange({ chaiOrder: next });
    const sIdx = next.indexOf('stove');
    const wIdx = next.indexOf('water');
    if (sIdx !== -1 && (wIdx === -1 || sIdx < wIdx)) {
      soundWarn();
    } else if (next.length === 4 && next.indexOf('tea') > sIdx && next.indexOf('strain') > next.indexOf('tea')) {
      soundSuccess();
    } else {
      soundClick();
    }
  };

  const tryPin = () => {
    onOpenStage();
    if (state.pinAttempts.length >= 3 || state.pinAttempts.includes('4321')) return;
    const val = pinInput.trim() || '0000';
    const next = [...state.pinAttempts, val];
    onChange({ pinAttempts: next });
    setPinInput('');
    if (val === '4321') soundSuccess();
    else soundWarn();
  };

  return (
    <div className="space-y-4 text-slate-200">
      <div className="rounded-lg border border-slate-700/80 bg-slate-800/70 p-3.5">
        <div className="text-[11px] font-semibold text-amber-300">
          Mini-Project · {lesson.shortTitle}
        </div>
        <h3 className="text-base font-semibold text-white mt-0.5">{lesson.miniProject.title}</h3>
        <p className="text-xs text-slate-300 mt-1 leading-relaxed">{lesson.miniProject.goal}</p>
      </div>

      {/* Lesson 1: Masala Chai */}
      {kind === 'chai' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-2">
            {CHAI_STEPS.map((step) => {
              const placedAt = state.chaiOrder.indexOf(step.id);
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => addChaiStep(step.id)}
                  disabled={placedAt !== -1}
                  className={`px-3 py-2.5 rounded-lg border text-left text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                    placedAt !== -1
                      ? 'bg-slate-800/50 border-slate-700 text-slate-400 cursor-default'
                      : 'bg-slate-800 border-slate-600 text-white hover:border-amber-400 hover:bg-slate-700/80'
                  }`}
                >
                  <span>{step.label}</span>
                  {placedAt !== -1 && (
                    <span className="font-mono text-amber-300 text-[11px]">Step #{placedAt + 1}</span>
                  )}
                </button>
              );
            })}
          </div>
          {dryPan && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-950/50 p-3 text-xs text-rose-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>Dry-pan smoke triggered! Look at the left visual stage—you turned heat ON before adding water & milk. Hit Reset to try again.</span>
            </div>
          )}
          {chaiDone && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/40 p-3 text-xs text-emerald-200 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Perfect sequence! Safe water → stove → leaves → strain order produced steaming Masala Chai.</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundClick();
                onChange({ chaiOrder: [] });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-600 text-xs text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Steps
            </button>
            <button
              type="button"
              onClick={() => onLoadInLive(lesson.liveStarter)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-600 text-xs font-semibold text-white cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              Run as Python
            </button>
          </div>
        </div>
      )}

      {/* Lesson 2: Ticket */}
      {kind === 'ticket' && (
        <div className="space-y-3">
          <label className="block space-y-1 text-xs">
            <span className="text-slate-300 font-medium">Movie Name</span>
            <input
              type="text"
              value={state.ticketMovie}
              onFocus={onOpenStage}
              onChange={(e) => onChange({ ticketMovie: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white text-sm focus:border-amber-400 focus:outline-none"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1 text-xs">
              <span className="text-slate-300 font-medium">Seat Code</span>
              <input
                type="text"
                value={state.ticketSeat}
                onFocus={onOpenStage}
                onChange={(e) => onChange({ ticketSeat: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white font-mono text-sm focus:border-amber-400 focus:outline-none"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-slate-300 font-medium">Price (₹)</span>
              <input
                type="number"
                value={state.ticketPrice}
                onFocus={onOpenStage}
                onChange={(e) => onChange({ ticketPrice: Number(e.target.value) || 0 })}
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white font-mono text-sm focus:border-amber-400 focus:outline-none"
              />
            </label>
          </div>
          <div className="rounded-lg bg-slate-950 border border-slate-700 p-3 font-mono text-xs text-lime-200 whitespace-pre-wrap">
            {`print("Movie", "${state.ticketMovie}", sep=": ")\nprint("Seat", "${state.ticketSeat}", sep=": ")\nprint("Price: ₹${state.ticketPrice}\\nEnjoy!")`}
          </div>
          <button
            type="button"
            onClick={() =>
              onLoadInLive(
                `print("=" * 26)\nprint("Movie", "${state.ticketMovie.replace(/"/g, "'")}", sep=": ")\nprint("Seat", "${state.ticketSeat.replace(/"/g, "'")}", sep=": ")\nprint("Price: ₹${state.ticketPrice}\\nEnjoy the show!")`
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-600 text-xs font-semibold text-white cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Print This Ticket Live
          </button>
        </div>
      )}

      {/* Lesson 3: ID Badge */}
      {kind === 'boxes' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3">
            <label className="block space-y-1 text-xs">
              <span className="text-amber-300 font-mono">name =</span>
              <input
                type="text"
                value={state.badgeName}
                onFocus={onOpenStage}
                onChange={(e) => onChange({ badgeName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white text-sm focus:border-amber-400 focus:outline-none"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs">
                <span className="text-emerald-300 font-mono">age = {state.badgeAge}</span>
                <input
                  type="range"
                  min={10}
                  max={80}
                  value={state.badgeAge}
                  onChange={(e) => { onOpenStage(); onChange({ badgeAge: Number(e.target.value) }); }}
                  className="w-full accent-emerald-400 mt-2 cursor-pointer"
                />
              </label>
              <label className="block space-y-1 text-xs">
                <span className="text-sky-300 font-mono">city =</span>
                <input
                  type="text"
                  value={state.badgeCity}
                  onFocus={onOpenStage}
                  onChange={(e) => onChange({ badgeCity: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white text-sm focus:border-amber-400 focus:outline-none"
                />
              </label>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => { onOpenStage(); soundClick(); onChange({ badgeAge: state.badgeAge + 1 }); }}
              className="px-3 py-1.5 rounded-md border border-amber-400/50 text-amber-200 hover:bg-amber-950/50 text-xs font-mono cursor-pointer"
            >
              Run: age = age + 1
            </button>
            <button
              type="button"
              onClick={() =>
                onLoadInLive(`name = "${state.badgeName.replace(/"/g, "'")}"\nage = ${state.badgeAge}\ncity = "${state.badgeCity.replace(/"/g, "'")}"\nprint(f"{name} ({age}) — {city}")`)
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-600 text-xs font-semibold text-white cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              Run in Live Python
            </button>
          </div>
        </div>
      )}

      {/* Lesson 4: Grocery Tag Inspector */}
      {kind === 'typeTags' && (
        <div className="space-y-2.5">
          {[
            { id: 'apples', display: '6', actual: 'int', label: 'Apple count' },
            { id: 'milk', display: '54.5', actual: 'float', label: 'Milk packet price' },
            { id: 'label', display: '"Chai ₹"', actual: 'str', label: 'Tag text' },
            { id: 'fresh', display: 'True', actual: 'bool', label: 'In stock switch' },
          ].map((item) => {
            const guess = state.groceryGuess[item.id];
            return (
              <div key={item.id} className="rounded-lg border border-slate-700 bg-slate-800/80 p-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-sm font-semibold text-white">{item.display}</span>
                  <span className="text-xs text-slate-400 ml-2">{item.label}</span>
                </div>
                <div className="flex items-center gap-1">
                  {['int', 'float', 'str', 'bool'].map((t) => {
                    const active = guess === t;
                    const right = t === item.actual;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => {
                          onOpenStage();
                          onChange({ groceryGuess: { ...state.groceryGuess, [item.id]: t } });
                          if (right) soundSuccess();
                          else soundWarn();
                        }}
                        className={`px-2 py-1 text-[11px] font-mono rounded border cursor-pointer transition-colors ${
                          active
                            ? right
                              ? 'bg-emerald-700 border-emerald-500 text-white'
                              : 'bg-rose-800 border-rose-500 text-white'
                            : 'bg-slate-900 border-slate-600 text-slate-300 hover:border-amber-400'
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lesson 5: Bill Splitter */}
      {kind === 'billSplitter' && (
        <div className="space-y-4">
          <label className="block space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">Canteen Bill Total</span>
              <span className="font-mono font-semibold text-amber-300 tabular-nums">₹{state.billTotal}</span>
            </div>
            <input
              type="range"
              min={20}
              max={600}
              step={5}
              value={state.billTotal}
              onChange={(e) => { onOpenStage(); onChange({ billTotal: Number(e.target.value) }); }}
              className="w-full accent-amber-400 cursor-pointer"
            />
          </label>
          <label className="block space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">Friends Splitting</span>
              <span className="font-mono font-semibold text-emerald-300 tabular-nums">{state.billFriends}</span>
            </div>
            <input
              type="range"
              min={1}
              max={12}
              value={state.billFriends}
              onChange={(e) => { onOpenStage(); onChange({ billFriends: Number(e.target.value) }); }}
              className="w-full accent-emerald-400 cursor-pointer"
            />
          </label>
          <div className="grid grid-cols-3 gap-2 font-mono text-xs tabular-nums">
            <div className="rounded-lg bg-slate-950 border border-slate-700 p-2.5">
              <div className="text-slate-400 text-[10px]">bill / friends</div>
              <div className="text-sky-300 font-semibold mt-0.5">₹{(state.billTotal / state.billFriends).toFixed(2)}</div>
            </div>
            <div className="rounded-lg bg-slate-950 border border-slate-700 p-2.5">
              <div className="text-slate-400 text-[10px]">bill // friends</div>
              <div className="text-emerald-300 font-semibold mt-0.5">₹{Math.floor(state.billTotal / state.billFriends)}</div>
            </div>
            <div className="rounded-lg bg-slate-950 border border-slate-700 p-2.5">
              <div className="text-slate-400 text-[10px]">bill % friends</div>
              <div className="text-amber-300 font-semibold mt-0.5">₹{state.billTotal % state.billFriends}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onLoadInLive(`bill = ${state.billTotal}\nfriends = ${state.billFriends}\nprint("Exact (/):", bill / friends)\nprint("Whole (//):", bill // friends)\nprint("Leftover (%):", bill % friends)`)
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-600 text-xs font-semibold text-white cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Run Split in Python
          </button>
        </div>
      )}

      {/* Lesson 6: Input Envelope */}
      {kind === 'envelope' && (
        <div className="space-y-3">
          <label className="block space-y-1 text-xs">
            <span className="text-slate-300">Simulated input("Your name: ")</span>
            <input
              type="text"
              value={state.inputName}
              onFocus={onOpenStage}
              onChange={(e) => onChange({ inputName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white text-sm focus:border-amber-400 focus:outline-none"
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="text-slate-300">Simulated input("Birth year: ") — try typing "abc"!</span>
            <input
              type="text"
              value={state.inputYear}
              onFocus={onOpenStage}
              onChange={(e) => onChange({ inputYear: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white font-mono text-sm focus:border-amber-400 focus:outline-none"
            />
          </label>
          <button
            type="button"
            onClick={() => onLoadInLive(lesson.liveStarter)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-600 text-xs font-semibold text-white cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Try Real input() Terminal
          </button>
        </div>
      )}

      {/* Lesson 7: Theme Park Gate */}
      {kind === 'gate' && (
        <div className="space-y-4">
          <label className="block space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">Height (rule: &gt;= 120 cm)</span>
              <span className="font-mono text-amber-300 tabular-nums">{state.gateHeight} cm</span>
            </div>
            <input type="range" min={90} max={180} value={state.gateHeight} onChange={(e) => { onOpenStage(); onChange({ gateHeight: Number(e.target.value) }); }} className="w-full accent-amber-400 cursor-pointer" />
          </label>
          <label className="block space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">Age (rule: &gt;= 12 OR has pass)</span>
              <span className="font-mono text-sky-300 tabular-nums">{state.gateAge} yrs</span>
            </div>
            <input type="range" min={6} max={30} value={state.gateAge} onChange={(e) => { onOpenStage(); onChange({ gateAge: Number(e.target.value) }); }} className="w-full accent-sky-400 cursor-pointer" />
          </label>
          <label className="flex items-center gap-2.5 text-xs cursor-pointer">
            <input type="checkbox" checked={state.gateHasPass} onChange={(e) => { onOpenStage(); soundClick(); onChange({ gateHasPass: e.target.checked }); }} className="w-4 h-4 accent-emerald-500" />
            <span className="text-slate-200 font-medium font-mono">has_pass = {state.gateHasPass ? 'True' : 'False'}</span>
          </label>
          <button
            type="button"
            onClick={() =>
              onLoadInLive(`height = ${state.gateHeight}\nage = ${state.gateAge}\nhas_pass = ${state.gateHasPass ? 'True' : 'False'}\neligible = (height >= 120) and (age >= 12 or has_pass)\nprint("Gate open?", eligible)`)
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-600 text-xs font-semibold text-white cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Run Gate Check in Python
          </button>
        </div>
      )}

      {/* Lesson 8: Traffic Light & Grade Checker */}
      {kind === 'trafficLight' && (
        <div className="space-y-4">
          <div className="flex gap-1.5 p-1 bg-slate-950 rounded-lg border border-slate-700">
            <button
              type="button"
              onClick={() => { onOpenStage(); onChange({ lightMode: 'traffic' }); }}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md cursor-pointer ${state.lightMode === 'traffic' ? 'bg-slate-800 text-white' : 'text-slate-400'}`}
            >
              Traffic Light
            </button>
            <button
              type="button"
              onClick={() => { onOpenStage(); onChange({ lightMode: 'grade' }); }}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md cursor-pointer ${state.lightMode === 'grade' ? 'bg-slate-800 text-white' : 'text-slate-400'}`}
            >
              Grade Ladder
            </button>
          </div>
          {state.lightMode === 'traffic' ? (
            <div className="grid grid-cols-3 gap-2">
              {(['red', 'yellow', 'green'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => { onOpenStage(); soundClick(); onChange({ lightColor: c }); }}
                  className={`py-2.5 rounded-lg border text-xs font-semibold capitalize cursor-pointer ${
                    state.lightColor === c
                      ? c === 'red' ? 'bg-rose-700 border-rose-400 text-white' : c === 'yellow' ? 'bg-amber-600 border-amber-300 text-white' : 'bg-emerald-700 border-emerald-400 text-white'
                      : 'bg-slate-800 border-slate-600 text-slate-300'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          ) : (
            <label className="block space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-300">Slide Score</span>
                <span className="font-mono font-semibold text-amber-300 tabular-nums">{state.gradeScore} / 100</span>
              </div>
              <input type="range" min={0} max={100} value={state.gradeScore} onChange={(e) => { onOpenStage(); onChange({ gradeScore: Number(e.target.value) }); }} className="w-full accent-amber-400 cursor-pointer" />
            </label>
          )}
        </div>
      )}

      {/* Lesson 9: Loop Track */}
      {kind === 'loopTrack' && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2 text-xs">
            <label className="space-y-1">
              <span className="text-slate-400 font-mono">start</span>
              <input type="number" value={state.loopStart} onChange={(e) => { onOpenStage(); onChange({ loopStart: Number(e.target.value) }); }} className="w-full px-2 py-1.5 rounded bg-slate-800 border border-slate-600 text-white font-mono" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400 font-mono">stop</span>
              <input type="number" value={state.loopStop} onChange={(e) => { onOpenStage(); onChange({ loopStop: Number(e.target.value) }); }} className="w-full px-2 py-1.5 rounded bg-slate-800 border border-slate-600 text-white font-mono" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400 font-mono">step</span>
              <input type="number" value={state.loopStep} onChange={(e) => { onOpenStage(); onChange({ loopStep: Number(e.target.value) || 1 }); }} className="w-full px-2 py-1.5 rounded bg-slate-800 border border-slate-600 text-white font-mono" />
            </label>
          </div>
          <label className="block space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">Multiplication Table Number</span>
              <span className="font-mono text-amber-300">×{state.loopTableNum}</span>
            </div>
            <input type="range" min={1} max={15} value={state.loopTableNum} onChange={(e) => { onOpenStage(); onChange({ loopTableNum: Number(e.target.value) }); }} className="w-full accent-amber-400 cursor-pointer" />
          </label>
          <button
            type="button"
            onClick={() =>
              onLoadInLive(`for i in range(${state.loopStart}, ${state.loopStop}, ${state.loopStep || 1}):\n    print(f"${state.loopTableNum} x {i} = {${state.loopTableNum} * i}")`)
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-600 text-xs font-semibold text-white cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Run This range() Live
          </button>
        </div>
      )}

      {/* Lesson 10: Kettle & ATM PIN */}
      {kind === 'kettleWhile' && (
        <div className="space-y-4">
          <div className="flex gap-1.5 p-1 bg-slate-950 rounded-lg border border-slate-700">
            <button type="button" onClick={() => { onOpenStage(); onChange({ whileMode: 'kettle' }); }} className={`flex-1 py-1.5 text-xs font-medium rounded-md cursor-pointer ${state.whileMode === 'kettle' ? 'bg-slate-800 text-white' : 'text-slate-400'}`}>
              Kettle Thermostat
            </button>
            <button type="button" onClick={() => { onOpenStage(); onChange({ whileMode: 'pin' }); }} className={`flex-1 py-1.5 text-xs font-medium rounded-md cursor-pointer ${state.whileMode === 'pin' ? 'bg-slate-800 text-white' : 'text-slate-400'}`}>
              ATM PIN (4321)
            </button>
          </div>
          {state.whileMode === 'kettle' ? (
            <div className="space-y-3">
              <div className="font-mono text-sm text-amber-300">Water temp: {state.kettleTemp}°C</div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onOpenStage();
                    const next = Math.min(100, state.kettleTemp + 10);
                    onChange({ kettleTemp: next });
                    if (next >= 100) soundSuccess();
                    else soundClick();
                  }}
                  className="px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-xs font-semibold text-white cursor-pointer"
                >
                  Run 1 Loop Step (+10°C)
                </button>
                <button
                  type="button"
                  onClick={() => { onOpenStage(); onChange({ kettleTemp: 60 }); }}
                  className="px-3 py-2 rounded-lg border border-slate-600 text-xs text-slate-200 hover:bg-slate-700 cursor-pointer"
                >
                  Reset (60°C)
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={4}
                  placeholder="Enter 4-digit PIN"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && tryPin()}
                  className="flex-1 px-3 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white font-mono text-sm"
                />
                <button type="button" onClick={tryPin} className="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-xs font-semibold text-white cursor-pointer">
                  Try PIN
                </button>
              </div>
              <button type="button" onClick={() => onChange({ pinAttempts: [] })} className="text-xs text-slate-400 hover:text-white underline cursor-pointer">
                Reset attempts
              </button>
            </div>
          )}
        </div>
      )}

      {/* Lesson 11: Vending Machine */}
      {kind === 'machine' && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {['Masala Chai', 'Filter Coffee', 'Ginger Tea'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => { onOpenStage(); soundClick(); onChange({ vendDrink: d }); }}
                className={`py-2 px-2 rounded-lg border text-xs font-medium cursor-pointer ${state.vendDrink === d ? 'bg-amber-600 border-amber-400 text-white' : 'bg-slate-800 border-slate-600 text-slate-300'}`}
              >
                {d}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-slate-300 font-mono">cups = {state.vendCups}</span>
              <input type="range" min={1} max={6} value={state.vendCups} onChange={(e) => { onOpenStage(); onChange({ vendCups: Number(e.target.value) }); }} className="w-full accent-emerald-400 cursor-pointer" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-300 font-mono">sugar = {state.vendSugar}</span>
              <input type="range" min={0} max={3} value={state.vendSugar} onChange={(e) => { onOpenStage(); onChange({ vendSugar: Number(e.target.value) }); }} className="w-full accent-amber-400 cursor-pointer" />
            </label>
          </div>
          <button
            type="button"
            onClick={() =>
              onLoadInLive(`def serve_drink(drink, cups=1, sugar=1):\n    print(f"Serving {cups}x {drink} ({sugar} sugar) -> ₹{cups * 20}")\n\nserve_drink("${state.vendDrink}", ${state.vendCups}, ${state.vendSugar})`)
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-600 text-xs font-semibold text-white cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Call Function in Live Python
          </button>
        </div>
      )}

      {/* Lesson 12: Quiz Score & Return */}
      {kind === 'scopeFrames' && (
        <div className="space-y-3">
          <label className="block space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300 font-mono">base_score (argument)</span>
              <span className="font-mono text-amber-300">{state.quizBase}</span>
            </div>
            <input type="range" min={20} max={95} value={state.quizBase} onChange={(e) => { onOpenStage(); onChange({ quizBase: Number(e.target.value) }); }} className="w-full accent-amber-400 cursor-pointer" />
          </label>
          <label className="block space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300 font-mono">bonus (global shelf)</span>
              <span className="font-mono text-emerald-300">{state.quizBonus}</span>
            </div>
            <input type="range" min={0} max={20} value={state.quizBonus} onChange={(e) => { onOpenStage(); onChange({ quizBonus: Number(e.target.value) }); }} className="w-full accent-emerald-400 cursor-pointer" />
          </label>
          <button
            type="button"
            onClick={() =>
              onLoadInLive(`bonus = ${state.quizBonus}\ndef calc_badge(score):\n    total = score + bonus\n    return total\n\nfinal = calc_badge(${state.quizBase})\nprint("Returned to global:", final)`)
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-600 text-xs font-semibold text-white cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Trace Scope Live
          </button>
        </div>
      )}
    </div>
  );
};
