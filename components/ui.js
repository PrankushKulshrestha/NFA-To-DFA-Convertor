// ─── SHARED UI COMPONENTS ────────────────────────────────────────────────────

/**
 * Labelled form field wrapper.
 * Clones its single child and injects consistent input styling.
 */
function InputField({ label, hint, children }) {
  const child    = React.Children.only(children);
  const enhanced = React.cloneElement(child, {
    className: `w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700
      bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-gray-100 font-mono text-sm
      placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-400
      focus:border-transparent transition-colors ${child.props.className || ''}`,
  });
  return (
    <div>
      <label className="block font-heading text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
        {label}
      </label>
      {enhanced}
      {hint && <p className="font-body text-xs text-gray-400 mt-1">{hint}</p>}
    </div>
  );
}

/**
 * Titled card that wraps a graph canvas.
 */
function GraphBox({ title, color, children }) {
  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800">
        <h4 className="font-heading text-xs font-bold uppercase tracking-wide" style={{ color }}>
          {title}
        </h4>
      </div>
      <div className="bg-gray-50 dark:bg-gray-800/40 p-2">
        {children}
      </div>
    </div>
  );
}
