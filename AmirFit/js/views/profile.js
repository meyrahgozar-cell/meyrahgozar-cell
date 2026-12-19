// ============================================================
// Profile — auth, role, settings, coach demo mode
// ============================================================

import {
  getState, setUser, clearUser, setSettings, setCoach, resetStore,
} from '../store.js';
import { navigate } from '../router.js';
import { escapeHTML, toFa, toast, openModal, ICONS } from '../ui.js';
import { signIn, signUp, signOut, getSession, fetchProfile } from '../supabase.js';
import { DEMO_STUDENTS } from '../data.js';

export function renderProfile({ viewOutlet, setAppbar }) {
  setAppbar({ title: 'پروفایل' });

  const state = getState();
  const user = state.user;
  const profile = state.profile;
  const settings = state.settings;
  const isCoach = profile?.role === 'coach' || user?.role === 'coach' || !!state.coach?.demoMode;

  viewOutlet.innerHTML = `
    <div class="pad">
      <span class="eyebrow">${user ? 'حساب فعال' : 'حالت مهمان'}</span>
      <h2 style="font-size:20px;margin-bottom:3px">${escapeHTML(profile?.name || user?.name || 'کاربر مهمان')}</h2>
      <p class="muted" style="font-size:12px;margin-bottom:13px">
        ${user ? escapeHTML(user.email || '') : 'برای ذخیره‌ی پیشرفت، حساب بساز. آنبوردینگ بدون ثبت‌نام هم کار می‌کند.'}
      </p>

      ${!user ? renderAuthCard() : renderAccountCard(user, profile)}
      ${renderRoleCard(isCoach, state)}
      ${renderSettingsCard(settings)}
      ${renderDataCard()}
      ${renderAboutCard()}
    </div>
  `;

  wireAuthForm();
  wireAccountCard();
  wireRoleCard();
  wireSettingsCard();
  wireDataCard();
}

// ---- Auth ----
function renderAuthCard() {
  return `
    <div class="panel first">
      <h3>ورود / ثبت‌نام</h3>
      <p class="muted" style="font-size:11.5px;line-height:1.75;margin-bottom:12px">
        با حساب کاربری، جلسات و پیشرفتت در Supabase ذخیره می‌شود و در هر دستگاهی در دسترس است.
      </p>
      <div id="auth-tabs" style="display:flex;gap:6px;margin-bottom:10px">
        <button class="btn ghost sm" type="button" data-tab="signin" style="flex:1">ورود</button>
        <button class="btn ghost sm" type="button" data-tab="signup" style="flex:1">ثبت‌نام</button>
      </div>
      <form id="auth-form">
        <div class="field">
          <label>ایمیل</label>
          <input type="email" name="email" required placeholder="you@example.com">
        </div>
        <div class="field">
          <label>رمز عبور</label>
          <input type="password" name="password" required minlength="6" placeholder="حداقل ۶ کاراکتر">
        </div>
        <div class="field" id="name-field" style="display:none">
          <label>نام نمایشی</label>
          <input type="text" name="name" placeholder="نام تو">
        </div>
        <div class="field" id="role-field" style="display:none">
          <label>نقش</label>
          <select name="role">
            <option value="student">شاگرد</option>
            <option value="coach">مربی</option>
          </select>
        </div>
        <button class="btn primary block" type="submit" id="auth-submit">ورود</button>
      </form>
      <div class="note" style="margin-top:11px">
        <b>حالت مهمان</b>
        اگر بدون حساب ادامه بدهی، همه‌چیز در همین مرورگر ذخیره می‌شود. با پاک کردن حافظه مرورگر از بین می‌رود.
      </div>
    </div>
  `;
}

function wireAuthForm() {
  const form = document.getElementById('auth-form');
  if (!form) return;

  let mode = 'signin';

  document.querySelectorAll('#auth-tabs button').forEach(btn => {
    btn.addEventListener('click', () => {
      mode = btn.dataset.tab;
      document.querySelectorAll('#auth-tabs button').forEach(b => b.classList.toggle('primary', b === btn));
      document.getElementById('name-field').style.display = mode === 'signup' ? 'block' : 'none';
      document.getElementById('role-field').style.display = mode === 'signup' ? 'block' : 'none';
      document.getElementById('auth-submit').textContent = mode === 'signup' ? 'ثبت‌نام' : 'ورود';
    });
  });

  document.querySelector('#auth-tabs button[data-tab="signin"]').classList.add('primary');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submit = document.getElementById('auth-submit');
    submit.disabled = true;
    submit.textContent = mode === 'signup' ? 'در حال ثبت‌نام…' : 'در حال ورود…';

    const fd = new FormData(form);
    const email = String(fd.get('email') || '').trim();
    const password = String(fd.get('password') || '');

    try {
      if (mode === 'signup') {
        const name = String(fd.get('name') || '').trim() || email.split('@')[0];
        const role = String(fd.get('role') || 'student');
        await signUp({ email, password, name, role });
        toast('حساب ساخته شد — ایمیلت را برای تأیید بررسی کن');
      } else {
        await signIn({ email, password });
        toast('خوش آمدی!');
      }
      // Auth change listener in app.js will refresh state and re-render
      const session = await getSession();
      if (session?.user) {
        const profile = await fetchProfile(session.user.id).catch(() => null);
        setUser({ ...session.user, role: profile?.role || 'student' }, profile);
      }
      navigate('/dashboard');
    } catch (err) {
      console.error('[auth]', err);
      toast('خطا: ' + (err.message || 'ورود ناموفق'), 'err', 4000);
      submit.disabled = false;
      submit.textContent = mode === 'signup' ? 'ثبت‌نام' : 'ورود';
    }
  });
}

// ---- Account card ----
function renderAccountCard(user, profile) {
  return `
    <div class="panel first">
      <h3>حساب کاربری</h3>
      <div class="mrow">
        <span class="st">✓</span>
        <span class="nm">ایمیل<small>${escapeHTML(user.email || '')}</small></span>
        <span class="vl">فعال</span>
      </div>
      <div class="mrow">
        <span class="st">✓</span>
        <span class="nm">نقش<small>${profile?.role === 'coach' ? 'مربی — دسترسی به میز مربی' : 'شاگرد — مسیر ۱۲ هفته'}</small></span>
        <span class="vl">${profile?.role === 'coach' ? 'مربی' : 'شاگرد'}</span>
      </div>
      <div style="display:flex;gap:8px;margin-top:11px">
        <button class="btn ghost sm" type="button" data-signout style="flex:1">خروج از حساب</button>
      </div>
    </div>
  `;
}

function wireAccountCard() {
  document.querySelector('[data-signout]')?.addEventListener('click', async () => {
    if (!confirm('از حساب خارج می‌شوی؟')) return;
    try {
      await signOut();
      clearUser();
      toast('خارج شدی');
      navigate('/');
    } catch (e) {
      toast('خطا در خروج', 'err');
    }
  });
}

// ---- Role card ----
function renderRoleCard(isCoach, state) {
  const hasDemo = state.coach?.demoMode;
  return `
    <div class="panel">
      <h3>حالت مربی</h3>
      <p class="muted" style="font-size:11.5px;line-height:1.75;margin-bottom:11px">
        ${isCoach
          ? 'تو به میز مربی دسترسی داری. می‌توانی شاگردان را ببینی، تلنگر بفرستی و کلیپ‌ها را بازبینی کنی.'
          : 'اگر می‌خواهی نمای مربی را ببینی، حالت دمو را روشن کن. داده‌های نمونه برای آشنایی است.'}
      </p>
      <div class="toggle" id="coach-demo-toggle">
        <span class="sw ${hasDemo || isCoach ? '' : 'off'}"></span>
        <div class="tx">
          ${isCoach ? 'نمای مربی فعال است' : 'حالت دمو — نمای مربی'}
          <small>${isCoach ? 'برای دیدن میز مربی' : 'داده‌های نمونه، بدون اثر روی حساب'}</small>
        </div>
      </div>
      ${(isCoach || hasDemo) ? `
        <a class="btn primary block" href="#/coach" style="margin-top:10px">رفتن به میز مربی ←</a>
      ` : ''}
    </div>
  `;
}

function wireRoleCard() {
  const t = document.getElementById('coach-demo-toggle');
  if (!t) return;
  t.addEventListener('click', () => {
    const s = getState();
    const isCoach = s.profile?.role === 'coach' || s.user?.role === 'coach';
    if (isCoach) {
      toast('تو مربی هستی — از میز مربی استفاده کن');
      return;
    }
    setCoach({ demoMode: !s.coach?.demoMode });
    toast(s.coach?.demoMode ? 'حالت دمو غیرفعال شد' : 'حالت دمو فعال شد — میز مربی باز شد');
    window.FitPath?.render?.();
  });
}

// ---- Settings card ----
function renderSettingsCard(settings) {
  return `
    <div class="panel">
      <h3>تنظیمات</h3>
      <div class="toggle" data-setting="notifications">
        <span class="sw ${settings.notifications ? '' : 'off'}"></span>
        <div class="tx">اعلان‌ها<small>یادآوری جلسه و تلنگر مربی</small></div>
      </div>
      <div class="toggle" data-setting="cameraEnabled">
        <span class="sw ${settings.cameraEnabled ? '' : 'off'}"></span>
        <div class="tx">شمارش تکرار با دوربین<small>پردازش محلی، هیچ ویدیویی ارسال نمی‌شود</small></div>
      </div>
      <div class="toggle" data-setting="showInLeaderboard">
        <span class="sw ${settings.showInLeaderboard ? '' : 'off'}"></span>
        <div class="tx">نمایش نام در رنکینگ<small>اگر خاموش کنی، فقط رتبه‌ات را می‌بینی</small></div>
      </div>
      <div class="toggle" data-setting="offlineMode">
        <span class="sw ${settings.offlineMode ? '' : 'off'}"></span>
        <div class="tx">حالت آفلاین اجباری<small>برای باشگاه با سیگنال ضعیف</small></div>
      </div>
    </div>
  `;
}

function wireSettingsCard() {
  document.querySelectorAll('[data-setting]').forEach(t => {
    t.addEventListener('click', () => {
      const key = t.dataset.setting;
      const cur = getState().settings[key];
      setSettings({ [key]: !cur });
      t.querySelector('.sw').classList.toggle('off', !(!cur));
      toast('تنظیمات ذخیره شد');
    });
  });
}

// ---- Data card ----
function renderDataCard() {
  const state = getState();
  const sessionCount = state.sessions.length;
  const logCount = state.logs.length;
  return `
    <div class="panel">
      <h3>داده‌های من</h3>
      <div class="mrow">
        <span class="st">✓</span>
        <span class="nm">جلسات ثبت‌شده<small>در این دستگاه</small></span>
        <span class="vl">${toFa(sessionCount)}</span>
      </div>
      <div class="mrow">
        <span class="st">✓</span>
        <span class="nm">ست‌های ثبت‌شده<small>مجموع</small></span>
        <span class="vl">${toFa(logCount)}</span>
      </div>
      <div class="mrow">
        <span class="st">✓</span>
        <span class="nm">در صف آپلود<small>ثبت‌های آفلاین</small></span>
        <span class="vl">${toFa(state.offlineQueue.length)}</span>
      </div>
      <div style="display:flex;gap:8px;margin-top:11px">
        <button class="btn ghost sm" type="button" data-export style="flex:1">خروجی JSON</button>
        <button class="btn danger sm" type="button" data-reset style="flex:1">پاک کردن داده‌ها</button>
      </div>
    </div>
  `;
}

function wireDataCard() {
  document.querySelector('[data-export]')?.addEventListener('click', () => {
    const state = getState();
    const data = JSON.stringify(state, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fitpath-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('فایل خروجی دانلود شد');
  });

  document.querySelector('[data-reset]')?.addEventListener('click', async () => {
    if (!confirm('همه داده‌های محلی پاک شود؟ این کار برگشت‌پذیر نیست.')) return;
    resetStore();
    toast('داده‌ها پاک شد');
    navigate('/');
    setTimeout(() => location.reload(), 300);
  });
}

// ---- About card ----
function renderAboutCard() {
  return `
    <div class="panel">
      <h3>درباره FitPath</h3>
      <p class="muted" style="font-size:11.5px;line-height:1.9;margin-bottom:9px">
        یک نمونه اولیه کامل با Vanilla JS و Supabase. همه چیز محلی کار می‌کند — حتی آفلاین.
      </p>
      <div style="font-size:10.5px;color:var(--muted-2);line-height:1.75">
        نسخه ۱.۰ • بدون فریمورک • ۱۶ صفحه
      </div>
    </div>
  `;
}
