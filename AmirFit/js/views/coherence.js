// ============================================================
// Coherence report — one session's behavior analysis
// ============================================================

import { getState } from '../store.js';
import { navigate } from '../router.js';
import { escapeHTML, toFa, faDuration, toast } from '../ui.js';

export function renderCoherence({ params, viewOutlet, setAppbar }) {
  const state = getState();
  const session = state.sessions.find(s => s.id === params.id);
  if (!session) { navigate('/dashboard'); return; }

  setAppbar({
    title: 'گزارش انسجام',
    back: () => navigate('/dashboard'),
    right: `<span class="chip">هفته ${toFa(session.week)}</span>`,
  });

  const c = session.coherence || {
    overall: 0, duration: 0, rest: 0, timer: 0, order: 0, inversions: 0,
  };

  const isHealthy = c.overall >= 80 && (c.inversions || 0) === 0;

  const targetDuration = (state.plan?.duration || 45) * 60;
  const durationDiff = Math.abs(targetDuration - (session.durationSec || 0));
  const durationMinutes = Math.round((session.durationSec || 0) / 60);

  const avgRest = computeAvgRest(session);
  const targetRest = state.plan?.scheme?.rest || 90;

  const endedAt = session.endedAt ? new Date(session.endedAt) : null;
  const dateLabel = endedAt ? endedAt.toLocaleDateString('fa-IR') : '—';

  viewOutlet.innerHTML = `
    <div class="pad">
      <span class="eyebrow ${isHealthy ? '' : 'orange'}">گزارش انسجام جلسه</span>
      <h2 style="font-size:20px;margin-bottom:3px">${escapeHTML(session.title || 'جلسه')}</h2>
      <p class="muted" style="font-size:11.5px;margin-bottom:13px;line-height:1.85">
        ${dateLabel} • ${faDuration(session.durationSec || 0)}.
        این عدد از رفتار خودِ اپ ساخته شده، نه از چیزی که تو وارد کرده‌ای.
      </p>

      <div class="panel first" style="display:flex;gap:13px;align-items:center">
        <div class="big-ring">
          <div class="in">
            <b>${toFa(c.overall)}</b>
            <small>از ۱۰۰</small>
          </div>
        </div>
        <div style="flex:1;min-width:0">
          <b style="font-size:13px;display:block;margin-bottom:4px">
            ${isHealthy ? 'جلسه سالم' : 'نیاز به نگاه دارد'}
          </b>
          <small style="color:var(--muted);font-size:10.5px;line-height:1.8;display:block">
            ${isHealthy
              ? `${toFa(durationMinutes)} دقیقه برای جلسه‌ای که ${toFa(state.plan?.duration || 45)} دقیقه برنامه‌ریزی شده بود.`
              : `یک مورد در این جلسه ارزش نگاه کردن دارد — پایین‌تر توضیح داده شده.`}
          </small>
        </div>
      </div>

      <div class="panel">
        <h3>چهار سیگنال</h3>

        <div class="mrow">
          <span class="st">✓</span>
          <span class="nm">
            مدت جلسه
            <small>${toFa(durationMinutes)} دقیقه از ${toFa(Math.round(targetDuration / 60))} دقیقه</small>
          </span>
          <span class="vl">${toFa(c.duration)}٪</span>
        </div>

        <div class="mrow">
          <span class="st">✓</span>
          <span class="nm">
            فاصله بین ست‌ها
            <small>میانگین ${toFa(avgRest)} ثانیه — هدف ${toFa(targetRest)}</small>
          </span>
          <span class="vl">${toFa(c.rest)}٪</span>
        </div>

        <div class="mrow">
          <span class="st">✓</span>
          <span class="nm">
            تایمر استراحت
            <small>${toFa(Math.max(0, 12 - Math.floor((100 - c.timer) / 10)))} بار از ۱۲ بار استفاده شد</small>
          </span>
          <span class="vl">${toFa(c.timer)}٪</span>
        </div>

        <div class="mrow">
          <span class="st ${c.order < 90 ? 'warn' : ''}">${c.order < 90 ? '!' : '✓'}</span>
          <span class="nm">
            ترتیب حرکات
            <small>${(c.inversions || 0) > 0 ? 'یک حرکت قبل از حرکت قبلی ثبت شد' : 'منطبق با برنامه'}</small>
          </span>
          <span class="vl ${c.order < 90 ? 'warn' : ''}">${toFa(c.order)}٪</span>
        </div>
      </div>

      ${(c.inversions || 0) > 0 ? `
        <div class="flagbox">
          <b>یک مورد برای نگاه کردن</b>
          <p>
            ترتیب حرکات با برنامه هم‌خوان نبود. اگر عمدی بوده مشکلی نیست؛ فقط می‌خواهیم بدانیم.
          </p>
          <div class="acts">
            <button class="p" type="button" data-flag="intentional">عمدی بود</button>
            <button type="button" data-flag="mistake">اشتباه ثبت شد</button>
          </div>
        </div>
      ` : ''}

      <div class="note">
        <b>چرا این را نشان می‌دهیم</b>
        هدف بازجویی نیست. اگر جلسه‌ای در ۶ دقیقه «تمام» شود، برنامه هفته بعد سبک‌تر می‌شود و تو ضرر می‌کنی.
        این عدد فقط برای خودت است — مربی فقط وقتی می‌بیندش که مقدارش پایین باشد.
      </div>

      <div style="display:flex;gap:8px;margin-top:12px">
        <a class="btn ghost" href="#/dashboard" style="flex:1">بازگشت به داشبورد</a>
        <a class="btn primary" href="#/plan" style="flex:1">ادامه برنامه</a>
      </div>
    </div>
  `;

  viewOutlet.querySelectorAll('[data-flag]').forEach(btn => {
    btn.addEventListener('click', () => {
      toast(btn.dataset.flag === 'intentional' ? 'ثبت شد — برنامه دست‌نخورده می‌ماند' : 'ثبت شد — در گزارش مربی می‌آید');
      navigate('/dashboard');
    });
  });
}

function computeAvgRest(session) {
  const logs = session.logs || [];
  if (logs.length < 2) return 0;
  const byEx = {};
  for (const l of logs) (byEx[l.exerciseId] ||= []).push(l);
  let total = 0, count = 0;
  for (const arr of Object.values(byEx)) {
    arr.sort((a, b) => a.ts - b.ts);
    for (let i = 1; i < arr.length; i++) {
      total += (arr[i].ts - arr[i - 1].ts) / 1000;
      count++;
    }
  }
  return count ? Math.round(total / count) : 0;
}
