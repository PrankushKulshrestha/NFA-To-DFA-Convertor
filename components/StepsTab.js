// ─── STEPS TAB ───────────────────────────────────────────────────────────────

function StepsTab({ result, openStep, setOpenStep }) {
  return (
    <div>
      <p className="font-body text-sm text-gray-500 dark:text-gray-400 mb-4">
        Starting from ε-closure(
        <span className="font-mono text-gray-900 dark:text-white">{result.nfa.startState}</span>)
        = <span className="font-mono text-gray-900 dark:text-white">{result.dfaStartState}</span>
      </p>

      <div className="space-y-2">
        {result.steps.map((step, i) => (
          <div key={i} className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">

            {/* Step header (clickable accordion) */}
            <button
              onClick={() => setOpenStep(openStep === i ? -1 : i)}
              className="w-full px-4 py-3 flex items-center gap-3 text-left bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <span className="w-6 h-6 rounded-full bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-mono font-bold flex items-center justify-center flex-shrink-0">
                {i + 1}
              </span>
              <span className="font-body text-sm text-gray-700 dark:text-gray-200 flex-1">
                Processing&nbsp;
                <span className="font-mono text-gray-900 dark:text-white text-xs">{step.label}</span>
                {result.dfaAcceptStates.includes(step.label) && (
                  <span className="ml-2 text-xs font-mono px-1.5 py-0.5 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200">
                    accept
                  </span>
                )}
              </span>
              <span className="text-gray-400 text-xs">{openStep === i ? '▲' : '▼'}</span>
            </button>

            {/* Step body (expanded) */}
            {openStep === i && (
              <div className="px-4 py-3 bg-white dark:bg-gray-900 space-y-3">
                <p className="font-body text-sm text-gray-600 dark:text-gray-300">
                  NFA states in this subset:&nbsp;
                  {step.subset.map(s => (
                    <code key={s} className="font-mono text-xs bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white px-1.5 py-0.5 rounded mr-1">
                      {s}
                    </code>
                  ))}
                </p>

                {step.transitions.map((t, ti) => (
                  <div key={ti} className="border-l-4 border-gray-400 dark:border-gray-600 pl-3 py-1 space-y-0.5">
                    <p className="font-body text-sm text-gray-600 dark:text-gray-300">
                      On <code className="font-mono text-gray-700 dark:text-gray-400">'{t.symbol}'</code>
                      :&nbsp;move = <code className="font-mono text-xs text-gray-700 dark:text-gray-300">
                        {'{' + (t.moved.join(',') || '') + '}'}
                      </code>
                    </p>
                    <p className="font-body text-sm text-gray-600 dark:text-gray-300">
                      ε-closure = <code className="font-mono text-xs text-gray-700 dark:text-gray-300">
                        {t.closure.length ? `{${t.closure.join(',')}}` : '∅'}
                      </code>
                      &nbsp;→ DFA state <code className="font-mono text-xs font-bold text-gray-900 dark:text-white">
                        {t.to}
                      </code>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
