import { GLOSSARY } from './glossary';
import { ConceptSceneFamily, ConceptSceneSpec, GlossaryEntry } from '../types';

/**
 * Maps every glossary entry to its ideal interactive visualization family.
 * "value" gets its own bespoke flagship Sugar Jar physics experience.
 */
const FAMILY_MAP: Record<string, ConceptSceneFamily> = {
  // Flagship bespoke scene
  value: 'sugar_jar',

  // Execution pipeline & computing basics
  program: 'execution_pipeline',
  algorithm: 'execution_pipeline',
  sequence: 'execution_pipeline',
  source_code: 'execution_pipeline',
  lexer: 'execution_pipeline',
  parser: 'execution_pipeline',
  bytecode: 'execution_pipeline',
  interpreter: 'execution_pipeline',
  compiler: 'execution_pipeline',
  pvm: 'execution_pipeline',
  syntax: 'execution_pipeline',
  execute: 'execution_pipeline',
  line: 'execution_pipeline',

  // Memory, labels, binding & scope
  variable: 'memory_binding',
  label: 'memory_binding',
  assignment: 'memory_binding',
  memory: 'memory_binding',
  address: 'memory_binding',
  snake_case: 'memory_binding',
  scope: 'memory_binding',
  local: 'memory_binding',
  global: 'memory_binding',

  // Data types & binary representations
  data_type: 'data_type_lab',
  int: 'data_type_lab',
  float: 'data_type_lab',
  string: 'data_type_lab',
  bool: 'data_type_lab',
  none_type: 'data_type_lab',
  binary: 'data_type_lab',
  bit: 'data_type_lab',
  byte: 'data_type_lab',
  unicode: 'data_type_lab',
  truthy: 'data_type_lab',
  falsy: 'data_type_lab',
  type_conversion: 'data_type_lab',
  int_fn: 'data_type_lab',
  float_fn: 'data_type_lab',
  type_fn: 'data_type_lab',

  // Operators, expressions & math transformations
  operator: 'operator_machine',
  operand: 'operator_machine',
  expression: 'operator_machine',
  statement: 'operator_machine',
  equals_check: 'operator_machine',
  concatenation: 'operator_machine',
  floor_division: 'operator_machine',
  modulus: 'operator_machine',
  exponent: 'operator_machine',
  precedence: 'operator_machine',
  comparison: 'operator_machine',
  logical: 'operator_machine',
  round_fn: 'operator_machine',
  len_fn: 'operator_machine',

  // Input/Output, formatting & syntax tools
  print_fn: 'io_station',
  input_fn: 'io_station',
  f_string: 'io_station',
  newline: 'io_station',
  quotes: 'io_station',
  comment: 'io_station',
  brackets: 'io_station',
  colon: 'io_station',
  builtin: 'io_station',

  // Branching & block structure
  condition: 'flow_track',
  branch: 'flow_track',
  indentation: 'flow_track',
  block: 'flow_track',

  // Loops & repetition
  loop: 'loop_runner',
  iteration: 'loop_runner',
  range_fn: 'loop_runner',
  infinite_loop: 'loop_runner',
  break_kw: 'loop_runner',
  continue_kw: 'loop_runner',
  pass_kw: 'loop_runner',

  // Functions & parameters
  function: 'function_machine',
  define_kw: 'function_machine',
  call: 'function_machine',
  parameter: 'function_machine',
  argument: 'function_machine',
  return_kw: 'function_machine',

  // Errors & debugging
  bug: 'error_detective',
  traceback: 'error_detective',
  syntax_error: 'error_detective',
  indent_error: 'error_detective',
  name_error: 'error_detective',
  type_error: 'error_detective',
  value_error: 'error_detective',
  zero_div_error: 'error_detective',
  runtime_error: 'error_detective',
  logic_error: 'error_detective',
};

const OPENING_QUESTIONS: Partial<Record<string, string>> = {
  value: 'Imagine I hand you this glass jar. Can you tell how many sugar cubes are inside?',
  variable: 'How does Python remember a number from one line to the next without forgetting it?',
  assignment: 'Does `=` in Python ask a question, or does it actually connect a name to a value?',
  equals_check: 'Why does Python need TWO equals signs (`==`) just to ask if two things match?',
  floor_division: 'What should `-7 // 2` give—is it `-3`, or `-4`?',
  modulus: 'After handing out equal shares of 15 samosas to 4 friends, how many stay on the plate?',
  input_fn: 'When someone types `25` into `input()`, does Python receive a number or text inside a sealed envelope?',
  condition: 'How does a single program choose different paths depending on the score or light color?',
  indentation: 'Why does Python use spaces instead of curly braces `{ }` to group lines together?',
  loop: 'What if you needed to run the same task 100 times without copy-pasting 100 lines?',
  range_fn: 'Why does `range(1, 5)` stop at `4` instead of printing `5`?',
  break_kw: 'How do you exit a loop immediately once you find the right answer?',
  continue_kw: 'How can a loop skip just ONE bad item without quitting the rest?',
  function: 'Why do programmers pack repeated steps inside one reusable machine?',
  parameter: 'Where does a function keep its empty waiting slot before you pass real data?',
  argument: 'What do we call the real value you drop inside `()` when calling a function?',
  return_kw: 'Why can you save `return` into a variable, while `print()` only shouts to the screen?',
  scope: 'Why does a variable created inside a function vanish once that function finishes?',
  zero_div_error: 'What happens if you try to split ₹100 among 0 friends?',
  type_error: 'Why does `"Age: " + 20` stop with an error instead of printing `Age: 20`?',
  value_error: 'Why does `int("42")` succeed while `int("chai")` stops?',
  logic_error: 'How can Python print ZERO red errors and still hand you the wrong answer?',
};

const BUG_FIXES: Partial<Record<string, { broken: string; fixed: string }>> = {
  syntax_error: {
    broken: 'age = 20\nif age >= 18\n    print("Allowed")',
    fixed: 'age = 20\nif age >= 18:\n    print("Allowed")',
  },
  indent_error: {
    broken: 'if True:\nprint("Inside block")',
    fixed: 'if True:\n    print("Inside block")',
  },
  name_error: {
    broken: 'score = 50\nprint(Score)',
    fixed: 'score = 50\nprint(score)',
  },
  type_error: {
    broken: 'age = 20\nprint("Age: " + age)',
    fixed: 'age = 20\nprint(f"Age: {age}")',
  },
  value_error: {
    broken: 'raw = "3.5"\nprint(int(raw))',
    fixed: 'raw = "3.5"\nprint(float(raw))',
  },
  zero_div_error: {
    broken: 'bill = 100\nfriends = 0\nprint(bill / friends)',
    fixed: 'bill = 100\nfriends = 4\nif friends > 0:\n    print(bill / friends)',
  },
  logic_error: {
    broken: 'a, b = 10, 20\naverage = a + b / 2\nprint(average)  # 20.0 (wrong!)',
    fixed: 'a, b = 10, 20\naverage = (a + b) / 2\nprint(average)  # 15.0 (right!)',
  },
  runtime_error: {
    broken: 'friends = 0\nprint(100 / friends)',
    fixed: 'friends = 4\nif friends > 0:\n    print(100 / friends)',
  },
  traceback: {
    broken: 'bill = 100\nfriends = 0\nprint(bill / friends)',
    fixed: 'bill = 100\nfriends = 4\nprint(bill / friends)',
  },
  bug: {
    broken: 'cups = 2\nprice = 15\nprint(cups + price)  # logic bug!',
    fixed: 'cups = 2\nprice = 15\nprint(cups * price)  # 30!',
  },
};

const VALUE_SCENE: ConceptSceneSpec = {
  id: 'value',
  family: 'sugar_jar',
  openingQuestion: 'Imagine I hand you this glass jar. Can you tell me how many sugar cubes are inside?',
  learningGoal: 'Distinguish a value (the actual data, like 3) from a variable name (the label, like sugar_cubes), and watch updates change the value while the name stays the same.',
  analogyKey: 'The glass jar helps us picture the count. Each sugar cube contributes to the total. The paper label is the variable name; the number (3) is the value. Python actually stores an object in memory and attaches the name as a reference.',
  steps: [
    {
      title: '1. Count what is inside',
      level: 1,
      explanation: 'Imagine I give you this jar. Can you tell me how many sugar cubes are inside? Watch each cube light up as we count: 1... 2... 3. That number **3** is a piece of data—in programming, we call it a **value**.',
      code: '# Counting what is inside the jar:\n3',
      highlightToken: '3',
      result: '3 sugar cubes counted',
      visualState: 'count',
      prompt: 'How many sugar cubes do you see before we click count?',
    },
    {
      title: '2. Give that number a name',
      level: 1,
      explanation: 'Imagine tomorrow you find the number `3` written alone on paper. Three people? Three cups? Three rupees? Let us attach a clear label—`sugar_cubes`—with an arrow pointing straight to `3`.',
      code: '# Connecting a readable label to the value:\nsugar_cubes  →  3',
      highlightToken: 'sugar_cubes',
      result: 'sugar_cubes points to 3',
      visualState: 'label',
      prompt: 'Why is `sugar_cubes` clearer than writing `3` alone?',
    },
    {
      title: '3. Write it in real Python',
      level: 2,
      explanation: '`sugar_cubes` is the variable name. `3` is the value. The `=` sign tells Python to associate the name on the left with the value on the right. The jar helps us picture it—Python simply remembers the link `sugar_cubes → 3`.',
      code: 'sugar_cubes = 3',
      highlightToken: '=',
      result: 'Name sugar_cubes bound to value 3',
      visualState: 'bind',
    },
    {
      title: '4. Experiment: add or remove cubes',
      level: 2,
      explanation: 'Try the **+ Add a cube** and **− Remove a cube** buttons on the stage! Notice something important: the name `sugar_cubes` stays the exact same, while the value changes step by step after Python solves the right side first.',
      code: 'sugar_cubes = 3\nsugar_cubes = sugar_cubes + 1',
      highlightToken: 'sugar_cubes + 1',
      result: 'sugar_cubes → 4',
      visualState: 'experiment',
      prompt: 'Did the label change, or did the value associated with it change?',
    },
    {
      title: '5. Run the exact story in Python',
      level: 2,
      explanation: 'Every click you made updates the Python code automatically. Hit **Open in Live Python** to execute this exact script in CPython 3.12 and verify the real output matches the jar.',
      code: 'sugar_cubes = 3\nsugar_cubes = sugar_cubes + 1\nprint(sugar_cubes)',
      highlightToken: 'print(sugar_cubes)',
      result: '4',
      visualState: 'run',
    },
    {
      title: '6. Quick check: tap the value',
      level: 3,
      explanation: 'Before moving on, tap the exact part of the Python line that represents the **value** currently associated with `sugar_cubes`.',
      code: 'sugar_cubes = 4',
      highlightToken: '4',
      result: 'Tap a token on the right',
      visualState: 'check',
    },
  ],
  check: {
    question: 'Can you tap the value in this instruction?',
    tokens: [
      {
        text: 'sugar_cubes',
        role: 'name',
        feedback: 'That is the variable name we gave our information. Which part tells us how many sugar cubes we have?',
      },
      {
        text: '=',
        role: 'op',
        feedback: 'This symbol tells Python to associate the name on its left with the value on its right.',
      },
      {
        text: '4',
        role: 'value',
        correct: true,
        feedback: 'Exactly! That number is the value currently associated with sugar_cubes.',
      },
    ],
  },
  exploreMore: [
    {
      q: 'Can a value be a word instead of a number?',
      a: 'Yes! `"Masala Chai"` is a text value (`str`). Wrapping words in matching quotes tells Python they are data, not variable names.',
    },
    {
      q: 'Can a value be a decimal number?',
      a: 'Yes! `2.5` is a `float` value—handy for measurements like weight, temperature, or exact bill splits.',
    },
    {
      q: 'Can two variables refer to the same value?',
      a: 'Yes! If you write `a = 3` and `b = a`, both labels point to the value `3` in memory.',
    },
    {
      q: 'What happens when we change a value?',
      a: 'Python solves the right side first (creating or finding the new value object) and re-points the name label to that new value. The old number itself is never mutated.',
    },
    {
      q: 'Does Python really store physical boxes or jars?',
      a: 'No! Jars and boxes are helpful mental pictures. Inside RAM, values are objects with addresses and types, and variable names are sticky-note references pointing to them.',
    },
    {
      q: 'How does Python understand different kinds of information?',
      a: 'Every value carries its own quiet type tag (`int`, `float`, `str`, `bool`, `None`). Run `type(sugar_cubes)` anytime to inspect it.',
    },
  ],
};

function buildSceneForEntry(entry: GlossaryEntry): ConceptSceneSpec {
  if (entry.id === 'value') return VALUE_SCENE;

  const family = FAMILY_MAP[entry.id] || 'execution_pipeline';
  const bugFix = BUG_FIXES[entry.id];
  const isErrorFamily = family === 'error_detective';

  const defaultParamA =
    entry.id === 'floor_division' ? -7
      : entry.id === 'modulus' ? 15
        : entry.id === 'exponent' ? 2
          : entry.id === 'range_fn' ? 1
            : entry.id === 'round_fn' ? 3.14159
              : 15;
  const defaultParamB =
    entry.id === 'floor_division' ? 2
      : entry.id === 'modulus' ? 4
        : entry.id === 'exponent' ? 3
          : entry.id === 'range_fn' ? 6
            : entry.id === 'round_fn' ? 2
              : 4;

  const opening =
    OPENING_QUESTIONS[entry.id] ||
    `Ever wondered what "${entry.term}" actually looks like inside a running Python program?`;

  const steps = isErrorFamily && bugFix
    ? [
        {
          title: '1. Spot what went wrong',
          level: 1 as const,
          explanation: `Deliberate mistake alert! ${entry.basically} Look at the highlighted line inside the illustration to see why Python stops or gives a surprise.`,
          code: bugFix.broken,
          highlightToken: entry.term,
          result: entry.category === 'Error Type' ? `${entry.title} triggered` : 'Wrong result / crash',
          visualState: 'broken',
        },
        {
          title: '2. Why it happened',
          level: 2 as const,
          explanation: `${entry.analogy} ${entry.why}`,
          code: bugFix.broken,
          highlightToken: entry.term,
          result: 'Inspecting the cause',
          visualState: 'diagnose',
        },
        {
          title: '3. Repair it and watch it pass',
          level: 2 as const,
          explanation: `Click **Repair Code** on the stage to apply the fix and see the clean working version! ${entry.mixUp}`,
          code: bugFix.fixed,
          highlightToken: entry.term,
          result: entry.exampleOutput || 'Runs cleanly!',
          visualState: 'fixed',
        },
        {
          title: '4. Behind the scenes',
          level: 3 as const,
          explanation: entry.behindScenes,
          code: entry.example,
          result: entry.exampleOutput,
          visualState: 'behind',
        },
      ]
    : [
        {
          title: '1. In simple words',
          level: 1 as const,
          explanation: `${entry.basically} Picture this: ${entry.analogy}`,
          code: entry.example,
          highlightToken: entry.term,
          result: entry.exampleOutput,
          visualState: 'intro',
        },
        {
          title: '2. Watch it in action',
          level: 2 as const,
          explanation: `${entry.why} Use the interactive controls on the stage to experiment and watch the Python output update right alongside the illustration.`,
          code: entry.example,
          highlightToken: entry.term,
          result: entry.exampleOutput,
          visualState: 'action',
        },
        {
          title: '3. Watch out for this mix-up',
          level: 2 as const,
          explanation: entry.mixUp,
          code: entry.example,
          result: entry.exampleOutput,
          visualState: 'mixup',
        },
        {
          title: '4. Behind the scenes',
          level: 3 as const,
          explanation: entry.behindScenes,
          code: entry.example,
          result: entry.exampleOutput,
          visualState: 'behind',
        },
      ];

  return {
    id: entry.id,
    family,
    openingQuestion: opening,
    learningGoal: entry.basically,
    analogyKey: entry.analogy,
    steps,
    defaultParamA,
    defaultParamB,
    defaultText: entry.id === 'unicode' ? '₹' : entry.id === 'len_fn' ? 'chai' : entry.id === 'input_fn' ? 'Asha' : 'Masala Chai',
    defaultBoolA: true,
    defaultBoolB: false,
    intentionalBug: Boolean(bugFix),
    fixedCode: bugFix?.fixed,
    exploreMore: [
      { q: 'Everyday analogy recap', a: entry.analogy },
      { q: 'Common mistake to avoid', a: entry.mixUp },
      { q: 'How Python handles this under the hood', a: entry.behindScenes },
    ],
  };
}

export const CONCEPT_SCENES: Record<string, ConceptSceneSpec> = Object.fromEntries(
  GLOSSARY.map((entry) => [entry.id, buildSceneForEntry(entry)])
);

export function getConceptScene(id: string): ConceptSceneSpec {
  return CONCEPT_SCENES[id] || VALUE_SCENE;
}
