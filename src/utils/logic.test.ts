import test from 'node:test';
import assert from 'node:assert/strict';
import { GLOSSARY, GLOSSARY_MAP, findGlossaryId } from '../data/glossary';
import { TABLES, CONFUSION_CARDS, TABLE_ORDER } from '../data/tables';
import { LESSONS } from '../data/lessons';
import { translateError } from './pyodideEngine';
import { CONCEPT_SCENES } from '../data/conceptScenes';

test('all glossary related links point to existing entries', () => {
  const ids = new Set(GLOSSARY.map((g) => g.id));
  assert.equal(ids.size, GLOSSARY.length, 'glossary IDs must be unique');
  for (const entry of GLOSSARY) {
    for (const rel of entry.related) {
      assert.ok(ids.has(rel), `glossary "${entry.id}" has broken related link "${rel}"`);
    }
  }
});

test('all reference table rows have valid glossaryId links', () => {
  for (const tid of TABLE_ORDER) {
    const table = TABLES[tid];
    assert.ok(table, `table "${tid}" missing`);
    for (const row of table.rows) {
      if (row.glossaryId) {
        assert.ok(GLOSSARY_MAP[row.glossaryId], `table "${tid}" row "${row.symbol}" has broken glossaryId "${row.glossaryId}"`);
      }
    }
  }
});

test('all 12 lessons have valid tableIds, confusionIds, and code token glossaryIds', () => {
  assert.equal(LESSONS.length, 12);
  const confusionIds = new Set(CONFUSION_CARDS.map((c) => c.id));
  for (const lesson of LESSONS) {
    for (const tid of lesson.tableIds) {
      assert.ok(TABLES[tid], `lesson "${lesson.id}" missing table "${tid}"`);
    }
    for (const cid of lesson.confusionIds) {
      assert.ok(confusionIds.has(cid), `lesson "${lesson.id}" missing confusion card "${cid}"`);
    }
    for (const line of lesson.codeLines) {
      for (const tok of line.tokens) {
        if (tok.glossaryId) {
          assert.ok(
            GLOSSARY_MAP[tok.glossaryId],
            `lesson "${lesson.id}" line ${line.num} token "${tok.text}" has broken glossaryId "${tok.glossaryId}"`
          );
        }
      }
    }
  }
});

test('all 89 glossary concepts have animated scene specs with at least 4 steps', () => {
  const validFamilies = new Set([
    'sugar_jar',
    'memory_binding',
    'data_type_lab',
    'operator_machine',
    'io_station',
    'flow_track',
    'loop_runner',
    'function_machine',
    'execution_pipeline',
    'error_detective',
  ]);
  assert.equal(GLOSSARY.length, 89);
  for (const entry of GLOSSARY) {
    const spec = CONCEPT_SCENES[entry.id];
    assert.ok(spec, `missing animated scene spec for "${entry.id}"`);
    assert.ok(validFamilies.has(spec.family), `invalid family "${spec.family}" for "${entry.id}"`);
    assert.ok(spec.steps.length >= 4, `scene "${entry.id}" must have >= 4 steps`);
  }
  assert.equal(CONCEPT_SCENES.value.family, 'sugar_jar');
  assert.ok(CONCEPT_SCENES.value.steps.length >= 6);
  assert.ok(CONCEPT_SCENES.value.steps[2].code.includes('sugar_cubes = 3'));
});

test('no standalone glossary example is comment-only and floor_division explains negative infinity', () => {
  for (const entry of GLOSSARY) {
    const nonCommentLines = entry.example
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'));
    assert.ok(nonCommentLines.length > 0, `glossary "${entry.id}" has comment-only example`);
  }
  const floor = GLOSSARY_MAP.floor_division;
  assert.ok(floor.basically.toLowerCase().includes('negative') || floor.why.toLowerCase().includes('negative'));
  assert.ok(floor.example.includes('-7 // 2'));
});

test('translateError maps all core beginner errors to plain-English guidance', () => {
  assert.equal(translateError('Traceback...\nSyntaxError: invalid syntax').type, 'SyntaxError');
  assert.equal(translateError('IndentationError: expected an indented block').type, 'IndentationError');
  const nameErr = translateError("NameError: name 'scor' is not defined");
  assert.equal(nameErr.type, 'NameError');
  assert.ok(nameErr.whatHappened.includes('scor'));
  assert.equal(translateError('TypeError: can only concatenate str').type, 'TypeError');
  assert.equal(translateError("ValueError: invalid literal for int() with base 10: 'abc'").type, 'ValueError');
  assert.equal(translateError('ZeroDivisionError: division by zero').type, 'ZeroDivisionError');
  assert.equal(translateError('_LoopGuardError: LOOP_LIMIT_REACHED').type, 'Loop Guard');
});

test('findGlossaryId resolves exact IDs, terms, and aliases', () => {
  assert.equal(findGlossaryId('modulus'), 'modulus');
  assert.equal(findGlossaryId('remainder'), 'modulus');
  assert.equal(findGlossaryId('BOOLEAN'), 'bool');
  assert.equal(findGlossaryId('nonexistent_xyz'), undefined);
});

test('restricted words never appear in curriculum, tables, glossary, or concept scenes', () => {
  const restricted = /\b(Feynman|David Malan|Malan|Harvard|Stanford|teacher|student|classroom|professor|lecture)\b/i;
  const serialized = JSON.stringify({ LESSONS, TABLES, CONFUSION_CARDS, GLOSSARY, CONCEPT_SCENES });
  assert.equal(restricted.test(serialized), false, 'found restricted term in curriculum data');
});
