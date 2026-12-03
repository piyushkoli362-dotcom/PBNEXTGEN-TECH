(() => {
  const editor = 'input, textarea, select, [contenteditable], [role="textbox"]';
  const isEditing = event => Boolean(event.composedPath().some(node => node instanceof Element && (node.isContentEditable || node.matches(editor))));
  let armedAt = -Infinity;
  const clear = () => { armedAt = -Infinity; };
  window.addEventListener('blur', clear);
  document.addEventListener('focusin', clear);
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.metaKey || event.shiftKey || isEditing(event) || document.querySelector('dialog[open]')) {
      clear(); return;
    }
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'control') return;
    if (!event.ctrlKey) { clear(); return; }
    if (key === 'v') { armedAt = performance.now(); return; }
    const open = key === 'x' && performance.now() - armedAt <= 1200;
    clear();
    if (!open) return;
    event.preventDefault();
    window.location.assign('/studio?focus=upload');
  });
})();
