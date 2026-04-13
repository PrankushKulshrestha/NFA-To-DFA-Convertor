// ─── RESULT PANEL ────────────────────────────────────────────────────────────

/**
 * Shows the conversion output: stats bar, tab switcher, and the active tab content.
 * Rendered only once a result exists.
 */
function ResultPanel({ result, nfaEdges, dfaEdges }) {
  const [tab,      setTab]      = React.useState('graphs'); // 'graphs' | 'tables' | 'steps'
  const [openStep, setOpenStep] = React.useState(0);

  // Reset to graphs tab whenever a new result arrives
  React.useEffect(() => { setTab('graphs'); setOpenStep(0); }, [result]);

  if (!result) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col items-center justify-center h-72 text-center px-6">
        <div className="text-5xl mb-3 opacity-20 select-none">⇒</div>
        <h3 className="font-heading text-lg font-bold text-gray-600 dark:text-gray-300 mb-1">Ready to Convert</h3>
        <p className="font-body text-sm text-gray-400 max-w-xs">
          Fill in the NFA on the left and click "Convert to DFA", or try a quick example above.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">

      {/* Stats bar */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm px-5 py-4 flex flex-wrap gap-6">
        {[
          ['NFA States', result.nfa.states.length,      'text-gray-900 dark:text-white'],
          ['DFA States', result.dfaStates.length,       'text-gray-900 dark:text-white'],
          ['Alphabet',   result.nfa.alphabet.length,    'text-gray-900 dark:text-white'],
          ['Accept',     result.dfaAcceptStates.length, 'text-gray-900 dark:text-white'],
        ].map(([label, value, color]) => (
          <div key={label} className="text-center min-w-[60px]">
            <div className={`font-heading text-2xl font-extrabold ${color}`}>{value}</div>
            <div className="font-body text-xs text-gray-400">{label}</div>
          </div>
        ))}
      </div>

      {/* Tab panel */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">

        {/* Tab buttons */}
        <div className="flex border-b border-gray-100 dark:border-gray-800">
          {['graphs', 'tables', 'steps'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 py-3 text-sm font-heading font-semibold capitalize transition-colors
                ${tab === t
                  ? 'text-gray-900 dark:text-white border-b-2 border-gray-900 dark:border-white bg-gray-50 dark:bg-gray-800'
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
              {t}
            </button>
          ))}
        </div>

        <div className="p-5">
          {tab === 'graphs' && (
            <GraphsTab result={result} nfaEdges={nfaEdges} dfaEdges={dfaEdges} />
          )}
          {tab === 'tables' && (
            <TablesTab result={result} />
          )}
          {tab === 'steps' && (
            <StepsTab result={result} openStep={openStep} setOpenStep={setOpenStep} />
          )}
        </div>
      </div>

    </div>
  );
}
