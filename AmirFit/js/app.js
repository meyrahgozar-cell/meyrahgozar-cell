// ============================================================
// FitPath — bootstrap, shell, routes (bulletproof version)
// ============================================================

import { initStore, getState, setUser, clearUser } from './store.js';
import { defineRoute, matchRoute, navigate, currentPath } from './router.js';
import { ICONS, toast, escapeHTML, isOnline } from './ui.js';
import { getSession, onAuthChange, fetchProfile, syncAll } from './supabase.js';

// ---- Views ----
import { renderLanding } from './views/landing.js';
import { renderOnboarding } from './views/onboarding.js';
import { renderResult } from './views/result.js';
import { renderPlan } from './views/plan.js';
import { renderSession } from './views/session.js';
import { renderDashboard } from './views/dashboard.js';
import { renderLeaderboard } from './views/leaderboard.js';
import { renderCoachDesk } from './views/coach.js';
import { renderProfile } from './views/profile.js';
import { renderCoherence } from './views/coherence.js';
import { renderCamera } from './views/camera.js';
import { renderClips } from './views/clips.js';

console.log('[FitPath] app.js loaded');

// ------------------------------------------------------------
// Boot
// ------------------------------------------------------------
try {
  initStore();
} catch (e) {
  console.error('[FitPath] initStore failed', e);
}

const appRoot = document.getElementById('app');
if (!appRoot) {
  console.error('[FitPath] #app not found in DOM');
  throw new Error('#app element missing');
}

// ------------------------------------------------------------
// Shell
// ------------------------------------------------------------
function buildNav(isCoach) {
  if (isCoach) {
    return [
      { path: '/coach',       icon: 'coach',  label: 'میز مربی' },
      { path: '/leaderboard', icon: 'trophy', label: 'رتبه‌بندی' },
      { path: '/profile',     icon: 'user',   label: 'پروفایل' },
    ];
  }
  return [
    { path: '/dashboard',   icon: 'home',   label: 'خانه' },
    { path: '/plan',        icon: 'plan',   label: 'برنامه' },
    { path: '/leaderboard', icon: 'trophy', label: 'رتبه‌بندی' },
    { path: '/profile',     icon: 'user',   label: 'پروفایل' },
  ];
}

function renderShell(outlet) {
  const state = getState();
  const isCoach = state.profile?.role === 'coach' || state.user?.role === 'coach';
  const path = currentPath();
  const name = state.profile?.name || state.user?.name || 'کاربر مهمان';
  const roleLabel = isCoach ? 'مربی' : 'شاگرد';
  const nav = buildNav(isCoach);
  const active = (p) => path === p || path.startsWith(p + '/');

  outlet.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="sidebar-logo"><i>F</i> FitPath</div>
        ${nav.map(n => `
          <a class="side-link ${active(n.path) ? 'act' : ''}" href="#${n.path}">
            <span class="ic">${ICONS[n.icon]}</span>
            ${n.label}
          </a>
        `).join('')}
        <div class="side-footer">
          <div class="who">
            <span class="av">${escapeHTML(name[0] || '?')}</span>
            <div><b>${escapeHTML(name)}</b><small>${roleLabel}</small></div>
          </div>
        </div>
      </aside>
      <div class="main">
        <header class="appbar" id="appbar"></header>
        <main class="view" id="view-outlet"></main>
      </div>
    </div>
    <nav class="tabbar">
      ${nav.map(n => `
        <a href="#${n.path}" class="${active(n.path) ? 'act' : ''}">
          <span class="ic">${ICONS[n.icon]}</span>
          ${n.label}
        </a>
      `).join('')}
    </nav>
  `;
  return {
    viewOutlet: outlet.querySelector('#view-outlet'),
    appbar: outlet.querySelector('#appbar'),
  };
}

function setAppbar(appbar, { title = '', back = null, right = '', logo = false } = {}) {
  appbar.innerHTML = `
    ${back ? `<button class="back" type="button" data-back>${ICONS.back}</button>` : ''}
    ${logo ? `<span class="logo"><i>F</i> FitPath</span>` : `<span class="title">${escapeHTML(title)}</span>`}
    <span class="sp"></span>
    ${right}
    <span class="sync-dot ${isOnline() ? '' : 'off'}" title="${isOnline() ? 'آنلاین' : 'آفلاین'}"></span>
  `;
  if (back) {
    appbar.querySelector('[data-back]').addEventListener('click', () => {
      if (typeof back === 'function') back();
      else history.back();
    });
  }
}

// ------------------------------------------------------------
// Guards
// ------------------------------------------------------------
const hasAnswers = () => !!getState().answers;
const hasPlan    = () => !!getState().plan;
const hasSession = () => !!getState().currentSession;
const isCoachUser = () => {
  const s = getState();
  return s.profile?.role === 'coach' || s.user?.role === 'coach' || !!s.coach?.demoMode;
};

function shellRoute(renderer) {
  return ({ params, outlet }) => {
    const { viewOutlet, appbar } = renderShell(outlet);
    return renderer({ params, viewOutlet, appbar, setAppbar: (o) => setAppbar(appbar, o) });
  };
}

// ------------------------------------------------------------
// Routes
// ------------------------------------------------------------
defineRoute('/',           renderLanding,    { fullscreen: true });
defineRoute('/onboarding', renderOnboarding, { fullscreen: true });

defineRoute('/result',    shellRoute(renderResult),    { guard: hasAnswers, redirect: '/onboarding' });
defineRoute('/plan',      shellRoute(renderPlan),      { guard: hasPlan,    redirect: '/onboarding' });
defineRoute('/session',   shellRoute(renderSession),   { guard: hasSession, redirect: '/plan' });
defineRoute('/dashboard', shellRoute(renderDashboard), { guard: hasPlan,    redirect: '/onboarding' });

defineRoute('/leaderboard', shellRoute(renderLeaderboard), { guard: hasAnswers, redirect: '/onboarding' });

defineRoute('/coach',              shellRoute(renderCoachDesk), { guard: isCoachUser, redirect: '/profile' });
defineRoute('/coach/student/:id',  shellRoute(renderCoachDesk), { guard: isCoachUser, redirect: '/profile' });

defineRoute('/profile',          shellRoute(renderProfile),   {});
defineRoute('/coherence/:id',    shellRoute(renderCoherence), { guard: hasPlan,    redirect: '/onboarding' });
defineRoute('/camera/:exerciseId', shellRoute(renderCamera),  { guard: hasSession, redirect: '/plan' });
defineRoute('/clips',            shellRoute(renderClips),     { guard: hasAnswers, redirect: '/onboarding' });

// ------------------------------------------------------------
// Render loop
// ------------------------------------------------------------
let currentCleanup = null;

function render() {
  try {
    const path = currentPath();
    const match = matchRoute(path);
    if (!match) { navigate('/'); return; }

    if (match.route.opts.guard && !match.route.opts.guard(match.params)) {
      navigate(match.route.opts.redirect || '/');
      return;
    }

    if (currentCleanup) {
      try { currentCleanup(); } catch (e) { console.warn('[app] cleanup', e); }
      currentCleanup = null;
    }

    appRoot.innerHTML = '';
    const result = match.route.handler({ params: match.params, outlet: appRoot });
    if (typeof result === 'function') currentCleanup = result;
    window.scrollTo({ top: 0, behavior: 'instant' });
  } catch (e) {
    console.error('[FitPath] render error', e);
    appRoot.innerHTML = `
      <div style="padding:40px 20px;max-width:600px;margin:0 auto;font-family:Vazirmatn,sans-serif;direction:rtl;color:#eef3ef">
        <h2 style="color:#ff6a3d;margin-bottom:12px">خطا در نمایش صفحه</h2>
        <pre style="background:#161c18;border:1px solid #26312a;border-radius:12px;padding:12px;font-size:11px;direction:ltr;overflow:auto;white-space:pre-wrap;color:#98a69d">${escapeHTML(String(e?.stack || e?.message || e))}</pre>
        <button onclick="location.hash='/';location.reload()" style="margin-top:14px;padding:10px 16px;background:#c8f751;color:#0b0f0a;border:none;border-radius:10px;font-weight:700;cursor:pointer">بازگشت به خانه</button>
      </div>
    `;
  }
}

window.addEventListener('hashchange', render);
window.addEventListener('online',  () => { render(); toast('اتصال برگشت'); syncAll().catch(() => {}); });
window.addEventListener('offline', () => { render(); toast('آفلاین شدی', 'err'); });

// ------------------------------------------------------------
// Auth bootstrap — render() ALWAYS runs, no matter what fails
// ------------------------------------------------------------
function safeAuthBootstrap() {
  // Try session bootstrap — never blocks render
  (async () => {
    try {
      const session = await getSession();
      if (session?.user) {
        let profile = null;
        try { profile = await fetchProfile(session.user.id); } catch {}
        setUser(
          { ...session.user, role: profile?.role || session.user.user_metadata?.role || 'student' },
          profile
        );
        console.log('[FitPath] signed in as', session.user.email);
      } else {
        clearUser();
      }
    } catch (e) {
      console.warn('[FitPath] auth bootstrap (guest mode)', e?.message || e);
      clearUser();
    }
    // Always re-render after auth settles
    render();
  })();

  // Subscribe to auth changes (safe)
  try {
    onAuthChange(async (session) => {
      try {
        if (session?.user) {
          let profile = null;
          try { profile = await fetchProfile(session.user.id); } catch {}
          setUser({ ...session.user, role: profile?.role || 'student' }, profile);
        } else {
          clearUser();
        }
        render();
      } catch (e) {
        console.warn('[FitPath] auth change error', e);
      }
    });
  } catch (e) {
    console.warn('[FitPath] onAuthChange failed', e);
  }

  // First render, immediately — don't wait for auth at all
  render();
}

try {
  safeAuthBootstrap();
} catch (e) {
  console.error('[FitPath] bootstrap error', e);
  // Last-resort: render whatever we can
  render();
}

// Expose for views
window.FitPath = { render, navigate };
