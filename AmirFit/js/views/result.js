// ============================================================
// Result — show matched plan + breakdown
// ============================================================

import { getState } from '../store.js';
import { navigate } from '../router.js';
import { escapeHTML, toFa, openModal, ICONS } from '../ui.js';

export function renderResult({ viewOutlet, setAppbar }) {
  const state = getState();
  const plan = state.plan;
  if (!plan) { navigate('/onboarding'); return; }

  setAppbar({ logo: true, right: '<a class="btn ghost sm" href="#/onboarding">ویرایش</a>' });

  viewOutlet.innerHTML = `
    <div class="pad">
      <span class="eyebrow">✓ مسیریابی انجام شد</span>
      <h2 style="font-size:22px;margin-bottom:3px">مسیر تو مشخص شد</h2>
      <p class="muted" style="font-size:12px;margin-bottom:12px">این انتخاب‌ها از پاسخ‌های تو ساخته شده.</p>

      <div style="margin-bottom:12px">
        <span class="tagpill"><b>${escapeHTML(plan.place.label)}</b></span>
        <span class="tagpill"><b>${escapeHTML(plan.goal.label)}</b></span>
        <span class="tagpill"><b>${escapeHTML(plan.level.label)}</b></span>
        <span class="tagpill"><b>${toFa(plan.days)} جلسه در هفته</b></span>
        <span class="tagpill"><b>${toFa(plan.duration)} دقیقه</b></span>
      </div>

      <div class="plan-hero">
        <span class="lbl">برنامه پیشنهادی</span>
        <h2>${escapeHTML(plan.title)}</h2>
        <p>${escapeHTML(plan.subtitle)}</p>
        <div class="plan-actions">
          <a class="btn primary" href="#/plan">شروع هفته اول ←</a>
          <a class="btn ghost" href="#/onboarding">تغییر پاسخ‌ها</a>
        </div>
        <div class="match">
          <div class="ring" id="ring">
            <b>${toFa(plan.match)}٪</b>
          </div>
          <small>تطابق با شرایطی که گفتی.<br><u id="show-breakdown">بزن تا ببینی از کجا آمده ›</u></small>
        </div>
      </div>

      <div class="panel">
        <h3>هفته اول — نمای کلی</h3>
        <table>
          <thead>
            <tr><th>روز</th><th>جلسه</th><th>مدت</th><th>شدت</th></tr>
          </thead>
          <tbody>
            ${plan.schedule.map(d => `
              <tr>
                <td><span class="dotc ${d.rest ? 'rest' : ''}"></span>${escapeHTML(d.day)}</td>
                <td>${escapeHTML(d.title)}</td>
                <td>${toFa(d.duration)} دقیقه</td>
                <td>${escapeHTML(d.intensity || '—')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="panel" style="background:linear-gradient(140deg,rgba(200,247,81,.07),var(--card));border-color:var(--lime-line)">
        <h3>چه چیزی در انتظار توست؟</h3>
        <ul style="list-style:none;padding:0;margin:0;font-size:12px;color:var(--muted);line-height:2">
          <li>✓ ۱۲ هفته در ۳ فاز، با یک دیلود و تست پایانی</li>
          <li>✓ جلسه‌های ${toFa(plan.days)} روز در هفته، حدود ${toFa(plan.duration)} دقیقه</li>
          <li>✓ کتابخانه حرکات با راهنمای سه‌خطی تکنیک</li>
          <li>✓ حالت آفلاین برای باشگاه</li>
          <li>✓ گزارش انسجام جلسه (اختیاری، برای خودت)</li>
        </ul>
      </div>
    </div>
  `;

  const openBreakdown = () => {
    openModal(`
      <div class="modal-h">
        <h3>چرا ${toFa(plan.match)}٪ تطابق؟</h3>
        <button class="close" data-close type="button">${ICONS.close}</button>
      </div>
      <ul class="brk">
        ${plan.breakdown.map(b => `
          <li>
            <div class="top"><b>${escapeHTML(b.label)}</b><span>${toFa(Math.round(b.pct))}٪</span></div>
            <div class="b"><i style="width:${Math.max(0, Math.min(100, b.pct))}%"></i></div>
            <div class="why">${escapeHTML(b.why)}</div>
          </li>
        `).join('')}
      </ul>
      <div style="font-size:10.5px;color:var(--muted);margin-top:12px;line-height:1.8">
        این عدد میانگین وزنی این معیارهاست، نه یک ادعای علمی. اگر یکی از پاسخ‌ها را عوض کنی، عدد و برنامه هر دو تغییر می‌کنند.
      </div>
      <button class="btn primary block" style="margin-top:12px" data-close type="button">فهمیدم، برو به برنامه</button>
    `, {
      onClose: () => {
        // If user clicked "فهمیدم" inside modal, they go to plan
      },
    });
    // The modal button navigates
    document.querySelectorAll('.modal-overlay .btn.primary[data-close]').forEach(b => {
      b.addEventListener('click', () => navigate('/plan'));
    });
  };

  viewOutlet.querySelector('#show-breakdown').addEventListener('click', openBreakdown);
  viewOutlet.querySelector('#ring').addEventListener('click', openBreakdown);
}
