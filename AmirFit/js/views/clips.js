// ============================================================
// Clips — student's weekly clips + coach feedback + auto flags
// ============================================================

import { getState } from '../store.js';
import { navigate } from '../router.js';
import { escapeHTML, toFa, openModal, ICONS, toast } from '../ui.js';
import { DEMO_CLIPS } from '../data.js';
import { fetchClips } from '../supabase.js';

const STATUS_LABEL = {
  wait: 'در انتظار',
  ok: 'تأیید شد',
  rev: 'نیاز به اصلاح',
};

export function renderClips({ viewOutlet, setAppbar }) {
  const state = getState();

  setAppbar({
    title: 'بازبینی هفتگی',
    right: '<span class="chip">مربی اختصاصی</span>',
  });

  let clips = [];
  let loading = true;
  let flags = [];

  function render() {
    viewOutlet.innerHTML = `
      <div class="pad">
        <span class="eyebrow">بازبینی هفتگی مربی</span>
        <h2 style="font-size:19px;margin-bottom:3px">کلیپ‌های هفته ${toFa(state.progress.currentWeek)}</h2>
        <p class="muted" style="font-size:11.5px;margin-bottom:13px;line-height:1.85">
          هفته‌ای یک کلیپ ۱۰ ثانیه‌ای از سخت‌ترین ست. فقط برای سطح مربی اختصاصی.
        </p>

        ${loading ? renderLoading() : renderList(clips)}

        ${!loading && clips.some(c => c.status === 'rev') ? renderCoachNote(clips) : ''}

        ${!loading && flags.length > 0 ? renderFlags(flags) : ''}

        <div class="note">
          <b>لحن مهم است</b>
          هیچ‌جا کلمه «تقلب» نیامده. مربی می‌گوید «کمرت گرد شد»، نه «دروغ گفتی».
        </div>
      </div>
    `;

    if (!loading) {
      wireClipEvents();
    }
  }

  function wireClipEvents() {
    viewOutlet.querySelectorAll('[data-clip-detail]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.clipDetail;
        const clip = clips.find(c => c.id === id);
        if (clip) openClipDetail(clip);
      });
    });

    viewOutlet.querySelectorAll('[data-ack-note]').forEach(btn => {
      btn.addEventListener('click', () => {
        toast('ثبت شد — مربی می‌بیند که نظر را دیدی');
      });
    });
  }

  function openClipDetail(clip) {
    openModal(`
      <div class="modal-h">
        <h3>${escapeHTML(clip.exercise)}</h3>
        <button class="close" data-close type="button">${ICONS.close}</button>
      </div>
      <div class="vidbox">
        <div class="play">▶</div>
        <span>کلیپ ۱۰ ثانیه‌ای — ${escapeHTML(clip.meta)}</span>
      </div>
      ${clip.note ? `
        <div class="flagbox" style="background:var(--lime-soft);border-color:var(--lime-line)">
          <b style="color:var(--lime)">نظر مربی</b>
          <p style="color:var(--txt)">${escapeHTML(clip.note)}</p>
        </div>
      ` : ''}
      <div class="mrow" style="margin-top:11px">
        <span class="st ${clip.status === 'rev' ? 'warn' : ''}">${clip.status === 'ok' ? '✓' : clip.status === 'rev' ? '!' : '…'}</span>
        <span class="nm">وضعیت<small>${STATUS_LABEL[clip.status]}</small></span>
        <span class="vl">${STATUS_LABEL[clip.status]}</span>
      </div>
      <button class="btn primary block" data-close type="button" style="margin-top:12px">بستن</button>
    `);
  }

  // ---- Sub-renderers ----
  function renderLoading() {
    return `
      <div class="panel first">
        <div class="skeleton" style="height:56px;margin-bottom:8px"></div>
        <div class="skeleton" style="height:56px;margin-bottom:8px"></div>
        <div class="skeleton" style="height:56px"></div>
      </div>
    `;
  }

  function renderList(items) {
    if (!items.length) {
      return `
        <div class="panel first">
          <h3>هیچ کلیپی ثبت نشده</h3>
          <p class="muted" style="font-size:11.5px;line-height:1.8;margin-bottom:11px">
            در جلسات بعدی می‌توانی از سخت‌ترین ست کلیپ ۱۰ ثانیه‌ای بگیری.
          </p>
          <a class="btn ghost block" href="#/plan">برو به برنامه</a>
        </div>
      `;
    }
    return items.map(c => `
      <div class="clip">
        <div class="th">${escapeHTML(c.icon || '🎬')}<span>${toFa('0:10')}</span></div>
        <div class="in">
          <b>${escapeHTML(c.exercise)}</b>
          <small>${escapeHTML(c.meta)}</small>
        </div>
        <span class="stt ${c.status}">${STATUS_LABEL[c.status]}</span>
      </div>
    `).join('');
  }

  function renderCoachNote(items) {
    const rev = items.find(c => c.status === 'rev' && c.note);
    if (!rev) return '';
    return `
      <div class="panel" style="border-color:var(--orange-line);background:var(--orange-soft)">
        <h3 style="color:#ffb79f">نظر مربی — ${escapeHTML(rev.exercise)}</h3>
        <p style="margin:0 0 10px;font-size:11px;color:var(--muted);line-height:1.85">
          ${escapeHTML(rev.note)}
        </p>
        <div style="display:flex;gap:6px">
          <button class="btn ghost sm" type="button" data-clip-detail="${rev.id}" style="flex:1">دیدن کلیپ</button>
          <button class="btn primary sm" type="button" data-ack-note style="flex:1">فهمیدم</button>
        </div>
      </div>
    `;
  }

  function renderFlags(items) {
    return `
      <div class="panel">
        <h3>پرچم خودکار این هفته</h3>
        ${items.map(f => `
          <div class="mrow">
            <span class="st ${f.warn ? 'warn' : ''}">${f.warn ? '!' : '✓'}</span>
            <span class="nm">
              ${escapeHTML(f.label)}
              <small>${escapeHTML(f.sub)}</small>
            </span>
            <span class="vl ${f.warn ? 'warn' : ''}">${escapeHTML(f.value)}</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  // ---- Data loading ----
  (async () => {
    try {
      // Try Supabase first
      const user = state.user;
      if (user?.id) {
        const remote = await fetchClips(user.id);
        if (remote && remote.length) {
          clips = remote.map(r => ({
            id: r.id,
            exercise: r.exercise_name || 'کلیپ',
            meta: r.meta || '',
            icon: r.icon || '🎬',
            status: r.status || 'wait',
            note: r.coach_note || '',
          }));
        }
      }
    } catch (e) {
      console.warn('[clips] fetch failed, using demo', e);
    }

    if (!clips.length) {
      clips = DEMO_CLIPS.slice();
    }

    flags = computeAutoFlags(state);
    loading = false;
    render();
  })();

  render();
}

function computeAutoFlags(state) {
  const flags = [];
  // Weight jump flag
  const logs = state.logs || [];
  const byEx = {};
  for (const l of logs) (byEx[l.exerciseId] ||= []).push(l);

  let weightJump = null;
  for (const [exId, arr] of Object.entries(byEx)) {
    if (arr.length < 2) continue;
    arr.sort((a, b) => a.ts - b.ts);
    const first = arr[0].weight || 0;
    const last = arr[arr.length - 1].weight || 0;
    if (first > 0 && last > first * 1.3) {
      weightJump = { exId, first, last, pct: Math.round((last / first - 1) * 100) };
      break;
    }
  }
  if (weightJump) {
    flags.push({
      label: `پرش وزنه ${toFa(weightJump.pct)}٪`,
      sub: `${toFa(weightJump.first)} ← ${toFa(weightJump.last)} کیلو در یک هفته`,
      value: 'بررسی شد',
      warn: true,
    });
  }

  // Coherence average
  const done = (state.sessions || []).filter(s => s.status === 'done' && s.coherence);
  if (done.length) {
    const avg = Math.round(done.reduce((s, x) => s + x.coherence.overall, 0) / done.length);
    flags.push({
      label: 'انسجام جلسات',
      sub: `میانگین ${toFa(avg)} از ۱۰۰ در ${toFa(done.length)} جلسه`,
      value: avg >= 80 ? 'سالم' : 'نیاز به توجه',
      warn: avg < 80,
    });
  }

  return flags;
}
