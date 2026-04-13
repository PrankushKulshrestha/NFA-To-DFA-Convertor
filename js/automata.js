// ─── AUTOMATA ALGORITHMS ─────────────────────────────────────────────────────

/**
 * Compute the ε-closure of a set of states.
 * Returns all states reachable via zero or more ε-transitions.
 */
function epsilonClosure(states, transMap) {
  const closure = new Set(states);
  const stack = [...states];
  while (stack.length) {
    const s = stack.pop();
    (transMap[`${s},ε`] || []).forEach(t => {
      if (!closure.has(t)) { closure.add(t); stack.push(t); }
    });
  }
  return [...closure].sort();
}

/**
 * Compute the set of states reachable from `states` via a single `symbol` transition.
 */
function move(states, symbol, transMap) {
  const result = new Set();
  states.forEach(s => (transMap[`${s},${symbol}`] || []).forEach(t => result.add(t)));
  return [...result];
}

/**
 * Convert an NFA to a DFA using the Subset Construction algorithm.
 * Returns the DFA definition plus per-step data for visualisation.
 */
function nfaToDfa(nfa) {
  const { alphabet, transitions, startState, acceptStates } = nfa;

  // Build a lookup map: "from,symbol" → [to, ...]
  const transMap = {};
  transitions.forEach(([from, sym, to]) => {
    const key = `${from},${sym}`;
    if (!transMap[key]) transMap[key] = [];
    transMap[key].push(to);
  });

  const startSubset = epsilonClosure([startState], transMap);
  const startLabel  = `{${startSubset.join(',')}}`;

  const dfaStates      = new Map([[startLabel, startSubset]]);
  const dfaTransitions = [];
  const steps          = [];
  const queue          = [startLabel];

  while (queue.length) {
    const currentLabel  = queue.shift();
    const currentSubset = dfaStates.get(currentLabel);
    const stepTrans     = [];

    alphabet.forEach(sym => {
      const moved   = move(currentSubset, sym, transMap);
      const closure = epsilonClosure(moved, transMap);
      const toLabel = closure.length ? `{${closure.join(',')}}` : '∅';

      if (closure.length && !dfaStates.has(toLabel)) {
        dfaStates.set(toLabel, closure);
        queue.push(toLabel);
      }

      dfaTransitions.push({ from: currentLabel, symbol: sym, to: toLabel });
      stepTrans.push({ symbol: sym, moved, closure, to: toLabel });
    });

    steps.push({ label: currentLabel, subset: currentSubset, transitions: stepTrans });
  }

  // A DFA state accepts if any NFA state in its subset is an accept state
  const dfaAcceptStates = [...dfaStates.keys()].filter(label =>
    dfaStates.get(label).some(s => acceptStates.includes(s))
  );

  return {
    dfaStates: [...dfaStates.keys()],
    dfaTransitions,
    dfaStartState: startLabel,
    dfaAcceptStates,
    steps,
    transMap,
  };
}
