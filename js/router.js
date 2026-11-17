// Tiny shared registry so modules can register click handlers and trigger renders
// without importing each other.
export const actions = {};
let renderFn = () => {};
export const setRender = (fn) => { renderFn = fn; };
export const rerender = () => renderFn();
export function go(hash) {
  if (location.hash === hash) renderFn();
  else location.hash = hash;
}
