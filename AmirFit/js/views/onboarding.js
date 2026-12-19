// ============================================================
// Onboarding — 6 steps, no signup required
// ============================================================

import { ONBOARDING_STEPS, buildPlan } from '../data.js';
import { getState, setAnswers, setPlan } from '../store.js';
import { navigate } from '../router.js';
import { escapeHTML, toFa } from '../ui.js';

export function renderOnboarding({ outlet }) {
  const state = getState();
  let answers = { ...(state.answers || {}) };
  let step = 0;

  const total = ONBOARDING_STEPS.length;

  function stepValue(key) {
    return answers[key];
  }

  function setValue(key, v) {
    answers[key] = v;
  }

  function render() {
    const s = ONBOARDING_STEPS[step];
    const pct = Math.round(((step) / total) * 100);
    const isLast = step === total - 1;

    outlet.innerHTML = `
      <div class="ob-wrap">
        <div class="row" style="padding:16px 0 8px">
          <a class="logo" href="#/" style="display:flex;align-items:center;gap:7px;font-weight:800;font-size:15px">
            <i style="width:24px;height:24px;border-radius:8px;background:linear-gradient(135deg,var(--lime),var(--lime-d));display:grid;place-items:center;color:#0b0f0a;font-size:12px;font-weight:900;font-style:normal">F</i>
            FitPath
          </a>
          <span class="sp"></span>
          <button class="btn ghost sm" type="button" data-cancel>انصراف</button>
        </div>

        <div class="ob-top">
          <span>گام ${toFa(step + 1)} از ${toFa(total)}</span>
          <span>${state.user ? 'حساب: ' + escapeHTML(state.user.email || '') : 'بدون ثبت‌نام'}</span>
        </div>
        <div class="bar"><i style="width:${Math.max(8, pct)}%"></i></div>

        <div class="q-card" id="qcard"></div>
      </div>
    `;

    outlet.querySelector('[data-cancel]').addEventListener('click', () => {
      if (confirm('از آنبوردینگ خارج می‌شوی؟ پاسخ‌ها ذخیره نمی‌شوند.')) {
        navigate('/');
      }
    });

    const qcard = outlet.querySelector('#qcard');
    renderStep(qcard, s);
  }

  function renderStep(qcard, s) {
    const current = stepValue(s.key);

    if (s.type === 'age-gender') {
      qcard.innerHTML = `
        <h2>${escapeHTML(s.title)}</h2>
        <p class="hint">${escapeHTML(s.hint)}</p>
        <div class="field-row">
          <div class="field">
            <label>سن</label>
            <input type="number" min="12" max="90" name="age" placeholder="۲۸" value="${answers.age || ''}">
          </div>
          <div class="field">
            <label>جنسیت</label>
            <select name="gender">
              <option value="">— انتخاب کن —</option>
              <option value="m" ${answers.gender === 'm' ? 'selected' : ''}>مرد</option>
              <option value="f" ${answers.gender === 'f' ? 'selected' : ''}>زن</option>
            </select>
          </div>
        </div>
        <p class="hint" style="margin-top:6px">اگر دوست نداری، می‌توانی بدون پر کردن رد کنی.</p>
        <div class="ob-nav">
          ${step > 0 ? '<button class="btn ghost" data-prev type="button">← قبلی</button>' : ''}
          <button class="btn primary" data-next type="button">بعدی ←</button>
        </div>
      `;
      qcard.querySelector('[data-prev]')?.addEventListener('click', () => goPrev());
      qcard.querySelector('[data-next]').addEventListener('click', () => {
        const age = qcard.querySelector('input[name=age]').value.trim();
        const gender = qcard.querySelector('select[name=gender]').value;
        if (age) answers.age = Number(age);
        if (gender) answers.gender = gender;
        goNext();
      });
      return;
    }

    qcard.innerHTML = `
      <h2>${escapeHTML(s.title)}</h2>
      <p class="hint">${escapeHTML(s.hint)}</p>
      <div id="opts"></div>
      <div class="ob-nav">
        ${step > 0 ? '<button class="btn ghost" data-prev type="button">← قبلی</button>' : ''}
        <button class="btn primary" data-next type="button" ${current ? '' : 'disabled'}>${isLast ? 'ساختن برنامه ←' : 'بعدی ←'}</button>
      </div>
    `;

    const optsEl = qcard.querySelector('#opts');
    s.options.forEach(opt => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt' + (current === opt.id ? ' sel' : '');
      btn.innerHTML = `
        ${opt.icon ? `<span class="ico">${opt.icon}</span>` : ''}
        <span style="flex:1;min-width:0">
          <span class="t">${escapeHTML(opt.label)}</span>
          ${opt.desc ? `<span class="s">${escapeHTML(opt.desc)}</span>` : ''}
        </span>
        <span class="chk">${current === opt.id ? '✓' : ''}</span>
      `;
      btn.addEventListener('click', () => {
        setValue(s.key, opt.id);
        optsEl.querySelectorAll('.opt').forEach(o => o.classList.remove('sel'));
        btn.classList.add('sel');
        btn.querySelector('.chk').textContent = '✓';
        optsEl.querySelectorAll('.opt').forEach(o => {
          if (o !== btn) o.querySelector('.chk').textContent = '';
        });
        qcard.querySelector('[data-next]').disabled = false;
      });
      optsEl.appendChild(btn);
    });

    qcard.querySelector('[data-prev]')?.addEventListener('click', () => goPrev());
    qcard.querySelector('[data-next]').addEventListener('click', () => {
      if (!answers[s.key]) return;
      goNext();
    });
  }

  function goPrev() {
    if (step === 0) return;
    step--;
    render();
  }

  function goNext() {
    if (step < total - 1) {
      step++;
      render();
      return;
    }
    // Finish — build plan
    setAnswers(answers);
    const plan = buildPlan(answers);
    setPlan(plan);
    navigate('/result');
  }

  render();
}
