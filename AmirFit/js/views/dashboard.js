// ============================================================
// Dashboard — stats, weight chart, next session
// ============================================================

import { getState, startSession } from '../store.js';
import { navigate } from '../router.js';
import { escapeHTML, toFa } from '../ui.js';
import { getExercise } from '../data.js';

export function renderDashboard({ viewOutlet, setAppbar }) {
  const state = getState();
  const plan = state.plan;
  if (!plan) { navigate('/onboarding'); return; }

  const name = state.profile?.name || state.user?.name || 'کاربر';
  setAppbar({
    title: 'داشبورد',
    right: `<span class="chip">${escapeHTML(name)}</span>`,
  });

  const currentWeek = state.progress.currentWeek;
  const currentDayIdx = state.progress.currentDay;
  const daysPerWeek = plan.days || 3;

  // Sessions this week
  const thisWeekSessions = state.sessions.filter(s => s.week === currentWeek && s.status === 'done');
  const sessionsThisWeek = thisWeekSessions.length;

  // Weight
  const weightHistory = state.progress.weightHistory || [];
  const currentWeight = weightHistory[weightHistory.length - 1]?.kg;
  const firstWeight = weightHistory[0]?.kg;
  const weightDelta = currentWeight && firstWeight ? (currentWeight - firstWeight) : 0;

  // Squat PR (highest weight for squat exercise)
  const squatLogs = state.logs.filter(l => l.exerciseId === 'db-squat' || l.exerciseId === 'bb-squat' || l.exerciseId === 'bw-squat');
  const squatPR = squatLogs.reduce((max, l) => Math.max(max, l.weight || 0), 0);

  // Next session
  const nextSession = plan.schedule[currentDayIdx] || plan.schedule[0];
  const nextExercises = (nextSession?.exercises || []).slice(0, 3).map(e => {
    const ex = getExercise(e.exerciseId);
    return ex ? ex.name : 'حرکت';
  });

  // Progress percent
  const pct = Math.round((sessionsThisWeek / daysPerWeek) * 100);

  viewOutlet.innerHTML = `
    <div class="pad">
      <span class="eyebrow">سلام، ${escapeHTML(name)} 👋</span>
      <h2 style="font-size:20px;margin-bottom:3px">هفته ${toFa(currentWeek)} مسیر تو</h2>
      <p class="muted" style="font-size:12px;margin-bottom:13px">
        ${toFa(sessionsThisWeek)} جلسه از ${toFa(daysPerWeek)} جلسه این هفته انجام شده.
      </p>

      <div class="stat-grid">
        <div class="stat">
          <div class="k">جلسات این هفته</div>
          <div class="v">${toFa(sessionsThisWeek)} <small>/ ${toFa(daysPerWeek)}</small></div>
          <div class="d">${toFa(pct)}٪ پیشرفت</div>
        </div>
        <div class="stat">
          <div class="k">وزن فعلی</div>
          <div class="v">${currentWeight ? toFa(currentWeight) : '—'} <small>کیلو</small></div>
          <div class="d">${weightDelta !== 0 ? (weightDelta > 0 ? '+' : '') + toFa(Math.round(weightDelta * 10) / 10) + ' کیلو در ' + toFa(weightHistory.length) + ' هفته' : 'ثبت نشده'}</div>
        </div>
        <div class="stat">
          <div class="k">رکورد اسکوات</div>
          <div class="v">${squatPR ? toFa(squatPR) : '—'} <small>کیلو</small></div>
          <div class="d">${squatPR ? 'بهترین وزنه' : 'هنوز ثبت نشده'}</div>
        </div>
        <div class="stat">
          <div class="k">زنجیره تمرین</div>
          <div class="v">${toFa(state.progress.streak)} <small>روز</small></div>
          <div class="d">${state.progress.streak >= 7 ? 'بهترین رکورد تو' : 'ادامه بده'}</div>
        </div>
      </div>

      ${weightHistory.length > 1 ? renderWeightChart(weightHistory) : ''}

      <div class="next-session">
        <button class="play" type="button" data-start-next>▶</button>
        <div style="flex:1;min-width:0">
          <b>جلسه بعدی: ${escapeHTML(nextSession?.day || '')}</b>
          <small>${escapeHTML(nextSession?.title || '')} • ${toFa(nextSession?.duration || 45)} دقیقه • ${toFa(nextSession?.exercises?.length || 0)} حرکت</small>
        </div>
      </div>

      <div class="panel">
        <h3>میان‌برها</h3>
        <div style="display:flex;flex-direction:column;gap:8px">
          <a class="btn ghost" href="#/plan" style="justify-content:space-between">
            <span>مشاهده ۱۲ هفته</span>
            <span>←</span>
          </a>
          <a class="btn ghost" href="#/leaderboard" style="justify-content:space-between">
            <span>رنکینگ گروه</span>
            <span>←</span>
          </a>
          <a class="btn ghost" href="#/clips" style="justify-content:space-between">
            <span>بازبینی کلیپ هفتگی</span>
            <span>←</span>
          </a>
        </div>
      </div>

      ${state.sessions.length > 0 ? renderRecentSessions(state.sessions) : ''}
    </div>
  `;

  viewOutlet.querySelector('[data-start-next]')?.addEventListener('click', () => {
    if (!getState().currentSession) {
      startSession(currentWeek, currentDayIdx);
    }
    navigate('/session');
  });
}

function renderWeightChart(history) {
  const w = 330, h = 150;
  const pad = { top: 10, bottom: 22, left: 0, right: 0 };
  const values = history.map(d => d.kg);
  const min = Math.min(...values) - 0.5;
  const max = Math.max(...values) + 0.5;
  const range = Math.max(0.5, max - min);

  const pts = history.map((d, i) => {
    const x = (i / (history.length - 1)) * (w - pad.left - pad.right) + pad.left;
    const y = pad.top + (1 - (d.kg - min) / range) * (h - pad.top - pad.bottom);
    return { x, y, kg: d.kg, week: d.week };
  });

  const path = pts.map((p, i) => (i === 0 ? 'M' : 'L') + p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' ');
  const area = path + ` L${(w - pad.right).toFixed(1)},${(h - pad.bottom).toFixed(1)} L${pad.left.toFixed(1)},${(h - pad.bottom).toFixed(1)} Z`;

  return `
    <div class="chart-wrap">
      <h3>روند وزن — ${toFa(history.length)} هفته</h3>
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:140px" preserveAspectRatio="none">
        <defs>
          <linearGradient id="wg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#c8f751" stop-opacity=".32"/>
            <stop offset="100%" stop-color="#c8f751" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <g stroke="#26312a" stroke-width="1">
          <line x1="0" y1="30" x2="${w}" y2="30"/>
          <line x1="0" y1="67" x2="${w}" y2="67"/>
          <line x1="0" y1="104" x2="${w}" y2="104"/>
          <line x1="0" y1="141" x2="${w}" y2="141"/>
        </g>
        <path d="${area}" fill="url(#wg)"/>
        <path d="${path}" fill="none" stroke="#c8f751" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
        ${pts.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p === pts[pts.length - 1] ? '4.2' : '3.4'}" fill="#c8f751"/>`).join('')}
      </svg>
      <div class="chart-labels">
        ${history.map(d => `<span>هفته ${toFa(d.week)}</span>`).join('')}
      </div>
    </div>
  `;
}

function renderRecentSessions(sessions) {
  const recent = [...sessions].reverse().slice(0, 5);
  return `
    <div class="panel">
      <h3>جلسات اخیر</h3>
      ${recent.map(s => {
        const date = new Date(s.endedAt || s.startedAt);
        const coherence = s.coherence?.overall;
        const statusLabel = s.status === 'done' ? 'کامل' : s.status === 'abandoned' ? 'نیمه‌کاره' : 'در حال انجام';
        const statusColor = s.status === 'done' ? 'var(--lime)' : s.status === 'abandoned' ? 'var(--orange)' : 'var(--muted)';
        return `
          <div class="mrow">
            <span class="st" style="background:rgba(${s.status === 'done' ? '200,247,81' : '255,106,61'},.16);color:${statusColor}">${s.status === 'done' ? '✓' : '⏸'}</span>
            <span class="nm">
              ${escapeHTML(s.title || 'جلسه')}
              <small>هفته ${toFa(s.week)} • ${statusLabel} • ${date.toLocaleDateString('fa-IR')}</small>
            </span>
            <span class="vl" style="color:${statusColor}">${coherence != null ? toFa(coherence) + '٪' : '—'}</span>
          </div>
        `;
      }).join('')}
    </div>
  `;
}
