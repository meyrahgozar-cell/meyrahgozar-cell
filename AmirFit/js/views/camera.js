// ============================================================
// Camera rep counter (simulated) — optional, local-only
// ============================================================

import { getState, logSet } from '../store.js';
import { navigate } from '../router.js';
import { escapeHTML, toFa, toast, openModal, ICONS } from '../ui.js';
import { getExercise } from '../data.js';

export function renderCamera({ params, viewOutlet, setAppbar }) {
  const state = getState();
  const session = state.currentSession;
  if (!session) { navigate('/plan'); return; }

  const exerciseId = params.exerciseId;
  const meta = getExercise(exerciseId);
  if (!meta) { navigate('/session'); return; }

  // Find the planned exercise entry for target reps
  const day = state.plan?.schedule?.[session.dayIndex];
  const planEntry = day?.exercises?.find(e => e.exerciseId === exerciseId);
  const targetReps = parseTargetReps(planEntry?.reps || '10');

  // Existing logs for this exercise
  const existingLogs = session.logs.filter(l => l.exerciseId === exerciseId);
  const setIndex = existingLogs.length;
  const totalSets = planEntry?.sets || 3;

  setAppbar({
    title: 'شمارش تکرار',
    back: () => navigate('/session'),
    right: '<button class="btn ghost sm" type="button" data-close-camera>بستن</button>',
  });

  let count = 0;
  let autoTimer = null;
  let autoRunning = false;
  let paused = false;

  viewOutlet.innerHTML = `
    <div class="pad">
      <span class="eyebrow">شمارش تکرار — اختیاری</span>
      <h2 style="font-size:19px;margin-bottom:3px">${escapeHTML(meta.name)}</h2>
      <p class="muted" style="font-size:11px;margin-bottom:11px;line-height:1.75">
        گوشی را دو متر دورتر بگذار، تمام بدن در کادر باشد. پردازش روی خود گوشی است؛
        هیچ ویدیویی ارسال نمی‌شود.
      </p>

      <div class="cam">
        <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="cg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#1b2a1c"/>
              <stop offset="100%" stop-color="#080d09"/>
            </linearGradient>
          </defs>
          <rect width="300" height="400" fill="url(#cg)"/>
          <g stroke="#2b3a2b" stroke-width="1" opacity=".45">
            <path d="M0 90H300M0 180H300M0 270H300M0 360H300"/>
          </g>
          <ellipse cx="150" cy="378" rx="86" ry="12" fill="#000" opacity=".5"/>
          <g stroke="#c8f751" stroke-width="5" stroke-linecap="round" fill="none" opacity=".95">
            <circle cx="150" cy="96" r="17" fill="#c8f751" stroke="none"/>
            <path d="M150 118 L150 200"/>
            <path d="M150 140 L112 172 M150 140 L188 172"/>
            <path d="M112 172 L112 196 M188 172 L188 196"/>
            <path d="M150 200 L118 268 M150 200 L182 268"/>
            <path d="M118 268 L112 350 M182 268 L188 350"/>
          </g>
          <g fill="#ff6a3d" opacity=".95">
            <rect x="96" y="190" width="26" height="8" rx="4"/>
            <rect x="178" y="190" width="26" height="8" rx="4"/>
          </g>
          <g stroke="#c8f751" stroke-width="1.6" fill="none" opacity=".55" stroke-dasharray="5 5">
            <path d="M150 60 L150 370"/>
            <path d="M60 96 L240 96"/>
          </g>
          <g fill="#c8f751" opacity=".9">
            <circle cx="150" cy="96" r="3.5"/>
            <circle cx="150" cy="200" r="3.5"/>
            <circle cx="118" cy="268" r="3.5"/>
            <circle cx="182" cy="268" r="3.5"/>
          </g>
        </svg>

        <div class="hud">
          <span class="rec"><i></i><span id="rec-label">آماده</span></span>
          <div class="cnt"><b id="cnt-num">۰</b><small>از ${toFa(targetReps)} تکرار</small></div>
        </div>
        <span class="ok" id="ok-badge" style="display:none">✓ زاویه زانو سالم</span>
        <div class="foot" id="foot-hint">
          <b>دکمه «شروع شمارش» را بزن</b>
          شمارش خودکار فعال می‌شود؛ اگر نور کم بود می‌توانی دستی اضافه کنی.
        </div>
      </div>

      <div style="display:flex;gap:8px;margin-top:11px">
        <button class="btn primary" type="button" data-start style="flex:1.4">شروع شمارش</button>
        <button class="btn ghost" type="button" data-manual style="flex:1">+۱ دستی</button>
        <button class="btn ghost" type="button" data-reset style="flex:.8">صفر</button>
      </div>

      <div class="panel">
        <h3>این ست</h3>
        <div class="mrow">
          <span class="st">✓</span>
          <span class="nm">تکرار شمرده‌شده</span>
          <span class="vl" id="stat-count">۰</span>
        </div>
        <div class="mrow">
          <span class="st">✓</span>
          <span class="nm">هدف<small>${escapeHTML(planEntry?.reps || '')}</small></span>
          <span class="vl">${toFa(targetReps)}</span>
        </div>
        <div class="mrow">
          <span class="st ${totalSets > setIndex ? '' : 'warn'}">${totalSets > setIndex ? '✓' : '!'}</span>
          <span class="nm">ست فعلی<small>از ${toFa(totalSets)} ست</small></span>
          <span class="vl">${toFa(setIndex + 1)} از ${toFa(totalSets)}</span>
        </div>
      </div>

      <button class="btn primary block" type="button" data-save disabled style="margin-top:11px">
        ثبت ست با ${toFa(targetReps)} تکرار
      </button>

      <div class="note">
        <b>همیشه اختیاری است</b>
        اگر نور کم است یا کادر جا نمی‌شوی، همین را رد کن و عدد را دستی بزن.
        دوربین هیچ‌وقت اجباری نمی‌شود.
      </div>
    </div>
  `;

  // ---- Elements ----
  const cntNum = viewOutlet.querySelector('#cnt-num');
  const statCount = viewOutlet.querySelector('#stat-count');
  const recLabel = viewOutlet.querySelector('#rec-label');
  const okBadge = viewOutlet.querySelector('#ok-badge');
  const footHint = viewOutlet.querySelector('#foot-hint');
  const btnStart = viewOutlet.querySelector('[data-start]');
  const btnManual = viewOutlet.querySelector('[data-manual]');
  const btnReset = viewOutlet.querySelector('[data-reset]');
  const btnSave = viewOutlet.querySelector('[data-save]');

  function updateUI() {
    cntNum.textContent = toFa(count);
    statCount.textContent = toFa(count);

    // Enable save when we have a plausible count
    const canSave = count >= Math.max(1, Math.ceil(targetReps * 0.5));
    btnSave.disabled = !canSave;

    // Update save button label
    const labelCount = count || targetReps;
    btnSave.textContent = canSave
      ? `ثبت ست با ${toFa(labelCount)} تکرار`
      : `حداقل ${toFa(Math.ceil(targetReps * 0.5))} تکرار لازم است`;

    if (count >= targetReps) {
      okBadge.style.display = 'inline-block';
      okBadge.textContent = '✓ عمق کافی';
      footHint.innerHTML = `<b>به هدف رسیدی</b>می‌توانی همین حالا ثبت کنی یا چند تکرار بیشتر بزنی.`;
    } else if (count > 0) {
      okBadge.style.display = 'inline-block';
      okBadge.textContent = '✓ زاویه زانو سالم';
      footHint.innerHTML = `<b>${toFa(targetReps - count)} تکرار باقی‌مانده</b>${autoRunning ? 'شمارش خودکار در حال اجراست…' : 'برای ادامه دستی اضافه کن یا شمارش را شروع کن.'}`;
    } else {
      okBadge.style.display = 'none';
      footHint.innerHTML = `<b>دکمه «شروع شمارش» را بزن</b>شمارش خودکار فعال می‌شود؛ اگر نور کم بود می‌توانی دستی اضافه کنی.`;
    }
  }

  function startAuto() {
    if (autoRunning) return;
    autoRunning = true;
    paused = false;
    recLabel.textContent = 'در حال شمارش';
    btnStart.textContent = 'توقف شمارش';
    btnStart.classList.remove('primary');
    btnStart.classList.add('ghost');
    autoTimer = setInterval(() => {
      count++;
      updateUI();
      if (count >= targetReps) {
        stopAuto();
        updateUI();
      }
    }, 1300);
    updateUI();
  }

  function stopAuto() {
    autoRunning = false;
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    recLabel.textContent = count > 0 ? 'مکث' : 'آماده';
    btnStart.textContent = count > 0 ? 'ادامه شمارش' : 'شروع شمارش';
    btnStart.classList.add('primary');
    btnStart.classList.remove('ghost');
  }

  function reset() {
    stopAuto();
    count = 0;
    recLabel.textContent = 'آماده';
    updateUI();
  }

  // ---- Events ----
  viewOutlet.querySelector('[data-close-camera]')?.addEventListener('click', () => {
    stopAuto();
    navigate('/session');
  });

  btnStart.addEventListener('click', () => {
    if (autoRunning) stopAuto();
    else startAuto();
  });

  btnManual.addEventListener('click', () => {
    count++;
    updateUI();
    if (count >= targetReps) stopAuto();
  });

  btnReset.addEventListener('click', () => reset());

  btnSave.addEventListener('click', () => {
    if (btnSave.disabled) return;
    stopAuto();

    // Use the planned weight from previous logs if any
    const prev = existingLogs[existingLogs.length - 1];
    const weight = prev?.weight ?? 0;

    const log = logSet(exerciseId, setIndex, {
      weight,
      reps: count,
      rpe: 7,
    });

    toast(`ست ثبت شد — ${toFa(count)} تکرار`);
    navigate('/session');
  });

  // ---- Cleanup on route change ----
  return () => {
    stopAuto();
  };
}

function parseTargetReps(repsStr) {
  const ascii = String(repsStr).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  const m = ascii.match(/(\d+)(?:\s*[-–—]\s*(\d+))?/);
  if (!m) return 10;
  const upper = m[2] ? Number(m[2]) : Number(m[1]);
  return Math.max(3, Math.min(20, upper));
}
