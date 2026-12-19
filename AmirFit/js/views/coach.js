// ============================================================
// Coach desk — student list, nudge composer, clip review
// ============================================================

import { getState, setCoach } from '../store.js';
import { navigate } from '../router.js';
import {
  escapeHTML, toFa, openModal, ICONS, toast, confirmDialog,
} from '../ui.js';
import { DEMO_STUDENTS, DEMO_CLIPS, TONES, NUDGE_PRESETS } from '../data.js';
import { listStudents, sendNudge, fetchClips, updateClipStatus } from '../supabase.js';

const MAX_NUDGES_PER_WEEK = 2;
const NUDGE_HOURS = { from: 8, to: 22 };

export function renderCoachDesk({ params, viewOutlet, setAppbar }) {
  if (params.id) {
    renderStudentDetail(params.id, viewOutlet, setAppbar);
  } else {
    renderStudentList(viewOutlet, setAppbar);
  }
}

// ------------------------------------------------------------
// Student list
// ------------------------------------------------------------
function renderStudentList(viewOutlet, setAppbar) {
  const state = getState();
  const me = state.profile?.name || 'مربی';

  setAppbar({
    title: 'میز مربی',
    right: `<span class="chip">${toFa(24)} شاگرد</span>`,
  });

  let students = [];
  let loading = true;
  let filter = 'all';
  let query = '';

  function applyFilters() {
    let list = students.slice();
    if (filter === 'attention') list = list.filter(s => s.needsAttention);
    else if (filter === 'groupA') list = list; // all in demo
    else if (filter === 'new') list = list.filter(s => s.coherence < 70);

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(s => (s.name || '').toLowerCase().includes(q));
    }
    // Sort: needs attention first, then low coherence
    list.sort((a, b) => {
      const an = a.needsAttention ? 0 : 1;
      const bn = b.needsAttention ? 0 : 1;
      if (an !== bn) return an - bn;
      return (a.coherence || 0) - (b.coherence || 0);
    });
    return list;
  }

  function render() {
    const list = applyFilters();
    const counts = {
      attention: students.filter(s => s.needsAttention).length,
      waiting: 5,
      onTrack: Math.max(0, students.length - students.filter(s => s.needsAttention).length),
    };

    viewOutlet.innerHTML = `
      <div class="pad">
        <span class="eyebrow">امروز — ${new Date().toLocaleDateString('fa-IR', { weekday: 'long' })}</span>
        <h2 style="font-size:19px;margin-bottom:3px">کدام شاگرد به تو نیاز دارد؟</h2>
        <p class="muted" style="font-size:11.5px;margin-bottom:12px;line-height:1.85">
          فهرست بر اساس نیاز مرتب شده، نه بر اساس حروف الفبا.
        </p>

        <div class="sum">
          <div class="w"><b>${toFa(counts.attention)}</b><small>نیاز به توجه</small></div>
          <div><b>${toFa(counts.waiting)}</b><small>منتظر بازبینی</small></div>
          <div><b>${toFa(counts.onTrack)}</b><small>روی ریل</small></div>
        </div>

        <div class="search">
          ${ICONS.search}
          <input type="text" placeholder="جست‌وجوی شاگرد یا گروه…" value="${escapeHTML(query)}" id="coach-search">
        </div>

        <div class="fchips">
          <span class="${filter === 'all' ? 'on' : ''}" data-filter="all">همه</span>
          <span class="${filter === 'attention' ? 'on' : ''}" data-filter="attention">نیاز به توجه</span>
          <span class="${filter === 'groupA' ? 'on' : ''}" data-filter="groupA">گروه A</span>
          <span class="${filter === 'new' ? 'on' : ''}" data-filter="new">تازه‌وارد</span>
        </div>

        <div class="panel first" id="student-list">
          ${loading ? renderSkeleton() : (list.length ? list.map(renderStudentRow).join('') : renderEmpty())}
        </div>

        <div class="note">
          <b>اصل کار</b>
          مربی همه را نمی‌بیند؛ فقط کسی را می‌بیند که امروز به او نیاز دارد. بقیه خودشان جلو می‌روند.
        </div>
      </div>
    `;

    // Wire
    viewOutlet.querySelector('#coach-search')?.addEventListener('input', (e) => {
      query = e.target.value;
      const list2 = applyFilters();
      const el = viewOutlet.querySelector('#student-list');
      el.innerHTML = list2.length ? list2.map(renderStudentRow).join('') : renderEmpty();
      wireRowButtons();
    });

    viewOutlet.querySelectorAll('[data-filter]').forEach(chip => {
      chip.addEventListener('click', () => {
        filter = chip.dataset.filter;
        render();
      });
    });

    wireRowButtons();
  }

  function wireRowButtons() {
    viewOutlet.querySelectorAll('[data-poke]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const sid = btn.dataset.poke;
        const student = students.find(s => s.id === sid);
        if (student) openNudgeComposer(student);
      });
    });

    viewOutlet.querySelectorAll('[data-student]').forEach(row => {
      row.addEventListener('click', () => {
        navigate('/coach/student/' + row.dataset.student);
      });
    });
  }

  function renderStudentRow(s) {
    const avClass = s.needsAttention ? 'w' : (s.coherence >= 90 ? 'g' : '');
    const pokeClass = s.needsAttention ? 'w' : '';
    const pokeLabel = s.needsAttention ? 'تلنگر' : (s.coherence >= 90 ? 'تشویق' : 'بازبینی');
    return `
      <div class="stu" data-student="${escapeHTML(s.id)}" style="cursor:pointer">
        <div class="av ${avClass}">${escapeHTML(s.avatar || s.name[0] || '?')}</div>
        <div class="in">
          <b>${escapeHTML(s.name)}</b>
          <small>${escapeHTML(s.note || '')}</small>
        </div>
        <div class="sc ${s.needsAttention ? 'w' : ''}">
          <b>${toFa(s.coherence || 0)}</b>
          <small>انسجام</small>
        </div>
        <button class="poke ${pokeClass}" type="button" data-poke="${escapeHTML(s.id)}">${pokeLabel}</button>
      </div>
    `;
  }

  function renderSkeleton() {
    return `
      <div class="skeleton" style="height:50px;margin-bottom:8px"></div>
      <div class="skeleton" style="height:50px;margin-bottom:8px"></div>
      <div class="skeleton" style="height:50px;margin-bottom:8px"></div>
      <div class="skeleton" style="height:50px"></div>
    `;
  }

  function renderEmpty() {
    return `
      <div style="text-align:center;padding:20px 0;color:var(--muted);font-size:12px">
        شاگردی با این فیلتر پیدا نشد.
      </div>
    `;
  }

  // ---- Load students ----
  (async () => {
    try {
      const user = state.user;
      if (user?.id) {
        const remote = await listStudents(user.id);
        if (remote && remote.length) {
          students = remote.map(r => ({
            id: r.id,
            name: r.name || 'شاگرد',
            avatar: r.avatar || (r.name || '؟')[0],
            coherence: r.coherence || 0,
            missed: r.missed || 0,
            lastSeen: r.last_seen || '',
            note: r.note || '',
            needsAttention: !!r.needs_attention,
          }));
        }
      }
    } catch (e) {
      console.warn('[coach] listStudents failed, using demo', e);
    }

    if (!students.length) {
      students = DEMO_STUDENTS.slice();
    }

    loading = false;
    render();
  })();

  render();
}

// ------------------------------------------------------------
// Student detail
// ------------------------------------------------------------
function renderStudentDetail(studentId, viewOutlet, setAppbar) {
  const state = getState();

  setAppbar({
    title: 'جزئیات شاگرد',
    back: () => navigate('/coach'),
  });

  let student = DEMO_STUDENTS.find(s => s.id === studentId);
  let clips = DEMO_CLIPS.slice();
  let loading = true;

  function render() {
    if (!student) {
      viewOutlet.innerHTML = `
        <div class="pad">
          <div class="panel first">
            <h3>شاگرد پیدا نشد</h3>
            <p class="muted" style="font-size:12px">شناسه نامعتبر است.</p>
            <a class="btn ghost block" href="#/coach" style="margin-top:11px">بازگشت به میز مربی</a>
          </div>
        </div>
      `;
      return;
    }

    const avClass = student.needsAttention ? 'w' : (student.coherence >= 90 ? 'g' : '');
    const nudgesThisWeek = countNudgesThisWeek(state, student.id);
    const nudgesLeft = Math.max(0, MAX_NUDGES_PER_WEEK - nudgesThisWeek);

    viewOutlet.innerHTML = `
      <div class="pad">
        <div class="row" style="margin-bottom:12px">
          <div class="av ${avClass}" style="width:52px;height:52px;font-size:20px;border-radius:50%;display:grid;place-items:center;font-weight:800;background:${student.needsAttention ? 'var(--orange-soft)' : 'var(--lime-soft)'};color:${student.needsAttention ? 'var(--orange)' : 'var(--lime)'};border:1px solid ${student.needsAttention ? 'var(--orange-line)' : 'var(--lime-line)'}">
            ${escapeHTML(student.avatar || student.name[0])}
          </div>
          <div style="flex:1;min-width:0">
            <h2 style="font-size:17px;margin-bottom:2px">${escapeHTML(student.name)}</h2>
            <small style="color:var(--muted);font-size:10.5px">
              ${escapeHTML(student.lastSeen || '—')} • ${student.missed ? toFa(student.missed) + ' جلسه غیبت' : 'بدون غیبت'}
            </small>
          </div>
        </div>

        <div class="stat-grid" style="margin-bottom:12px">
          <div class="stat">
            <div class="k">انسجام</div>
            <div class="v" style="color:${student.coherence < 70 ? 'var(--orange)' : student.coherence >= 90 ? 'var(--lime)' : 'var(--txt)'}">
              ${toFa(student.coherence || 0)}
            </div>
            <div class="d">${student.coherence < 70 ? 'نیاز به توجه' : student.coherence >= 90 ? 'عالی' : 'قابل قبول'}</div>
          </div>
          <div class="stat">
            <div class="k">غیبت این ماه</div>
            <div class="v">${toFa(student.missed || 0)}</div>
            <div class="d">${(student.missed || 0) > 0 ? 'جبران‌پذیر' : 'روی ریل'}</div>
          </div>
        </div>

        <div class="panel">
          <h3>وضعیت</h3>
          <div class="mrow">
            <span class="st ${student.needsAttention ? 'warn' : ''}">${student.needsAttention ? '!' : '✓'}</span>
            <span class="nm">${escapeHTML(student.note || '—')}</span>
          </div>
        </div>

        <div class="panel">
          <h3>کلیپ‌های اخیر</h3>
          ${clips.length ? clips.map(c => `
            <div class="clip">
              <div class="th">${escapeHTML(c.icon || '🎬')}<span>۰:۱۰</span></div>
              <div class="in">
                <b>${escapeHTML(c.exercise)}</b>
                <small>${escapeHTML(c.meta)}</small>
              </div>
              <span class="stt ${c.status}">${
                c.status === 'wait' ? 'در انتظار' : c.status === 'ok' ? 'تأیید' : 'اصلاح'
              }</span>
            </div>
            ${c.status === 'wait' ? `
              <button class="btn primary sm block" type="button" data-review="${c.id}" style="margin-bottom:7px">
                بازبینی این کلیپ
              </button>
            ` : ''}
          `).join('') : '<p class="muted" style="font-size:11.5px">کلیپی ثبت نشده.</p>'}
        </div>

        <div class="panel">
          <h3>تلنگر</h3>
          <p class="muted" style="font-size:11px;line-height:1.75;margin-bottom:11px">
            ${nudgesLeft > 0
              ? `${toFa(nudgesLeft)} تلنگر از ${toFa(MAX_NUDGES_PER_WEEK)} این هفته باقی مانده.`
              : 'سقف هفتگی تلنگر به این شاگرد پر شده.'}
          </p>
          <button class="btn primary block" type="button" data-nudge ${nudgesLeft === 0 ? 'disabled' : ''}>
            نوشتن تلنگر
          </button>
        </div>
      </div>
    `;

    viewOutlet.querySelector('[data-nudge]')?.addEventListener('click', () => {
      if (nudgesLeft === 0) {
        toast('سقف هفتگی پر شده — هفته بعد', 'err');
        return;
      }
      openNudgeComposer(student);
    });

    viewOutlet.querySelectorAll('[data-review]').forEach(btn => {
      btn.addEventListener('click', () => {
        const clip = clips.find(c => c.id === btn.dataset.review);
        if (clip) openClipReview(clip, student);
      });
    });
  }

  // Try to fetch clips
  (async () => {
    try {
      const remote = await fetchClips(studentId);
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
    } catch (e) { /* demo fallback */ }
    loading = false;
    render();
  })();

  render();
}

// ------------------------------------------------------------
// Nudge composer
// ------------------------------------------------------------
function openNudgeComposer(student) {
  const state = getState();
  const nudgesThisWeek = countNudgesThisWeek(state, student.id);
  const nudgesLeft = Math.max(0, MAX_NUDGES_PER_WEEK - nudgesThisWeek);

  if (nudgesLeft === 0) {
    toast('سقف هفتگی تلنگر پر شده', 'err');
    return;
  }

  let tone = 'serious';
  let text = NUDGE_PRESETS.serious[0];

  const modalHTML = `
    <div class="modal-h">
      <h3>تلنگر به ${escapeHTML(student.name)}</h3>
      <button class="close" data-close type="button">${ICONS.close}</button>
    </div>
    <div style="font-size:10.5px;color:var(--muted);margin-bottom:11px;line-height:1.75">
      آخرین فعالیت: ${escapeHTML(student.lastSeen || '—')} •
      ${student.missed ? toFa(student.missed) + ' جلسه از دست رفته' : 'بدون غیبت'} •
      انسجام ${toFa(student.coherence || 0)}
    </div>

    <div class="tone" id="nudge-tone">
      ${TONES.map(t => `<button type="button" data-tone="${t.id}" class="${t.id === tone ? 'on' : ''}">${t.label}</button>`).join('')}
    </div>

    <div class="presets" id="nudge-presets"></div>

    <textarea class="ta" id="nudge-text">${escapeHTML(text)}</textarea>

    <div style="display:flex;gap:6px;margin-bottom:6px">
      <button class="btn ghost sm" type="button" style="flex:1" data-close>انصراف</button>
      <button class="btn primary sm" type="button" id="nudge-send" style="flex:1.4">ارسال تلنگر</button>
    </div>

    <div class="rule"><i>!</i><span>حداکثر ${toFa(MAX_NUDGES_PER_WEEK)} تلنگر در هفته برای هر شاگرد. بیشتر از این، شاگرد اپ را می‌بندد.</span></div>
    <div class="rule"><i>!</i><span>تلنگر در ساعت ${toFa(NUDGE_HOURS.from)} تا ${toFa(NUDGE_HOURS.to)} ارسال می‌شود؛ نه نیمه‌شب.</span></div>
  `;

  const { close } = openModal(modalHTML);

  const presetsEl = document.getElementById('nudge-presets');
  const textEl = document.getElementById('nudge-text');
  const toneEl = document.getElementById('nudge-tone');
  const sendBtn = document.getElementById('nudge-send');

  function renderPresets() {
    const presets = NUDGE_PRESETS[tone] || [];
    presetsEl.innerHTML = presets.map((p, i) => `
      <button type="button" data-preset="${i}" class="${i === 0 ? 'on' : ''}">${escapeHTML(p)}</button>
    `).join('');
    presetsEl.querySelectorAll('[data-preset]').forEach(b => {
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.preset);
        textEl.value = presets[idx];
        text = presets[idx];
        presetsEl.querySelectorAll('[data-preset]').forEach(x => x.classList.toggle('on', x === b));
      });
    });
  }

  renderPresets();

  toneEl.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      tone = btn.dataset.tone;
      toneEl.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === btn));
      text = NUDGE_PRESETS[tone][0];
      textEl.value = text;
      renderPresets();
    });
  });

  textEl.addEventListener('input', () => { text = textEl.value; });

  sendBtn.addEventListener('click', async () => {
    const finalText = textEl.value.trim();
    if (!finalText) { toast('متن تلنگر خالی است', 'err'); return; }

    // Hour check
    const hour = new Date().getHours();
    if (hour < NUDGE_HOURS.from || hour >= NUDGE_HOURS.to) {
      toast(`ساعت الان ${toFa(hour)} است — تلنگر فقط بین ${toFa(NUDGE_HOURS.from)} تا ${toFa(NUDGE_HOURS.to)} ارسال می‌شود`, 'err', 4000);
      return;
    }

    sendBtn.disabled = true;
    sendBtn.textContent = 'در حال ارسال…';

    try {
      // Try Supabase
      const user = getState().user;
      if (user?.id) {
        await sendNudge({ studentId: student.id, tone, text: finalText, coachId: user.id });
      }
    } catch (e) {
      console.warn('[nudge] sendNudge failed, recording locally', e);
    }

    // Record locally regardless (so weekly cap works offline too)
    recordNudge(student.id, { tone, text: finalText, ts: Date.now() });

    close();
    toast(`تلنگر به ${student.name} ارسال شد`);
  });
}

// ------------------------------------------------------------
// Clip review modal
// ------------------------------------------------------------
function openClipReview(clip, student) {
  const modalHTML = `
    <div class="modal-h">
      <h3>بازبینی ${escapeHTML(clip.exercise)}</h3>
      <button class="close" data-close type="button">${ICONS.close}</button>
    </div>
    <div class="vidbox">
      <div class="play">▶</div>
      <span>کلیپ ${escapeHTML(student.name)} — ${escapeHTML(clip.meta)}</span>
    </div>
    <p class="muted" style="font-size:11px;line-height:1.8;margin-bottom:11px">
      یک نکته کوتاه بنویس — مربی می‌گوید «کمرت گرد شد»، نه «دروغ گفتی».
    </p>
    <textarea class="ta" id="review-note" placeholder="مثلاً: در تکرار سوم کمر گرد شد. وزنه را ۲ کیلو کم کن.">${escapeHTML(clip.note || '')}</textarea>

    <div style="display:flex;gap:6px;margin-bottom:6px">
      <button class="btn ghost sm" type="button" style="flex:1" data-close>انصراف</button>
      <button class="btn primary sm" type="button" id="review-approve" style="flex:1">تأیید</button>
    </div>
    <div style="display:flex;gap:6px">
      <button class="btn danger sm" type="button" id="review-revise" style="flex:1">نیاز به اصلاح</button>
    </div>
  `;

  const { close } = openModal(modalHTML);
  const noteEl = document.getElementById('review-note');

  async function submit(status) {
    const note = noteEl.value.trim();
    if (status === 'rev' && !note) {
      toast('برای «نیاز به اصلاح» یک توضیح بنویس', 'err');
      return;
    }
    try {
      await updateClipStatus(clip.id, status, note);
    } catch (e) {
      console.warn('[review] failed, local only', e);
    }
    close();
    toast(status === 'ok' ? 'کلیپ تأیید شد' : 'بازخورد فرستاده شد');
  }

  document.getElementById('review-approve').addEventListener('click', () => submit('ok'));
  document.getElementById('review-revise').addEventListener('click', () => submit('rev'));
}

// ------------------------------------------------------------
// Helpers
// ------------------------------------------------------------
function countNudgesThisWeek(state, studentId) {
  const arr = state.coach?.nudgesSent?.[studentId] || [];
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return arr.filter(n => n.ts >= weekAgo).length;
}

function recordNudge(studentId, entry) {
  const state = getState();
  const nudgesSent = { ...(state.coach?.nudgesSent || {}) };
  nudgesSent[studentId] = [...(nudgesSent[studentId] || []), entry];
  setCoach({ nudgesSent });
}
