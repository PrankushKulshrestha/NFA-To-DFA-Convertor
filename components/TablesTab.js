// ─── TABLES TAB ──────────────────────────────────────────────────────────────

function TablesTab({ result }) {
  return (
    <div className="space-y-8">

      {/* DFA transition table */}
      <div>
        <h4 className="font-heading text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
          DFA Transition Table
        </h4>
        <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-4 py-2 text-left font-heading text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide border-b border-gray-200 dark:border-gray-700">
                  DFA State
                </th>
                {result.nfa.alphabet.map(sym => (
                  <th key={sym} className="px-4 py-2 text-left font-heading text-xs text-gray-900 dark:text-white uppercase tracking-wide border-b border-gray-200 dark:border-gray-700">
                    {sym}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.dfaStates.filter(s => s !== '∅').map(s => {
                const isStart  = s === result.dfaStartState;
                const isAccept = result.dfaAcceptStates.includes(s);
                return (
                  <tr key={s} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-4 py-2 font-mono text-gray-900 dark:text-white font-medium">
                      {isStart  && <span className="text-gray-900 dark:text-white mr-1">→</span>}
                      {isAccept && <span className="text-gray-700 dark:text-gray-300 mr-1">*</span>}
                      {s}
                    </td>
                    {result.nfa.alphabet.map(sym => {
                      const t  = result.dfaTransitions.find(x => x.from === s && x.symbol === sym);
                      const to = t ? t.to : '∅';
                      return (
                        <td key={sym} className={`px-4 py-2 font-mono ${to === '∅' ? 'text-gray-400' : 'text-gray-700 dark:text-gray-300'}`}>
                          {to}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="font-mono text-xs text-gray-400 mt-2">
          → start state &nbsp; * accept state &nbsp; ∅ dead/trap state
        </p>
      </div>

      {/* NFA transition table */}
      <div>
        <h4 className="font-heading text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
          Original NFA Transition Table
        </h4>
        <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-4 py-2 text-left font-heading text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide border-b border-gray-200 dark:border-gray-700">
                  NFA State
                </th>
                {[...result.nfa.alphabet, 'ε'].map(sym => (
                  <th key={sym} className="px-4 py-2 text-left font-heading text-xs text-gray-900 dark:text-white uppercase tracking-wide border-b border-gray-200 dark:border-gray-700">
                    {sym}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.nfa.states.map(s => (
                <tr key={s} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="px-4 py-2 font-mono text-gray-900 dark:text-white font-medium">
                    {s === result.nfa.startState         && <span className="mr-1">→</span>}
                    {result.nfa.acceptStates.includes(s) && <span className="text-gray-500 dark:text-gray-400 mr-1">*</span>}
                    {s}
                  </td>
                  {[...result.nfa.alphabet, 'ε'].map(sym => {
                    const targets = result.transMap[`${s},${sym}`] || [];
                    return (
                      <td key={sym} className={`px-4 py-2 font-mono ${targets.length ? 'text-gray-900 dark:text-white' : 'text-gray-400'}`}>
                        {targets.length ? `{${targets.join(',')}}` : '∅'}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
