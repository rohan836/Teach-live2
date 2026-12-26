export type GlossaryCategory =
  | 'Core Concept'
  | 'Operator'
  | 'Built-in Function'
  | 'Syntax Symbol'
  | 'Data Type'
  | 'Keyword'
  | 'Error Type';

export interface GlossaryEntry {
  id: string;
  term: string;
  aliases?: string[];
  category: GlossaryCategory;
  title: string;
  basically: string;
  analogy: string;
  why: string;
  example: string;
  exampleOutput?: string;
  behindScenes: string;
  mixUp: string;
  checkQ: string;
  checkA: string;
  related: string[];
}

export type TableId =
  | 'arithmetic'
  | 'assignment'
  | 'comparison'
  | 'logical'
  | 'precedence'
  | 'dataTypes'
  | 'builtins'
  | 'symbols'
  | 'namingRules'
  | 'errors'
  | 'rangeForms'
  | 'forVsWhile'
  | 'paramVsArg'
  | 'conversions';

export interface TableRow {
  symbol: string;
  plainName: string;
  does: string;
  analogy: string;
  example: string;
  output: string;
  watchOut: string;
  group?: string;
  glossaryId?: string;
  liveCode?: string;
  isValid?: boolean;
  evalKey?: string;
}

export interface ReferenceTable {
  id: TableId;
  title: string;
  subtitle: string;
  columns: string[];
  groups?: string[];
  hasLiveVars?: 'arithmetic' | 'comparison' | 'truth';
  rows: TableRow[];
}

export interface ConfusionCard {
  id: string;
  title: string;
  leftLabel: string;
  leftCode: string;
  leftMeaning: string;
  rightLabel: string;
  rightCode: string;
  rightMeaning: string;
  thirdLabel?: string;
  thirdCode?: string;
  thirdMeaning?: string;
  tip: string;
  liveCode: string;
}

export type CodeTokenKind =
  | 'keyword'
  | 'builtin'
  | 'var'
  | 'num'
  | 'str'
  | 'op'
  | 'punct'
  | 'comment'
  | 'bool'
  | 'none'
  | 'indent';

export interface CodeToken {
  text: string;
  kind: CodeTokenKind;
  glossaryId?: string;
}

export interface CodeLine {
  num: number;
  indent?: number;
  tokens: CodeToken[];
  note: string;
}

export interface VisualStep {
  label: string;
  caption: string;
  codeLine?: number;
  highlight?: string;
}

export type StageKind =
  | 'chai'
  | 'pipeline'
  | 'ticket'
  | 'boxes'
  | 'typeTags'
  | 'billSplitter'
  | 'envelope'
  | 'gate'
  | 'trafficLight'
  | 'loopTrack'
  | 'kettleWhile'
  | 'machine'
  | 'scopeFrames';

export interface QuizQuestion {
  prompt: string;
  code?: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}

export interface FillBlankTask {
  prompt: string;
  before: string;
  after: string;
  placeholder: string;
  answers: string[];
  hint: string;
  successNote: string;
}

export interface ParsonsTask {
  prompt: string;
  lines: string[];
  correctOrder: number[];
}

export interface LessonPractice {
  predict: QuizQuestion;
  fillBlank: FillBlankTask;
  parsons: ParsonsTask;
  quickVote: QuizQuestion;
  hints: string[];
  solution: string;
}

export interface LessonDefinition {
  id: string;
  module: 1 | 2 | 3;
  moduleTitle: string;
  num: number;
  title: string;
  shortTitle: string;
  tagline: string;
  introParagraphs: string[];
  demoPrompt: string;
  tableIds: TableId[];
  confusionIds: string[];
  miniProject: {
    title: string;
    goal: string;
    stageKind: StageKind;
    altStageKind?: StageKind;
  };
  visualSteps: VisualStep[];
  codeLines: CodeLine[];
  practice: LessonPractice;
  liveStarter: string;
}

export interface TraceStep {
  step: number;
  line: number;
  event: string;
  locals: Record<string, { value: string; type: string }>;
  stdout: string;
}

export interface FriendlyError {
  type: string;
  rawLine: string;
  whatHappened: string;
  howToFix: string;
  glossaryId?: string;
}

export type TextScale = 'sm' | 'md' | 'lg';
export type LayoutMode = 'split' | 'explain' | 'code';
export type LeftTab = 'learn' | 'stage';
export type RightTab = 'project' | 'code' | 'practice' | 'live';
export type HubSection = 'tables' | 'guide' | 'errors' | 'roster' | null;

export interface AppPreferences {
  wordHints: boolean;
  textScale: TextScale;
  splitPct: number;
  layoutMode: LayoutMode;
  swapped: boolean;
  soundOn: boolean;
  completedLessons: string[];
  roster: string[];
  lessonDrafts: Record<string, string>;
}

export type ConceptSceneFamily =
  | 'sugar_jar'
  | 'memory_binding'
  | 'data_type_lab'
  | 'operator_machine'
  | 'io_station'
  | 'flow_track'
  | 'loop_runner'
  | 'function_machine'
  | 'execution_pipeline'
  | 'error_detective';

export interface ConceptSceneStep {
  title: string;
  level: 1 | 2 | 3;
  explanation: string;
  code: string;
  highlightToken?: string;
  result?: string;
  visualState: string;
  prompt?: string;
}

export interface ConceptExploreQ {
  q: string;
  a: string;
}

export interface ConceptSceneSpec {
  id: string;
  family: ConceptSceneFamily;
  openingQuestion: string;
  learningGoal: string;
  analogyKey?: string;
  steps: ConceptSceneStep[];
  exploreMore?: ConceptExploreQ[];
  check?: {
    question: string;
    tokens: { text: string; role: 'name' | 'op' | 'value' | 'keyword' | 'punct'; feedback: string; correct?: boolean }[];
  };
  defaultParamA?: number;
  defaultParamB?: number;
  defaultText?: string;
  defaultBoolA?: boolean;
  defaultBoolB?: boolean;
  intentionalBug?: boolean;
  fixedCode?: string;
}

export interface MiniProjectState {
  chaiOrder: string[];
  ticketMovie: string;
  ticketSeat: string;
  ticketPrice: number;
  badgeName: string;
  badgeAge: number;
  badgeCity: string;
  groceryGuess: Record<string, string>;
  billTotal: number;
  billFriends: number;
  inputName: string;
  inputYear: string;
  gateAge: number;
  gateHeight: number;
  gateHasPass: boolean;
  lightMode: 'traffic' | 'grade';
  lightColor: 'red' | 'yellow' | 'green';
  gradeScore: number;
  loopStart: number;
  loopStop: number;
  loopStep: number;
  loopTableNum: number;
  whileMode: 'kettle' | 'pin';
  kettleTemp: number;
  pinAttempts: string[];
  vendDrink: string;
  vendCups: number;
  vendSugar: number;
  quizBase: number;
  quizBonus: number;
}
