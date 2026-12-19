// ============================================================
// Landing page (public, fullscreen)
// ============================================================

import { ICONS, escapeHTML } from '../ui.js';
import { PLACES } from '../data.js';

const ROUTE_ART = {
  'home-none': `
    <svg viewBox="0 0 390 96" preserveAspectRatio="none">
      <rect width="390" height="96" fill="url(#lgrad)"/>
      <g stroke="#c8f751" stroke-width="4" fill="none" stroke-linecap="round" opacity=".9">
        <circle cx="195" cy="26" r="8" fill="#c8f751" stroke="none"/>
        <path d="M195 38 L195 62"/>
        <path d="M195 46 L175 56 M195 46 L215 56"/>
        <path d="M195 62 L181 86 M195 62 L209 86"/>
      </g>
    </svg>`,
  'home-dumbbell': `
    <svg viewBox="0 0 390 96" preserveAspectRatio="none">
      <rect width="390" height="96" fill="url(#lgrad)"/>
      <g fill="#c8f751" opacity=".9">
        <rect x="170" y="42" width="50" height="8" rx="4"/>
        <rect x="158" y="32" width="12" height="28" rx="5"/>
        <rect x="220" y="32" width="12" height="28" rx="5"/>
      </g>
      <g stroke="#ff6a3d" stroke-width="2.5" fill="none" opacity=".8">
        <path d="M140 68c12 9 24 9 36 0s24-9 36 0 24 9 36 0"/>
      </g>
    </svg>`,
  'gym': `
    <svg viewBox="0 0 390 96" preserveAspectRatio="none">
      <rect width="390" height="96" fill="url(#lgrad)"/>
      <g stroke="#c8f751" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".9">
        <path d="M60 48 H330"/>
        <path d="M60 34 V62 M90 34 V62 M300 34 V62 M330 34 V62"/>
      </g>
      <g fill="#ff6a3d" opacity=".9">
        <rect x="52" y="30" width="10" height="36" rx="3"/>
        <rect x="328" y="30" width="10" height="36" rx="3"/>
      </g>
    </svg>`,
  'special': `
    <svg viewBox="0 0 390 96" preserveAspectRatio="none">
      <rect width="390" height="96" fill="url(#lgrad)"/>
      <g fill="none" stroke="#c8f751" stroke-width="4" stroke-linecap="round" opacity=".9">
        <circle cx="195" cy="30" r="10"/>
        <path d="M195 40 V66 M195 48 L175 58 M195 48 L215 58 M195 66 L181 88 M195 66 L209 88"/>
      </g>
      <g fill="#ff6a3d">
        <circle cx="195" cy="16" r="3"/>
      </g>
    </svg>`,
};

function featureCard(icon, title, body) {
  return `
    <div class="feature">
      <div class="ic">${icon}</div>
      <h3>${escapeHTML(title)}</h3>
      <p>${escapeHTML(body)}</p>
    </div>
  `;
}

export function renderLanding({ outlet }) {
  outlet.innerHTML = `
    <div class="landing" style="min-height:100vh">
      <div class="landing-nav">
        <div class="container landing-nav-in">
          <span class="logo"><i>F</i> FitPath</span>
          <nav>
            <a href="#routes">مسیرها</a>
            <a href="#how">چطور کار می‌کند</a>
            <a href="#coach">مربی</a>
          </nav>
          <span class="sp"></span>
          <a class="btn primary sm" href="#/onboarding">شروع کن</a>
        </div>
      </div>

      <section class="hero">
        <div class="hero-grid"></div>
        <div class="container hero-in">
          <span class="chip">● ۶ سؤال، ۹۰ ثانیه، بدون ثبت‌نام</span>
          <h1>برنامه تمرینی که <em>دقیقاً مال خودت</em> است</h1>
          <p class="lead">از ورزش در خانه بدون هیچ وسیله تا بدنسازی حرفه‌ای در باشگاه. اول شرایطت را می‌فهمیم، بعد یک برنامه مشخص می‌سازیم — نه چهل برنامه گم‌شده.</p>
          <div class="hero-actions">
            <a class="btn primary lg" href="#/onboarding">شروع آنبوردینگ ۹۰ ثانیه‌ای ←</a>
            <a class="btn ghost lg" href="#/plan">دیدن یک جلسه نمونه</a>
          </div>
          <div class="trust">
            <div><b>۴</b>مسیر اصلی</div>
            <div><b>۳</b>سطح</div>
            <div><b>۱۲</b>هفته برنامه</div>
            <div><b>۰</b>تجهیزات</div>
          </div>
        </div>
      </section>

      <section class="section" id="routes">
        <div class="container">
          <h2>چهار مسیر، نه چهل برنامه</h2>
          <p class="sub">اول محل تمرینت را می‌گویی؛ بقیه مسیر را ما هدایت می‌کنیم.</p>
          <div class="routes">
            ${PLACES.map(p => `
              <div class="route">
                <div class="art">
                  <svg style="position:absolute;width:0;height:0">
                    <defs>
                      <linearGradient id="lgrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="#22301f"/>
                        <stop offset="100%" stop-color="#0c110e"/>
                      </linearGradient>
                    </defs>
                  </svg>
                  ${ROUTE_ART[p.id] || ''}
                  <span class="tag">${escapeHTML(p.desc)}</span>
                </div>
                <div class="bd">
                  <h3>${escapeHTML(p.label)}</h3>
                  <p>${escapeHTML(p.desc)} — برنامه بر اساس تجهیزات در دسترس ساخته می‌شود.</p>
                  <div class="meta">
                    <span>۳ جلسه</span>
                    <span>۴۵ دقیقه</span>
                    <span>۱۲ هفته</span>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <section class="section" id="how">
        <div class="container">
          <h2>چطور کار می‌کند</h2>
          <p class="sub">سه قدم ساده، بدون ثبت‌نام و بدون پرداخت.</p>
          <div class="features">
            ${featureCard('①', 'آنبوردینگ ۹۰ ثانیه‌ای', 'شش سؤال در مورد محل تمرین، هدف، سطح، تعداد روز و مدت جلسه. همه اختیاری — ولی هر جواب مسیرت را دقیق‌تر می‌کند.')}
            ${featureCard('②', 'برنامه ۱۲ هفته‌ای سه‌فازی', 'فاز ۱ یادگیری فرم، فاز ۲ افزایش حجم، فاز ۳ قدرت. هر هفته یک دیلود و تست پایانی. برنامه با شرایط تو ساخته می‌شود.')}
            ${featureCard('③', 'پیگیری و انسجام', 'هر جلسه ثبت می‌شود؛ گزارش انسجام به خودت نشان می‌دهد چقدر با برنامه هماهنگ بودی. مربی هم فقط کسی را می‌بیند که به او نیاز دارد.')}
            ${featureCard('🏋️', 'کتابخانه حرکات', 'بیش از ۳۰ حرکت با راهنمای سه‌خطی تکنیک، فیلترشده بر اساس تجهیزات در دسترس.')}
            ${featureCard('📶', 'حالت آفلاین', 'در باشگاه با سیگنال ضعیف، جلسه از حافظه گوشی باز می‌شود؛ ثبت‌ها صف می‌شوند و خودکار آپلود می‌شوند.')}
            ${featureCard('📷', 'شمارش تکرار اختیاری', 'با دوربین گوشی، تکرار اسکوات و ددلیفت شمرده می‌شود — پردازش محلی، هیچ ویدیویی ارسال نمی‌شود.')}
          </div>
        </div>
      </section>

      <section class="section" id="coach">
        <div class="container">
          <h2>برای مربی‌ها</h2>
          <p class="sub">میز اشراف مربی، ۲۴ شاگرد را در یک نگاه نشان می‌دهد — مرتب‌شده بر اساس نیاز، نه الفبا.</p>
          <div class="features">
            ${featureCard('🎯', 'اولویت‌بندی نیاز', 'فهرست شاگردان بر اساس انسجام و غیبت مرتب می‌شود. مربی فقط کسی را می‌بیند که امروز به او نیاز دارد.')}
            ${featureCard('💬', 'تلنگر با لحن', 'سه لحن آماده — دوستانه، جدی، تشویقی — با سقف هفتگی برای جلوگیری از آزار.')}
            ${featureCard('🎬', 'بازبینی کلیپ هفتگی', 'هفته‌ای یک کلیپ ۱۰ ثانیه‌ای از سخت‌ترین ست. مربی نظر می‌دهد و پرچم پرش وزنه را بررسی می‌کند.')}
          </div>
        </div>
      </section>

      <div class="container">
        <div class="cta-band">
          <h2>۹۰ ثانیه وقت داری؟</h2>
          <p>شش سؤال، بدون ثبت‌نام، و یک برنامه مشخص در پایان. اگر خواستی بعداً حساب بسازی و همه‌چیز را همگام کنی.</p>
          <a class="btn primary lg" href="#/onboarding">شروع کن ←</a>
        </div>
      </div>

      <footer class="container site-footer">
        <span>© FitPath — پیش‌نمایش</span>
        <span>ساخته‌شده با Vanilla JS + Supabase</span>
      </footer>
    </div>
  `;
}
