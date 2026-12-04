// Minimal hash router. Params live in memory (screens like the player need objects).

const routes = new Map();
let params = {};
let onRender = () => {};

export function route(name, renderFn, { nav = true } = {}) {
  routes.set(name, { renderFn, nav });
}

export function go(name, newParams = {}) {
  params = newParams;
  const target = `#/${name}`;
  if (location.hash === target) render();
  else location.hash = target;
}

export function currentParams() {
  return params;
}

export function setRenderHook(fn) {
  onRender = fn;
}

export function render() {
  const name = location.hash.replace(/^#\//, '') || 'today';
  const entry = routes.get(name) || routes.get('today');
  onRender(routes.has(name) ? name : 'today', entry, params);
}

export function start() {
  window.addEventListener('hashchange', () => render());
  render();
}
