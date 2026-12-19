// ============================================================
// Session — live workout, set logging, rest timer, offline
// ============================================================

import {
  getState, logSet as storeLogSet, completeCurrentSession,
  abandonCurrentSession, resumeSession, setSettings,
} from '../store.js';
import { navigate } from '../router.js';
import {
  escapeHTML, toFa, faSec, faDuration, openModal, ICONS,
  startRestTimer, stopRestTimer, toast,
} from '../ui.js';
import { getExercise } from '../data.js';

export function renderSession({ viewOutlet, setAppbar }) {
  const plan = getState().plan;
  const session = getState().currentSession;
  if (!plan || !session) { navigate('/plan'); return; }

  const day = plan.schedule[session.dayIndex];
  const exercises = day?.exercises || [];
  const scheme = plan.scheme;

  // Persist per-exercise form defaults across re-renders
  const formCache = { exerciseId: null, weight: '', reps: '', rpe: '' };

  let elapsedInterval = null;

  // ---- Helpers ----
  function computeCurrentIdx() {
    const s = getState().currentSession;
    if (!s) return -1;
    for (let i = 0; i < exercises.length; i++) {
      const logged = s.logs.filter(l => l.exerciseId === exercises[i].exerciseId).length;
      if (logged < exercises[i].sets) return i;
    }
    return -1; // all done
  }

  function logsFor(exerciseId) {
    const s = getState().currentSession;
    return s ? s.logs.filter(l => l.exerciseId === exerciseId) : [];
  }

  function getPreviousWeekValue(exerciseId) {
    const state = getState();
    const currentWeek = state.progress.currentWeek;
    const prevWeek = currentWeek - 1;
    if (prevWeek < 1) return null;

    const prevSession = state.sessions.find(s => s.week === prevWeek && s.status === 'done');
    if (!prevSession) return null;
    const log = (prevSession.logs || []).find(l => l.exerciseId === exerciseId);
    return log ? { weight: log.weight, reps: log.reps, rpe: log.rpe } : null;
  }

  function exerciseStatus(exerciseId, targetSets) {
    const logged = logsFor(exerciseId).length;
    if (logged >= targetSets) return 'done';
    if (exerciseId === exercises[computeCurrentIdx()]?.exerciseId) return 'current';
    return 'pending';
  }

  function sessionProgress() {
    const doneCount = exercises.filter(e => logsFor(e.exerciseId).length >= e.sets).length;
    const loggedSets = getState().currentSession?.logs?.length || 0;
    const totalSets = exercises.reduce((s, e) => s + e.sets, 0);
    return { doneCount, total: exercises.length, loggedSets, totalSets };
  }

  // ---- Appbar ----
  function updateAppbar() {
    const { doneCount, total } = sessionProgress();
    setAppbar({
      title: 'جلسه تمرین',
      back: () => navigate('/plan'),
      right: `<span class="chip">${toFa(doneCount)} / ${toFa(total)}</span>`,
    });
  }

  // ---- Render ----
  function render() {
    const state = getState();
    const s = state.currentSession;
    if (!s) { navigate('/plan'); return; }

    const currentIdx = computeCurrentIdx();
    const allDone = currentIdx === -1;
    const currentExercise = !allDone ? exercises[currentIdx] : null;
    const currentMeta = currentExercise ? getExercise(currentExercise.exerciseId) : null;
    const currentLogs = currentExercise ? logsFor(currentExercise.exerciseId) : [];
    const setNumber = currentLogs.length + 1;
    const prev = currentExercise ? getPreviousWeekValue(currentExercise.exerciseId) : null;

    // Reset form defaults when exercise changes
    if (currentExercise && formCache.exerciseId !== currentExercise.exerciseId) {
      formCache.exerciseId = currentExercise.exerciseId;
      formCache.weight = prev?.weight ?? '';
      formCache.reps = prev?.reps ?? '';
      formCache.rpe = prev?.rpe ?? '';
    }

    const elapsed = Math.round((Date.now() - s.startedAt) / 1000);
    const { doneCount, total } = sessionProgress();

    viewOutlet.innerHTML = `
      <div class="pad">
        ${!navigator.onLine ? offlineBanner(state.offlineQueue.length) : ''}

        <span class="eyebrow">
          فاز ${toFa(phaseOf(s.week))} • هفته ${toFa(s.week)} • ست ${toFa(Math.min(setNumber, currentExercise?.sets || 1))} از ${toFa(currentExercise?.sets || 0)}
        </span>
        <h2 style="font-size:20px;margin-bottom:2px">${escapeHTML(day.title)}</h2>
        <p class="muted" style="font-size:11.5px;margin-bottom:12px">
          ${escapeHTML(s.dayIndex === 0 ? 'گرم‌کردن ۵ دقیقه، سپس' : '')} ${toFa(exercises.length)} حرکت.
          استراحت بین ست‌ها ${toFa(Math.round((scheme?.rest || 90) / 60 * 60))} ثانیه.
        </p>

        <div class="weeks">
          ${weekButtons(s.week, state.progress.currentWeek)}
        </div>

        ${renderExerciseList(s, exercises)}

        ${!allDone ? renderLogForm(currentExercise, currentMeta, setNumber, prev, scheme) : renderAllDone()}

        <div class="panel" style="background:linear-gradient(140deg,rgba(255,106,61,.07),var(--card));border-color:var(--orange-line)">
          <div class="row">
            <div style="flex:1;min-width:0">
              <b style="font-size:12px;display:block">اگر وقت کافی نداری</b>
              <small style="color:var(--muted);font-size:10.5px;display:block;line-height:1.6">
                ${toFa(doneCount)} حرکت از ${toFa(total)} انجام شده • ${faDuration(elapsed)} از ${toFa(day.duration)} دقیقه
              </small>
            </div>
            <button class="btn danger sm" type="button" data-abandon>رها کردن</button>
          </div>
        </div>

        <div class="done" id="elapsed-line">
          ${toFa(doneCount)} حرکت از ${toFa(total)} انجام شده • ${faDuration(elapsed)} از ${toFa(day.duration)} دقیقه
        </div>
      </div>
    `;

    wireEvents();

    // Elapsed timer
    if (elapsedInterval) clearInterval(elapsedInterval);
    elapsedInterval = setInterval(() => {
      const line = document.getElementById('elapsed-line');
      if (!line) { clearInterval(elapsedInterval); return; }
      const cur = getState().currentSession;
      if (!cur) { clearInterval(elapsedInterval); return; }
      const el = Math.round((Date.now() - cur.startedAt) / 1000);
      const { doneCount: dc } = sessionProgress();
      line.textContent = `${toFa(dc)} حرکت از ${toFa(total)} انجام شده • ${faDuration(el)} از ${toFa(day.duration)} دقیقه`;
    }, 30000);

    updateAppbar();
  }

  function phaseOf(week) {
    if (week <= 4) return 1;
    if (week <= 8) return 2;
    return 3;
  }

  function weekButtons(current, max) {
    let html = '';
    for (let w = 1; w <= 4; w++) {
      html += `<div class="wk-btn ${w === current ? 'on' : ''}">هفته ${toFa(w)}<small>${w === current ? 'در حال انجام' : w < current ? 'انجام‌شده' : 'قفل'}</small></div>`;
    }
    return html;
  }

  function offlineBanner(queueLen) {
    return `
      <div class="offbar">
        <span class="d"></span>
        <div style="flex:1;min-width:0">
          <b>آفلاین — جلسه از حافظه گوشی باز شد</b>
          <small>همه حرکات و ثبت‌ها کار می‌کند؛ فقط ویدیوها پخش نمی‌شوند.</small>
        </div>
        <button class="x" type="button" data-retry>تلاش دوباره</button>
      </div>
    `;
  }

  function renderExerciseList(s, exercises) {
    const currentIdx = computeCurrentIdx();
    return `
      <div class="panel first">
        <h3>حرکات این جلسه</h3>
        ${exercises.map((e, i) => {
          const meta = getExercise(e.exerciseId) || { name: e.exerciseId, icon: '🏋️', muscle: '' };
          const logged = logsFor(e.exerciseId).length;
          const isDone = logged >= e.sets;
          const isCurrent = i === currentIdx;

          if (isCurrent) {
            return `
              <div class="ex now">
                <div class="thumb">${meta.icon}</div>
                <div class="nm">
                  ${escapeHTML(meta.name)}
                  <small>در حال انجام • ${escapeHTML(meta.muscle)}</small>
                </div>
                <div class="sets">${toFa(e.sets)} × ${escapeHTML(e.reps)}<small>${toFa(e.rest)} ثانیه</small></div>
                <button class="vid" type="button" data-video="${escapeHTML(e.exerciseId)}">ویدیو</button>
              </div>
            `;
          }
          return `
            <div class="ex">
              <div class="thumb">${meta.icon}</div>
              <div class="nm">
                ${escapeHTML(meta.name)}
                <small>${escapeHTML(meta.muscle)}</small>
              </div>
              <div class="sets">${toFa(e.sets)} × ${escapeHTML(e.reps)}<small>${toFa(e.rest)} ثانیه</small></div>
              <button class="tick ${isDone ? 'on' : ''}" type="button" data-video="${escapeHTML(e.exerciseId)}" style="cursor:default" disabled>${isDone ? '✓' : ''}</button>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderLogForm(exercise, meta, setNumber, prev, scheme) {
    const f = formCache;
    const isLastSet = setNumber >= exercise.sets;
    const isLastExercise = computeCurrentIdx() === exercises.length - 1;
    const btnLabel = isLastSet && isLastExercise ? 'ثبت ست و پایان جلسه' : 'ثبت ست و شروع استراحت';

    return `
      <div class="panel log">
        <h3>ثبت ست ${toFa(setNumber)} — ${escapeHTML(meta?.name || '')}</h3>

        <label>
          وزن (کیلوگرم)
          ${prev && prev.weight ? `<em>هفته پیش: ${toFa(prev.weight)}</em>` : ''}
        </label>
        <input type="number" min="0" step="0.5" name="weight" value="${escapeHTML(String(f.weight || ''))}" placeholder="۰">

        <label>
          تکرار
          ${prev && prev.reps ? `<em>هفته پیش: ${toFa(prev.reps)}</em>` : `<em>هدف: ${escapeHTML(exercise.reps)}</em>`}
        </label>
        <input type="number" min="0" name="reps" value="${escapeHTML(String(f.reps || ''))}" placeholder="${escapeHTML(exercise.reps)}">

        <label>
          سختی درک‌شده (۱ تا ۱۰)
          ${prev && prev.rpe ? `<em>هفته پیش: ${toFa(prev.rpe)}</em>` : ''}
        </label>
        <input type="number" min="1" max="10" name="rpe" value="${escapeHTML(String(f.rpe || ''))}" placeholder="۷">

        ${prev && prev.weight && Number(f.weight) > prev.weight
          ? `<div class="up">↑ از هفته پیش ${toFa(Math.round((Number(f.weight) - prev.weight) * 10) / 10)} کیلو بیشتر — خوب پیش می‌روی</div>`
          : ''}

        <button class="btn primary block" type="button" data-log>${btnLabel}</button>
        <div class="done">${toFa(logsFor(exercise.exerciseId).length)} ست از ${toFa(exercise.sets)} انجام شده</div>
      </div>
    `;
  }

  function renderAllDone() {
    return `
      <div class="panel" style="background:linear-gradient(140deg,rgba(200,247,81,.1),var(--card));border-color:var(--lime-line)">
        <h3 style="font-size:16px;margin-bottom:5px">جلسه کامل شد 🎉</h3>
        <p class="muted" style="font-size:11.5px;line-height:1.8;margin-bottom:12px">
          همه حرکات ثبت شد. حالا می‌توانی جلسه را ببندی تا در گزارش انسجام بیاید.
        </p>
        <button class="btn primary block" type="button" data-complete>پایان جلسه و ثبت</button>
      </div>
    `;
  }

  // ---- Events ----
  function wireEvents() {
    const root = viewOutlet;

    root.querySelector('[data-retry]')?.addEventListener('click', () => {
      if (navigator.onLine) {
        toast('آنلاین شدی — صف در حال ارسال');
        render();
      } else {
        toast('هنوز آفلاین هستی', 'err');
      }
    });

    root.querySelectorAll('[data-video]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.video;
        openVideoSheet(id);
      });
    });

    root.querySelector('[data-abandon]')?.addEventListener('click', async () => {
      if (!confirm('جلسه را رها کنی؟ حرکات انجام‌شده ثبت می‌شوند ولی جلسه نیمه‌کاره حساب می‌شود.')) return;
      abandonCurrentSession('manual');
      stopRestTimer();
      toast('جلسه رها شد — حرکات انجام‌شده ذخیره شد');
      navigate('/plan');
    });

    root.querySelector('[data-complete]')?.addEventListener('click', () => {
      const done = completeCurrentSession();
      stopRestTimer();
      toast(`جلسه ثبت شد • انسجام ${toFa(done?.coherence?.overall ?? '—')} از ۱۰۰`);
      if (done && done.coherence && done.coherence.inversions > 0) {
        navigate('/coherence/' + done.id);
      } else {
        navigate('/dashboard');
      }
    });

    root.querySelector('[data-log]')?.addEventListener('click', handleLog);

    // Read form on change
    ['weight', 'reps', 'rpe'].forEach(name => {
      const input = root.querySelector(`input[name="${name}"]`);
      if (input) {
        input.addEventListener('input', () => {
          formCache[name] = input.value;
        });
      }
    });
  }

  function handleLog() {
    const s = getState().currentSession;
    if (!s) return;

    const idx = computeCurrentIdx();
    if (idx === -1) return;
    const ex = exercises[idx];
    const meta = getExercise(ex.exerciseId);

    const weight = Number(viewOutlet.querySelector('input[name=weight]').value) || 0;
    const reps   = Number(viewOutlet.querySelector('input[name=reps]').value) || 0;
    const rpe    = Number(viewOutlet.querySelector('input[name=rpe]').value) || 0;

    if (reps <= 0) {
      toast('تعداد تکرار را وارد کن', 'err');
      return;
    }

    const setIndex = logsFor(ex.exerciseId).length;
    storeLogSet(ex.exerciseId, setIndex, { weight, reps, rpe });

    // Save form for next set
    formCache.weight = weight;
    formCache.reps = reps;
    formCache.rpe = rpe;

    // Determine next step
    const newLogsCount = logsFor(ex.exerciseId).length;
    const exerciseDone = newLogsCount >= ex.sets;
    const allDone = exerciseDone && idx === exercises.length - 1;

    if (allDone) {
      stopRestTimer();
      render();
      toast('جلسه کامل شد — دکمه «پایان جلسه» را بزن');
      return;
    }

    // Start rest timer between sets
    const restSec = ex.rest || scheme?.rest || 90;
    const nextName = exerciseDone && idx + 1 < exercises.length
      ? (getExercise(exercises[idx + 1].exerciseId)?.name || 'حرکت بعدی')
      : (meta?.name || 'ست بعدی');
    const nextLabel = exerciseDone ? `حرکت بعدی: ${nextName}` : `ست ${toFa(setNumber + 1)} — ${nextName}`;

    startRestTimer(restSec, nextLabel, () => {
      render();
    });

    render();
    toast(`ست ${toFa(setNumber)} ثبت شد`);
  }

  function openVideoSheet(exerciseId) {
    const meta = getExercise(exerciseId);
    if (!meta) return;
    openModal(`
      <div class="modal-h">
        <h3>${escapeHTML(meta.name)} — راهنمای تکنیک</h3>
        <button class="close" data-close type="button">${ICONS.close}</button>
      </div>
      <div class="vidbox">
        <div class="play">▶</div>
        <span>پیش‌نمایش ویدیو — در نسخه نهایی اینجا ویدیوی واقعی پخش می‌شود</span>
      </div>
      <ul class="cues">
        ${meta.cues.map((c, i) => `
          <li>
            <b>${toFa(i + 1)}</b>
            <span>
              <b style="display:block;color:var(--txt)">${escapeHTML(c.t)}</b>
              ${escapeHTML(c.x)}
            </span>
          </li>
        `).join('')}
      </ul>
      <div class="note" style="margin-top:11px">
        <b>نکته</b>
        دامنه را کم کن اگر درد حس می‌کنی. فرم درست مهم‌تر از وزنه سنگین است.
      </div>
    `);
  }

  // ---- Initial render ----
  render();

  // ---- Cleanup ----
  return () => {
    if (elapsedInterval) clearInterval(elapsedInterval);
  };
}
