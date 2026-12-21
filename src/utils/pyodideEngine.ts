import { FriendlyError, TraceStep } from '../types';

export type PyodideStatus = 'idle' | 'loading' | 'ready' | 'offline';

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    set: (key: string, value: unknown) => void;
    get: (key: string) => unknown;
    delete: (key: string) => void;
  };
}

declare global {
  interface Window {
    loadPyodide?: (config: { indexURL: string }) => Promise<PyodideInstance>;
  }
}

const PYODIDE_BASE = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
let pyodidePromise: Promise<PyodideInstance> | null = null;
let pyodideInstance: PyodideInstance | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (window.loadPyodide) resolve();
      else existing.addEventListener('load', () => resolve(), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Could not reach Pyodide CDN'));
    document.head.appendChild(script);
  });
}

export async function ensurePyodide(
  onStatus?: (status: PyodideStatus) => void
): Promise<PyodideInstance | null> {
  if (pyodideInstance) {
    onStatus?.('ready');
    return pyodideInstance;
  }
  if (!pyodidePromise) {
    onStatus?.('loading');
    pyodidePromise = (async () => {
      await loadScript(`${PYODIDE_BASE}pyodide.js`);
      if (!window.loadPyodide) throw new Error('Pyodide loader unavailable');
      const inst = await window.loadPyodide({ indexURL: PYODIDE_BASE });
      pyodideInstance = inst;
      onStatus?.('ready');
      return inst;
    })().catch((err) => {
      console.warn('Pyodide offline fallback:', err);
      pyodidePromise = null;
      onStatus?.('offline');
      throw err;
    });
  }
  try {
    return await pyodidePromise;
  } catch {
    return null;
  }
}

export function translateError(rawError: string): FriendlyError {
  const lines = rawError
    .trim()
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const lastLine = lines[lines.length - 1] || rawError.trim();

  if (lastLine.includes('SyntaxError')) {
    return {
      type: 'SyntaxError',
      rawLine: lastLine,
      whatHappened: 'Python could not read one line because of a grammar typo.',
      howToFix: 'Check for a missing closing quote (" or \'), missing closing bracket ), or missing colon : at the end of if/for/while/def. Also peek one line above!',
      glossaryId: 'syntax_error',
    };
  }
  if (lastLine.includes('IndentationError') || lastLine.includes('TabError')) {
    return {
      type: 'IndentationError',
      rawLine: lastLine,
      whatHappened: 'The leading spaces at the start of a line do not line up cleanly.',
      howToFix: 'Use exactly 4 spaces for lines inside if, elif, else, for, while, or def blocks—and keep matching lines aligned equally.',
      glossaryId: 'indent_error',
    };
  }
  if (lastLine.includes('NameError')) {
    const match = lastLine.match(/name '([^']+)'/);
    const missing = match ? match[1] : 'that name';
    return {
      type: 'NameError',
      rawLine: lastLine,
      whatHappened: `Python does not recognize "${missing}" yet.`,
      howToFix: `Check spelling and capitalization (print vs Print, True vs true), make sure you created "${missing}" above, or wrap plain text words in quotes.`,
      glossaryId: 'name_error',
    };
  }
  if (lastLine.includes('TypeError')) {
    return {
      type: 'TypeError',
      rawLine: lastLine,
      whatHappened: 'You mixed two incompatible data types (like adding text and a number directly).',
      howToFix: 'Use an f-string like f"Total: {x}", convert text from input() with int() or float(), or check each variable with type().',
      glossaryId: 'type_error',
    };
  }
  if (lastLine.includes('ValueError')) {
    return {
      type: 'ValueError',
      rawLine: lastLine,
      whatHappened: 'The data type was fine, but the text/content inside could not be converted.',
      howToFix: 'int() only accepts pure whole digits (like "42"). Use float() for decimals like "3.5" and remove currency symbols like ₹ first.',
      glossaryId: 'value_error',
    };
  }
  if (lastLine.includes('ZeroDivisionError')) {
    return {
      type: 'ZeroDivisionError',
      rawLine: lastLine,
      whatHappened: 'Your code tried to divide by 0 (using /, //, or %), which math cannot do.',
      howToFix: 'Make sure the number on the right side is greater than 0, or wrap the division inside an if check first.',
      glossaryId: 'zero_div_error',
    };
  }
  if (lastLine.includes('LOOP_LIMIT_REACHED') || lastLine.includes('RecursionError')) {
    return {
      type: 'Loop Guard',
      rawLine: 'Stopped safely after reaching maximum steps.',
      whatHappened: 'A loop or recursive call kept running without stopping (likely an infinite loop).',
      howToFix: 'Make sure your while loop updates the variable inside it (like count += 1) or reaches a break condition.',
      glossaryId: 'infinite_loop',
    };
  }

  return {
    type: lastLine.split(':')[0] || 'RuntimeError',
    rawLine: lastLine,
    whatHappened: 'Python stopped while executing your code.',
    howToFix: 'Check the highlighted line number and inspect what values each variable holds right before it.',
    glossaryId: 'traceback',
  };
}

export interface RunResult {
  stdout: string;
  error: FriendlyError | null;
  rawError: string | null;
  traceSteps: TraceStep[];
}

/**
 * Runs real CPython 3.12 code via Pyodide with:
 * - Async inline input() rewritten via Python AST (never uses browser prompt())
 * - Infinite-loop tick guard (interrupts `while True: pass`)
 * - Optional sys.settrace recording (up to 200 real snapshots)
 */
export async function runRealPython(
  code: string,
  options: {
    trace: boolean;
    onInput: (prompt: string) => Promise<string>;
    onStdout?: (chunk: string) => void;
    onStatus?: (status: PyodideStatus) => void;
  }
): Promise<RunResult> {
  const py = await ensurePyodide(options.onStatus);
  if (!py) {
    return {
      stdout: '',
      error: {
        type: 'Offline Mode',
        rawLine: 'Real Python engine (Pyodide CDN) could not load right now.',
        whatHappened: 'The browser could not download CPython 3.12 WebAssembly.',
        howToFix: 'All lessons, interactive tables, visual stories, mini-projects, and quizzes still work 100% offline. Reconnect to run live Python.',
      },
      rawError: 'Pyodide unavailable offline',
      traceSteps: [],
    };
  }

  const stdoutBuffer: string[] = [];
  const bridgeStdout = (text: string) => {
    stdoutBuffer.push(text);
    options.onStdout?.(text);
  };
  const bridgeInput = async (promptText: string) => {
    const val = await options.onInput(promptText);
    return val;
  };

  py.globals.set('__py_user_code', code);
  py.globals.set('__py_use_trace', options.trace);
  py.globals.set('__py_js_stdout', bridgeStdout);
  py.globals.set('__py_js_input', bridgeInput);

  const runnerScript = `
import ast, io, json, sys, traceback

class _BridgeIO(io.TextIOBase):
    def write(self, s):
        if s:
            __py_js_stdout(str(s))
        return len(s)
    def flush(self):
        pass

class _LoopGuardError(RuntimeError):
    pass

_MAX_TICKS = 4000
_ticks = [0]

def __py_tick():
    _ticks[0] += 1
    if _ticks[0] > _MAX_TICKS:
        raise _LoopGuardError("LOOP_LIMIT_REACHED")

class _AsyncInputAndGuardTransformer(ast.NodeTransformer):
    def _wrap_body(self, body):
        tick_stmt = ast.Expr(value=ast.Call(func=ast.Name(id='__py_tick', ctx=ast.Load()), args=[], keywords=[]))
        return [tick_stmt] + body

    def visit_While(self, node):
        self.generic_visit(node)
        node.body = self._wrap_body(node.body)
        return node

    def visit_For(self, node):
        self.generic_visit(node)
        node.body = self._wrap_body(node.body)
        return node

    def visit_Call(self, node):
        self.generic_visit(node)
        if isinstance(node.func, ast.Name) and node.func.id == 'input':
            node.func = ast.Name(id='__py_async_input', ctx=ast.Load())
            return ast.Await(value=node)
        return node

    def visit_FunctionDef(self, node):
        # Convert functions that call input() into async? For simplicity keep sync unless top-level
        self.generic_visit(node)
        # If body contains Await, upgrade to AsyncFunctionDef
        if any(isinstance(n, ast.Await) for n in ast.walk(node)):
            new_node = ast.AsyncFunctionDef(
                name=node.name,
                args=node.args,
                body=node.body,
                decorator_list=node.decorator_list,
                returns=node.returns,
                type_comment=getattr(node, 'type_comment', None),
            )
            return ast.copy_location(new_node, node)
        return node

async def __py_async_input(prompt=""):
    if prompt:
        __py_js_stdout(str(prompt))
    ans = await __py_js_input(str(prompt))
    __py_js_stdout(str(ans) + "\\n")
    return str(ans)

async def __py_exec_runner():
    old_stdout = sys.stdout
    buf = io.StringIO()
    captured_steps = []
    out_text = []

    class _DualIO(io.TextIOBase):
        def write(self, s):
            if s:
                out_text.append(str(s))
                __py_js_stdout(str(s))
            return len(s)
        def flush(self):
            pass

    def _safe_repr(v):
        try:
            r = repr(v)
            return r[:42] + ("..." if len(r) > 42 else "")
        except Exception:
            return "<obj>"

    def _tracer(frame, event, arg):
        if frame.f_code.co_filename != "<user_code>":
            return _tracer
        if event in ("line", "return") and len(captured_steps) < 200:
            clean_locals = {}
            for k, v in list(frame.f_locals.items()):
                if k.startswith("__") or k in ("ast", "sys", "io", "json", "traceback"):
                    continue
                if callable(v) and not isinstance(v, (int, float, str, bool)):
                    clean_locals[k] = {"value": f"<fn {k}>", "type": "function"}
                else:
                    clean_locals[k] = {"value": _safe_repr(v), "type": type(v).__name__}
            captured_steps.append({
                "step": len(captured_steps) + 1,
                "line": frame.f_lineno,
                "event": event,
                "locals": clean_locals,
                "stdout": "".join(out_text),
            })
        return _tracer

    sys.stdout = _DualIO()
    err_str = None
    try:
        tree = ast.parse(__py_user_code, filename="<user_code>", mode="exec")
        transformer = _AsyncInputAndGuardTransformer()
        tree = transformer.visit(tree)
        # Wrap module body into an async function so top-level await input() works
        # Preserve original line numbers!
        has_await = any(isinstance(n, ast.Await) for n in ast.walk(tree))
        ns = {"__name__": "__main__", "__py_tick": __py_tick, "__py_async_input": __py_async_input}
        if has_await:
            wrapper = ast.AsyncFunctionDef(
                name="__py_user_main",
                args=ast.arguments(posonlyargs=[], args=[], kwonlyargs=[], kw_defaults=[], defaults=[]),
                body=tree.body,
                decorator_list=[],
            )
            mod = ast.Module(body=[wrapper], type_ignores=[])
            ast.fix_missing_locations(mod)
            code_obj = compile(mod, filename="<user_code>", mode="exec")
            exec(code_obj, ns)
            await ns["__py_user_main"]()
        else:
            ast.fix_missing_locations(tree)
            code_obj = compile(tree, filename="<user_code>", mode="exec")
            if __py_use_trace:
                sys.settrace(_tracer)
            try:
                exec(code_obj, ns)
            finally:
                sys.settrace(None)
    except Exception:
        sys.settrace(None)
        err_str = traceback.format_exc()
    finally:
        sys.stdout = old_stdout

    return json.dumps({
        "stdout": "".join(out_text),
        "error": err_str,
        "traceSteps": captured_steps,
    })

await __py_exec_runner()
`;

  try {
    const rawJson = (await py.runPythonAsync(runnerScript)) as string;
    const parsed = JSON.parse(rawJson) as {
      stdout: string;
      error: string | null;
      traceSteps: TraceStep[];
    };
    return {
      stdout: parsed.stdout || stdoutBuffer.join(''),
      error: parsed.error ? translateError(parsed.error) : null,
      rawError: parsed.error,
      traceSteps: parsed.traceSteps || [],
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      stdout: stdoutBuffer.join(''),
      error: translateError(msg),
      rawError: msg,
      traceSteps: [],
    };
  }
}
