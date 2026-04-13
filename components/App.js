// ─── APP (ROOT COMPONENT) ────────────────────────────────────────────────────

function App() {
  const { useState, useEffect, useCallback } = React;

  // Persist theme preference
  const [dark, setDark] = useState(() =>
    localStorage.getItem('theme') === 'dark' ||
    (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)
  );

  // NFA form fields
  const [states,       setStates]       = useState('q0,q1,q2');
  const [alphabet,     setAlphabet]     = useState('a,b');
  const [startState,   setStartState]   = useState('q0');
  const [acceptStates, setAcceptStates] = useState('q2');
  const [transInput,   setTransInput]   = useState('q0,a,q0\nq0,b,q0\nq0,a,q1\nq1,b,q2');

  // Result and error state
  const [result, setResult] = useState(null);
  const [error,  setError]  = useState('');

  // Apply dark mode to <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  // FIX: wrap convert in useCallback so the keydown handler always has a fresh reference
  const convert = useCallback(() => {
    setError('');
    try {
      const stateList  = states.split(',').map(s => s.trim()).filter(Boolean);
      const alphaList  = alphabet.split(',').map(s => s.trim()).filter(Boolean);
      const acceptList = acceptStates.split(',').map(s => s.trim()).filter(Boolean);
      const start      = startState.trim();

      if (!stateList.length) throw new Error('Enter at least one state.');
      if (!alphaList.length)  throw new Error('Enter at least one alphabet symbol.');
      if (!start)             throw new Error('Enter a start state.');
      if (!stateList.includes(start))
        throw new Error(`Start state "${start}" is not in the states list.`);

      const transLines  = transInput.split('\n').map(l => l.trim()).filter(Boolean);
      const transitions = transLines.map((line, i) => {
        const parts = line.split(',').map(p => p.trim());
        if (parts.length !== 3)
          throw new Error(`Line ${i + 1}: Expected "state,symbol,state", got "${line}"`);
        const [from, sym, to] = parts;
        if (!stateList.includes(from)) throw new Error(`Line ${i + 1}: "${from}" is not in states.`);
        if (!stateList.includes(to))   throw new Error(`Line ${i + 1}: "${to}" is not in states.`);
        if (sym !== 'ε' && !alphaList.includes(sym))
          throw new Error(`Line ${i + 1}: Symbol "${sym}" not in alphabet. Use ε for epsilon.`);
        return [from, sym, to];
      });

      const nfa = { states: stateList, alphabet: alphaList, transitions, startState: start, acceptStates: acceptList };
      setResult({ nfa, ...nfaToDfa(nfa) });
      setTimeout(() => document.getElementById('result')?.scrollIntoView({ behavior: 'smooth' }), 80);
    } catch (e) {
      setError(e.message);
    }
  }, [states, alphabet, startState, acceptStates, transInput]);

  // FIX: depend on convert so the handler is never stale
  useEffect(() => {
    const handler = e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') convert(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [convert]);

  function loadPreset(p) {
    setStates(p.states);
    setAlphabet(p.alphabet);
    setStartState(p.start);
    setAcceptStates(p.accept);
    setTransInput(p.transitions);
    setResult(null);
    setError('');
  }

  // Flatten transitions for the graph components
  const nfaEdges = result ? result.nfa.transitions.map(([from, symbol, to]) => ({ from, symbol, to })) : [];
  const dfaEdges = result ? result.dfaTransitions : [];

  return (
    <div className="min-h-screen font-body">

      {/* ── HEADER ── */}
      <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gray-900 flex items-center justify-center text-white text-xs font-mono font-bold select-none">
              N→D
            </div>
            <h1 className="font-heading text-lg font-bold text-gray-900 dark:text-white">
              NFA <span className="text-gray-900 dark:text-white">→</span> DFA Visualizer
            </h1>
          </div>
          <button
            onClick={() => setDark(d => !d)}
            className="px-3 py-1.5 text-sm font-body rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            {dark ? '☀ Light' : '☽ Dark'}
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">

        {/* ── HERO ── */}
        <div className="text-center mb-10">
          <span className="inline-block font-mono text-xs font-semibold tracking-widest uppercase text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full mb-4">
            Subset Construction Method
          </span>
          <h2 className="font-heading text-4xl font-extrabold text-gray-900 dark:text-white mb-3">
            Convert NFA to DFA
          </h2>
          <p className="font-body text-gray-500 dark:text-gray-400 max-w-lg mx-auto leading-relaxed">
            Visualize how NFA states combine into DFA states step by step,
            including ε-closure computation and transition tables.
          </p>
        </div>

        {/* ── PRESETS ── */}
        <div className="mb-8 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm px-5 py-4">
          <p className="font-heading text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-3">
            Quick Examples
          </p>
          {/* FIX: clean up the broken Tailwind class string on preset buttons */}
          <div className="flex flex-wrap gap-2">
            {PRESETS.map(p => (
              <button key={p.name} onClick={() => loadPreset(p)}
                className="px-3 py-1.5 text-sm font-body rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:border-gray-500 hover:bg-gray-100 dark:hover:border-gray-500 dark:hover:bg-gray-700 transition-all">
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {/* ── TWO COLUMN: INPUT | RESULT ── */}
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6 items-start">

          {/* LEFT: INPUT PANEL */}
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
            <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800">
              <h3 className="font-heading text-base font-bold text-gray-800 dark:text-white">
                Define the NFA
              </h3>
            </div>
            <div className="px-5 py-4 space-y-4">

              <InputField label="States" hint="Comma-separated  e.g. q0,q1,q2">
                <input value={states} onChange={e => setStates(e.target.value)} placeholder="q0,q1,q2" />
              </InputField>

              <InputField label="Alphabet" hint="e.g. a,b  — use ε for epsilon transitions">
                <input value={alphabet} onChange={e => setAlphabet(e.target.value)} placeholder="a,b" />
              </InputField>

              <div className="grid grid-cols-2 gap-3">
                <InputField label="Start State">
                  <input value={startState} onChange={e => setStartState(e.target.value)} placeholder="q0" />
                </InputField>
                <InputField label="Accept States">
                  <input value={acceptStates} onChange={e => setAcceptStates(e.target.value)} placeholder="q2" />
                </InputField>
              </div>

              <InputField label="Transitions" hint="One per line: from,symbol,to">
                <textarea rows={7} value={transInput} onChange={e => setTransInput(e.target.value)}
                  placeholder={"q0,a,q1\nq1,b,q2\n..."} className="resize-y" />
              </InputField>

              {/* Validation error */}
              {error && (
                <div className="rounded-lg border border-red-200 dark:border-red-700 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-4 py-3 text-sm font-body">
                  ⚠ {error}
                </div>
              )}

              {/* Convert button */}
              <button onClick={convert}
                className="w-full py-2.5 bg-gray-900 hover:bg-gray-700 active:scale-95 text-white text-sm font-heading font-semibold rounded-lg transition-all">
                Convert to DFA →
              </button>
              <p className="text-center text-xs font-mono text-gray-400">Ctrl + Enter</p>

            </div>
          </div>

          {/* RIGHT: RESULT PANEL */}
          <div id="result">
            <ResultPanel result={result} nfaEdges={nfaEdges} dfaEdges={dfaEdges} />
          </div>

        </div>

        {/* ── SUBSET CONSTRUCTION: STEP-BY-STEP GUIDE ── */}
        <section className="mt-14">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-gray-200 dark:to-gray-700" />
            <h2 className="font-heading text-xl font-bold text-gray-800 dark:text-white whitespace-nowrap">
              How Subset Construction Works
            </h2>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-gray-200 dark:to-gray-700" />
          </div>

          <div className="relative">
            <div className="absolute left-6 top-8 bottom-8 w-px bg-gray-300 dark:bg-gray-700 hidden sm:block" />
            <div className="space-y-4">
              {[
                {
                  step: '01',
                  title: 'Identify the start state',
                  body: "Take the NFA's start state and compute its ε-closure — all states reachable via ε-transitions alone (including itself). This set becomes the DFA's start state.",
                  tag: 'ε-closure(q₀)',
                },
                {
                  step: '02',
                  title: 'Process each unvisited DFA state',
                  body: "Pick any DFA state (a subset of NFA states) that hasn't been processed yet. For each symbol in the alphabet, compute where the NFA can go from any state in this subset.",
                  tag: 'move(S, a)',
                },
                {
                  step: '03',
                  title: 'Apply ε-closure to every result',
                  body: 'After computing move(S, a), take the ε-closure of the result. This gives you the new DFA state for that symbol. If the result is empty, it becomes the dead/trap state ∅.',
                  tag: 'ε-closure(move(S, a))',
                },
                {
                  step: '04',
                  title: 'Add new states to the worklist',
                  body: "If the resulting subset hasn't been seen before, add it to the list of DFA states to process. Repeat steps 2–4 until every DFA state has been fully processed.",
                  tag: 'repeat until done',
                },
                {
                  step: '05',
                  title: 'Mark accept states',
                  body: 'Any DFA state whose subset contains at least one NFA accept state is itself an accept state in the DFA.',
                  tag: 'S ∩ F ≠ ∅',
                },
                {
                  step: '06',
                  title: 'Result: an equivalent DFA',
                  body: 'The completed DFA accepts exactly the same language as the original NFA. Unreachable subsets are never generated, so the DFA is often much smaller than the theoretical 2ⁿ worst case.',
                  tag: 'L(DFA) = L(NFA)',
                },
              ].map(({ step, title, body, tag }) => (
                <div key={step} className="flex gap-5 items-start">
                  <div className="relative z-10 flex-shrink-0 w-12 h-12 rounded-full bg-gray-900 dark:bg-white flex items-center justify-center shadow-md">
                    <span className="font-mono text-xs font-bold text-white dark:text-gray-900">{step}</span>
                  </div>
                  <div className="flex-1 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm px-5 py-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="flex-1">
                      <h3 className="font-heading text-sm font-bold text-gray-800 dark:text-white mb-1">{title}</h3>
                      <p className="font-body text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{body}</p>
                    </div>
                    <span className="self-start flex-shrink-0 font-mono text-xs px-2.5 py-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                      {tag}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── THEORY REFERENCE ── */}
        <section className="mt-14">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-gray-200 dark:to-gray-700" />
            <h2 className="font-heading text-xl font-bold text-gray-800 dark:text-white whitespace-nowrap">
              Theory Reference
            </h2>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-gray-200 dark:to-gray-700" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: '⊂', title: 'Subset Construction',
                text: 'Each DFA state corresponds to a subset of NFA states. The resulting DFA accepts exactly the same language as the original NFA.',
                accent: 'border-t-2 border-gray-900 dark:border-gray-400' },
              { icon: 'ε', title: 'ε-Closure',
                text: 'The set of all states reachable from a given state using only ε (epsilon) transitions, including the state itself.',
                accent: 'border-t-2 border-gray-700 dark:border-gray-500' },
              { icon: '2ⁿ', title: 'Worst-Case Complexity',
                text: 'An n-state NFA can produce at most 2ⁿ DFA states. In practice, unreachable subsets are skipped, so DFAs are usually smaller.',
                accent: 'border-t-2 border-gray-500 dark:border-gray-600' },
              { icon: '∅', title: 'Dead / Trap State',
                text: 'The empty subset ∅ is a non-accepting trap state. Any transition into it loops there forever with no way to accept.',
                accent: 'border-t-2 border-gray-400 dark:border-gray-700' },
            ].map(card => (
              <div key={card.title} className={`bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm p-5 ${card.accent}`}>
                <div className="font-mono text-2xl text-gray-900 dark:text-white mb-3">{card.icon}</div>
                <h3 className="font-heading text-sm font-bold text-gray-800 dark:text-white mb-1.5">{card.title}</h3>
                <p className="font-body text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{card.text}</p>
              </div>
            ))}
          </div>
        </section>

        <footer className="mt-14 mb-6 text-center font-mono text-xs text-gray-400 dark:text-gray-600">
          NFA → DFA Visualizer &nbsp;·&nbsp; Subset Construction Method
        </footer>

      </main>
    </div>
  );
}
