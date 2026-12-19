// ============================================================
// FitPath — hash router
// ============================================================

const routes = [];
let currentRoute = null;
let outlet = null;
let cleanupFn = null;

export function defineRoute(pattern, handler, opts = {}) {
  // pattern like '/session/:day' or '/coach/student/:id'
  const keys = [];
  const regex = new RegExp(
    '^' + pattern.replace(/:[^/]+/g, m => { keys.push(m.slice(1)); return '([^/]+)'; }) + '$'
  );
  routes.push({ pattern, regex, keys, handler, opts });
}

export function setOutlet(el) {
  outlet = el;
}

export function navigate(path, { replace = false } = {}) {
  const target = '#' + path;
  if (replace) history.replaceState(null, '', target);
  else location.hash = path;
}

export function currentPath() {
  return location.hash.replace(/^#/, '') || '/';
}

export function onRouteChange() {
  const path = currentPath();
  let matched = null;
  let params = {};
  for (const r of routes) {
    const m = path.match(r.regex);
    if (m) {
      matched = r;
      r.keys.forEach((k, i) => { params[k] = decodeURIComponent(m[i + 1]); });
      break;
    }
  }

  if (!matched) {
    navigate('/');
    return;
  }

  // Run cleanup from previous route
  if (cleanupFn) {
    try { cleanupFn(); } catch (e) { console.warn('[router] cleanup error', e); }
    cleanupFn = null;
  }

  // Route guards
  if (matched.opts.guard && !matched.opts.guard(params)) {
    navigate(matched.opts.redirect || '/');
    return;
  }

  // Render
  if (!outlet) return;
  outlet.innerHTML = '';
  const result = matched.handler({ params, outlet });
  if (typeof result === 'function') cleanupFn = result;
  currentRoute = matched;

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'instant' });
}

export function startRouter() {
  window.addEventListener('hashchange', onRouteChange);
  onRouteChange();
}
