// ============================================================
// Plan — 12-week program + 3 phases + week cards
// ============================================================

import { getState, setPlan } from '../store.js';
import { navigate } from '../router.js';
import { escapeHTML, toFa } from '../ui.js';
import { getExercise } from '../data.js';

export function renderPlan({ viewOutlet, setAppbar }) {
  const state = getState();
  const plan = state.plan;
  if (!plan) { navigate('/onboarding'); return; }

  setAppbar({
    title: 'برنامه من',
    right: '<button class="btn ghost sm" type="button" data-reset>تغییر مسیر</button>',
  });

  const currentWeek = state.progress.currentWeek;
  const currentDayIdx = state.progress.currentDay;

  // Compute phase boundaries
  const phases = [
    { id: 1, label: 'فاز ۱ — یادگیری فرم',  range: 'هفته ۱ تا ۴',  desc: 'حجم پایین، تکرار ۱۲–۱۵',  from: 1,  to: 4,  open: currentWeek >= 1 },
    { id: 2, label: 'فاز ۲ — افزایش حجم',   range: 'هفته ۵ تا ۸',  desc: 'تکرار ۸–۱۲، +۲.۵ کیلو در هفته', from: 5,  to: 8,  open: currentWeek >= 5 },
    { id: 3, label: 'فاز ۳ — قدرت',         range: 'هفته ۹ تا ۱۲', desc: 'تکرار ۴–۶، استراحت ۳ دقیقه',   from: 9,  to: 12, open: currentWeek >= 9 },
  ];

  const weekCards = [];
  for (let w = 1; w <= 12; w++) {
    const phase = w <= 4 ? 1 : w <= 8 ? 2 : 3;
    let stateClass = 'locked';
    let label = '—';
    if (w < currentWeek) { stateClass = 'done'; label = '✓'; }
    else if (w === currentWeek) { stateClass = 'cur'; label = 'جاری'; }
    if (w === 8 && w > currentWeek) { stateClass = 'dl'; label = 'دیلود'; }
    if (w === 12 && w > currentWeek) { stateClass = 'test'; label = 'تست'; }
    if (w === 8 && w === currentWeek) { stateClass = 'cur'; label = 'دیلود'; }
    if (w === 12 && w === currentWeek) { stateClass = 'cur'; label = 'تست'; }
    weekCards[w] = { w, phase, stateClass, label };
  }

  function phaseBlock(phase) {
    const weeks = [];
    for (let w = phase.from; w <= phase.to; w++) weeks.push(weekCards[w]);
    const isOpen = phase.open;
    const tagLabel = phase.id === currentPhaseId() ? 'در جریان' : isOpen ? 'باز' : 'قفل';
    const tagClass = phase.id === currentPhaseId() ? '' : isOpen ? '' : 'o';
    return `
      <div class="ph">
        <div class="ph-h">
          <div>
            <b>${escapeHTML(phase.label)}</b><br>
            <small>${escapeHTML(phase.range)} • ${escapeHTML(phase.desc)}</small>
          </div>
          <span class="tag ${tagClass}">${tagLabel}</span>
        </div>
        <div class="wks">
          ${weeks.map(w => `
            <button class="wk ${w.stateClass}" type="button" data-week="${w.w}" ${w.w > currentWeek + 1 ? 'disabled' : ''}>
              ${toFa(w.w)}<small>${w.label}</small>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  function currentPhaseId() {
    if (currentWeek <= 4) return 1;
    if (currentWeek <= 8) return 2;
    return 3;
  }

  // Next session info
  const nextSession = plan.schedule[currentDayIdx] || plan.schedule[0];
  const nextExercises = (nextSession?.exercises || []).slice(0, 3).map(e => {
    const ex = getExercise(e.exerciseId);
    return ex ? ex.name : 'حرکت';
  });

  viewOutlet.innerHTML = `
    <div class="pad">
      <span class="eyebrow">${escapeHTML(plan.title)}</span>
      <h2 style="font-size:20px;margin-bottom:3px">${toFa(12)} هفته، ${toFa(3)} فاز</h2>
      <p class="muted" style="font-size:12px;margin-bottom:14px">
        هفته ${toFa(currentWeek)} از ${toFa(12)} • امروز هفته ریکاوری است، نه عقب‌ماندگی.
      </p>

      ${phases.map(phaseBlock).join('')}

      <div class="legend">
        <span><i style="background:rgba(200,247,81,.5)"></i>کامل شده</span>
        <span><i style="background:var(--lime)"></i>هفته جاری</span>
        <span><i style="background:rgba(255,106,61,.35)"></i>دیلود / تست</span>
        <span><i style="background:var(--line)"></i>قفل</span>
      </div>

      <div class="panel">
        <h3>جلسه بعدی</h3>
        <p style="font-size:11.5px;color:var(--muted);line-height:1.8;margin-bottom:12px">
          ${escapeHTML(nextSession?.day || '')} • ${escapeHTML(nextSession?.title || '')} • ${toFa(nextSession?.duration || 45)} دقیقه
        </p>
        <div style="font-size:11px;color:var(--muted);line-height:1.9;margin-bottom:12px">
          ${nextExercises.map(n => '• ' + escapeHTML(n)).join('<br>')}
        </div>
        <button class="btn primary block" type="button" data-start-next>
          ${nextSession?.rest ? 'شروع استراحت فعال ←' : 'شروع جلسه ←'}
        </button>
      </div>

      <div class="note">
        <b>چرا فاز ۲ قفل است؟</b>
        اگر هفته ۴ را با فرم درست تمام کنی، فاز ۲ خودکار باز می‌شود. قفل برای تنبیه نیست؛ برای این است که با فرم غلط وارد وزنه سنگین نشوی.
      </div>
    </div>
  `;

  // Wire events
  viewOutlet.querySelector('[data-reset]').addEventListener('click', () => {
    if (confirm('از برنامه فعلی خارج می‌شوی؟ به آنبوردینگ می‌روی.')) {
      // Keep answers, drop plan
      setPlan(null);
      navigate('/onboarding');
    }
  });

  viewOutlet.querySelectorAll('.wk[data-week]').forEach(btn => {
    btn.addEventListener('click', () => {
      const w = Number(btn.dataset.week);
      if (w > currentWeek + 1) return;
      navigate('/session?week=' + w + '&day=' + currentDayIdx);
    });
  });

  viewOutlet.querySelector('[data-start-next]').addEventListener('click', () => {
    navigate('/session?week=' + currentWeek + '&day=' + currentDayIdx);
  });
}
