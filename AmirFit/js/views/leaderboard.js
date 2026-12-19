// ============================================================
// Leaderboard — group ranking with name visibility toggle
// ============================================================

import { getState, setSettings } from '../store.js';
import { navigate } from '../router.js';
import { escapeHTML, toFa } from '../ui.js';
import { fetchLeaderboard } from '../supabase.js';
import { DEMO_STUDENTS } from '../data.js';

const DEMO_SCORES = {
  s1: 24, s2: 61, s3: 74, s4: 88, s5: 100, s6: 96, s7: 79, s8: 72,
};

export function renderLeaderboard({ viewOutlet, setAppbar }) {
  const state = getState();
  const me = state.profile?.name || state.user?.name || 'تو';
  const showMe = state.settings.showInLeaderboard;

  setAppbar({
    title: 'رنکینگ گروه',
    right: '<span class="chip">گروه A</span>',
  });

  // Build rows: demo students + me
  function buildRows(showNames) {
    const rows = DEMO_STUDENTS.map(s => ({
      name: s.name,
      initial: s.avatar,
      score: DEMO_SCORES[s.id] ?? 50,
      meta: `${toFa(3)} از ${toFa(3)} جلسه • ${toFa(Math.max(0, 12 - (s.missed || 0) * 3))} روز زنجیره`,
      isMe: false,
    }));
    // Add me
    if (showMe) {
      rows.push({
        name: me,
        initial: me[0] || 'ت',
        score: 91,
        meta: `${toFa(2)} از ${toFa(3)} جلسه • ${toFa(state.progress.streak)} روز زنجیره`,
        isMe: true,
      });
    }
    rows.sort((a, b) => b.score - a.score);
    return rows;
  }

  function render(rows) {
    viewOutlet.innerHTML = `
      <div class="pad">
        <span class="eyebrow">رنکینگ هفته ${toFa(state.progress.currentWeek)}</span>
        <h2 style="font-size:20px;margin-bottom:3px">جدول گروه A</h2>
        <p class="muted" style="font-size:12px;margin-bottom:12px;line-height:1.85">
          امتیاز از پایبندی، نه از وزنه. کسی که سنگ می‌زند و دو جلسه غیبت دارد، بالا نمی‌آید.
        </p>

        <div id="rows"></div>

        <div class="toggle" id="toggle-me">
          <span class="sw ${showMe ? '' : 'off'}"></span>
          <div class="tx">
            نمایش نام من در جدول
            <small>اگر خاموش کنی، فقط رتبه‌ات را می‌بینی</small>
          </div>
        </div>

        <div class="note">
          <b>نکته‌ای که باید بدانی</b>
          رنکینگ برای گروه‌های کوچک و آشنا خوب است. برای ۲۴ نفر ناشناس، به‌جای انگیزه، حس شکست می‌سازد.
        </div>

        ${state.progress.currentWeek >= 4 ? `
          <div class="panel">
            <h3>عملکرد تو در این فصل</h3>
            <div class="mrow">
              <span class="st">✓</span>
              <span class="nm">رتبه فعلی<small>در گروه A</small></span>
              <span class="vl">${toFa(rankOf(rows, showMe))} از ${toFa(rows.length)}</span>
            </div>
            <div class="mrow">
              <span class="st">✓</span>
              <span class="nm">میانگین انسجام<small>از همه جلسات این هفته</small></span>
              <span class="vl">${toFa(avgCoherence(state))}٪</span>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    const rowsEl = viewOutlet.querySelector('#rows');
    rowsEl.innerHTML = rows.map((r, i) => {
      const rank = i + 1;
      const top = rank <= 3 ? 'top' : '';
      const isMeClass = r.isMe ? 'me' : '';
      return `
        <div class="lg-row ${isMeClass}">
          <span class="rk ${top}">${toFa(rank)}</span>
          <div class="nm">
            ${r.isMe ? 'تو (' + escapeHTML(r.name) + ')' : escapeHTML(r.name)}
            <small>${escapeHTML(r.meta)}</small>
          </div>
          <div class="pc">${toFa(r.score)}<small>امتیاز</small></div>
        </div>
      `;
    }).join('');

    viewOutlet.querySelector('#toggle-me').addEventListener('click', () => {
      const cur = getState().settings.showInLeaderboard;
      setSettings({ showInLeaderboard: !cur });
      render(buildRows(!cur));
    });
  }

  function rankOf(rows, showMe) {
    if (!showMe) return '—';
    const idx = rows.findIndex(r => r.isMe);
    return idx >= 0 ? idx + 1 : '—';
  }

  function avgCoherence(state) {
    const done = state.sessions.filter(s => s.status === 'done' && s.coherence);
    if (!done.length) return 0;
    return Math.round(done.reduce((s, x) => s + x.coherence.overall, 0) / done.length);
  }

  // Try to fetch from Supabase, fall back to demo
  (async () => {
    let rows = buildRows(showMe);
    try {
      const remote = await fetchLeaderboard('A');
      if (remote && remote.length) {
        rows = remote.map(r => ({
          name: r.name,
          initial: (r.name || '?')[0],
          score: r.score || 0,
          meta: `${toFa(r.sessions_done ?? 0)} از ${toFa(r.sessions_target ?? 3)} جلسه • ${toFa(r.streak ?? 0)} روز زنجیره`,
          isMe: r.is_me || false,
        }));
        rows.sort((a, b) => b.score - a.score);
      }
    } catch (e) {
      // Offline or no permission — use demo
      console.warn('[leaderboard] fetch failed, using demo', e);
    }
    render(rows);
  })();
}
