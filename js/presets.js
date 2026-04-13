// ─── PRESET EXAMPLES ─────────────────────────────────────────────────────────

const PRESETS = [
  {
    name: "Ends with 'ab'",
    states: "q0,q1,q2", alphabet: "a,b",
    start: "q0", accept: "q2",
    transitions: "q0,a,q0\nq0,b,q0\nq0,a,q1\nq1,b,q2",
  },
  {
    name: "Contains '01'",
    states: "q0,q1,q2", alphabet: "0,1",
    start: "q0", accept: "q2",
    transitions: "q0,0,q0\nq0,1,q0\nq0,0,q1\nq1,1,q2",
  },
  {
    name: "ε-transitions demo",
    states: "q0,q1,q2,q3", alphabet: "a,b",
    start: "q0", accept: "q3",
    transitions: "q0,ε,q1\nq0,a,q2\nq1,b,q3\nq2,ε,q3",
  },
  {
    name: "Contains '11'",
    states: "q0,q1,q2", alphabet: "0,1",
    start: "q0", accept: "q2",
    transitions: "q0,0,q0\nq0,1,q1\nq1,0,q0\nq1,1,q2\nq2,0,q2\nq2,1,q2",
  },
];
