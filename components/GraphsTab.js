// ─── GRAPHS TAB ──────────────────────────────────────────────────────────────

function GraphsTab({ result, nfaEdges, dfaEdges }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <GraphBox title="Original NFA" color="#111827">
        <Graph
          states={result.nfa.states}
          transitions={nfaEdges}
          startState={result.nfa.startState}
          acceptStates={result.nfa.acceptStates}
          color="#111827"
        />
      </GraphBox>
      <GraphBox title="Resulting DFA" color="#111827">
        <Graph
          states={result.dfaStates.filter(s => s !== '∅')}
          transitions={dfaEdges.filter(e => e.to !== '∅')}
          startState={result.dfaStartState}
          acceptStates={result.dfaAcceptStates}
          color="#111827"
        />
      </GraphBox>
    </div>
  );
}
