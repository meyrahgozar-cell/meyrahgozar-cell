// ============================================================
// FitPath — data layer
// Exercise library, onboarding config, program builder
// ============================================================

export const WEEK_DAYS = ['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];

export const GOALS = [
  { id:'muscle',    label:'عضله‌سازی',  desc:'حجم و قدرت',      icon:'💪' },
  { id:'fat',       label:'چربی‌سوزی',  desc:'کاهش وزن',        icon:'🔥' },
  { id:'strength',  label:'قدرت',       desc:'حداکثر وزنه',     icon:'🏋️' },
  { id:'endurance', label:'استقامت',    desc:'تحمل و تناسب',    icon:'🏃' },
];

export const LEVELS = [
  { id:'beginner',     label:'مبتدی',   desc:'کمتر از ۶ ماه تمرین' },
  { id:'intermediate', label:'متوسط',   desc:'۶ ماه تا ۲ سال' },
  { id:'advanced',     label:'پیشرفته', desc:'بیش از ۲ سال' },
];

export const PLACES = [
  { id:'home-none',     label:'خانه — بدون وسیله', desc:'فقط وزن بدن و فضای کم',        icon:'🏠', equipment:['bodyweight'] },
  { id:'home-dumbbell', label:'خانه — دمبل و کش',  desc:'دمبل، کش، میله بارفیکس',       icon:'🏋️', equipment:['bodyweight','dumbbell','band','pullup'] },
  { id:'gym',           label:'باشگاه',            desc:'دستگاه و هالتر کامل',          icon:'🏟️', equipment:['bodyweight','dumbbell','barbell','machine','cable','pullup'] },
  { id:'special',       label:'شرایط خاص',         desc:'درد، آسیب یا شروع پس از بی‌تحرکی', icon:'🩺', equipment:['bodyweight','dumbbell'] },
];

export const DAY_COUNTS = [2, 3, 4, 5, 6];
export const DURATIONS  = [20, 30, 45, 60, 75];

// ------------------------------------------------------------
// Exercise library
// equipment tags: bodyweight | dumbbell | barbell | machine | cable | band | pullup
// ------------------------------------------------------------
const C = (t, x) => ({ t, x });

export const EXERCISES = [
  // ---------- Lower body ----------
  { id:'bw-squat', name:'اسکوات وزن بدن', muscle:'پایین‌تنه', icon:'🏋️', equipment:['bodyweight'], level:'beginner',
    cues:[ C('وضعیت شروع','پاها به عرض شانه، پنجه‌ها کمی بیرون، شکم سبک منقبض.'),
           C('اجرا','۲ ثانیه پایین، ۱ ثانیه بالا؛ زانو در راستای پنجه.'),
           C('دامنه','تا جایی پایین برو که کمر گرد نشود و پاشنه از زمین بلند نشود.') ] },
  { id:'db-squat', name:'اسکوات با دمبل', muscle:'پایین‌تنه', icon:'🏋️', equipment:['dumbbell'], level:'beginner',
    cues:[ C('وضعیت شروع','دمبل‌ها کنار ران یا روی شانه، سینه بالا، نگاه رو به جلو.'),
           C('اجرا','۲ ثانیه پایین، ۱ ثانیه بالا؛ نفس را در بخش سخت بازدم کن.'),
           C('دامنه','ران پایین‌تر از موازی؛ اگر زانو درد گرفت یک پله بالاتر بایست.') ] },
  { id:'bb-squat', name:'اسکوات با هالتر', muscle:'پایین‌تنه', icon:'🏋️', equipment:['barbell'], level:'intermediate',
    cues:[ C('وضعیت شروع','هالتر روی ذوزنقه، دست‌ها کمی بازتر از شانه، آرنج رو به عقب.'),
           C('اجرا','همراه با نفس، پایین برو و با فشار پا بالا بیا؛ کمر همیشه صاف.'),
           C('دامنه','تا موازی یا کمی پایین‌تر؛ در صورت درد کمر متوقف شو.') ] },
  { id:'db-rdl', name:'ددلیفت رومانیایی دمبل', muscle:'پایین‌تنه', icon:'🍑', equipment:['dumbbell'], level:'beginner',
    cues:[ C('وضعیت شروع','دمبل‌ها جلوی ران، زانو کمی خم، کمر صاف، شانه عقب.'),
           C('اجرا','لگن را به عقب بفرست، دمبل‌ها به سمت ساق پایین می‌روند.'),
           C('دامنه','تا میانه ساق پایین برو؛ گرد شدن کمر علامت توقف است.') ] },
  { id:'db-lunge', name:'لانج با دمبل', muscle:'پایین‌تنه', icon:'🚶', equipment:['dumbbell'], level:'beginner',
    cues:[ C('وضعیت شروع','دمبل‌ها کنار بدن، یک قدم جلو بگذار.'),
           C('اجرا','زانوی عقب نزدیک زمین، زانوی جلو در راستای پنجه.'),
           C('دامنه','بالاتنه صاف؛ اگر تعادل سخت است کنار دیوار تمرین کن.') ] },
  { id:'bw-lunge', name:'لانج وزن بدن', muscle:'پایین‌تنه', icon:'🚶', equipment:['bodyweight'], level:'beginner',
    cues:[ C('وضعیت شروع','دست‌ها کنار بدن یا روی کمر، نگاه رو به جلو.'),
           C('اجرا','یک قدم جلو، هر دو زانو ۹۰ درجه، سپس برگرد.'),
           C('دامنه','زانوی عقب نزدیک زمین؛ اگر درد زانو داری دامنه را کم کن.') ] },
  { id:'db-hipthrust', name:'هیپ تراست دمبل', muscle:'پایین‌تنه', icon:'🍑', equipment:['dumbbell'], level:'beginner',
    cues:[ C('وضعیت شروع','پشت به نیمکت یا صندلی، دمبل روی لگن.'),
           C('اجرا','لگن را بالا بده تا بدن خط مستقیم شود، ۱ ثانیه نگه دار.'),
           C('دامنه','در بالا سرینی را منقبض کن؛ کمر بیش از حد قوس نگیرد.') ] },
  { id:'bw-bridge', name:'پل باسن', muscle:'پایین‌تنه', icon:'🌉', equipment:['bodyweight'], level:'beginner',
    cues:[ C('وضعیت شروع','به پشت بخواب، زانو خم، پاها به عرض لگن.'),
           C('اجرا','لگن را بالا بده، ۲ ثانیه نگه دار و آرام پایین بیا.'),
           C('دامنه','فشار را در سرینی حس کن؛ کمر نباید درد بگیرد.') ] },
  { id:'db-calf', name:'ساق با دمبل', muscle:'پایین‌تنه', icon:'🦶', equipment:['dumbbell'], level:'beginner',
    cues:[ C('وضعیت شروع','ایستاده، دمبل‌ها کنار بدن، پنجه‌ها روی لبه پله.'),
           C('اجرا','روی پنجه بلند شو، ۱ ثانیه نگه دار و آرام پایین بیا.'),
           C('دامنه','دامنه کامل؛ تکان دادن سریع ممنوع.') ] },
  { id:'bw-calf', name:'ساق ایستاده', muscle:'پایین‌تنه', icon:'🦶', equipment:['bodyweight'], level:'beginner',
    cues:[ C('وضعیت شروع','ایستاده، پاها کنار هم، دست‌ها کنار دیوار برای تعادل.'),
           C('اجرا','روی پنجه بلند شو، ۱ ثانیه نگه دار، آرام پایین بیا.'),
           C('دامنه','دامنه کامل؛ ۱۵–۲۰ تکرار.') ] },

  // ---------- Upper body ----------
  { id:'bw-pushup', name:'شنا', muscle:'بالاتنه', icon:'💪', equipment:['bodyweight'], level:'beginner',
    cues:[ C('وضعیت شروع','دست‌ها کمی بازتر از شانه، بدن خط مستقیم.'),
           C('اجرا','آرنج‌ها ۴۵ درجه باز، سینه نزدیک زمین، سپس بالا.'),
           C('دامنه','اگر سخت است از زانو کمک بگیر؛ کمر نباید افت کند.') ] },
  { id:'bw-pushup-knee', name:'شنا با زانو', muscle:'بالاتنه', icon:'💪', equipment:['bodyweight'], level:'beginner',
    cues:[ C('وضعیت شروع','زانوها روی زمین، بدن خط مستقیم از سر تا زانو.'),
           C('اجرا','سینه نزدیک زمین، سپس بالا.'),
           C('دامنه','کمر صاف؛ شکم را منقبض نگه دار.') ] },
  { id:'bw-dip-chair', name:'دیپ روی صندلی', muscle:'بالاتنه', icon:'🪑', equipment:['bodyweight'], level:'beginner',
    cues:[ C('وضعیت شروع','دست‌ها لبه صندلی، پاها جلو، باسن نزدیک لبه.'),
           C('اجرا','آرنج خم شود تا ۹۰ درجه، سپس بالا.'),
           C('دامنه','شانه‌ها را جمع نکن؛ اگر درد شانه داری متوقف کن.') ] },
  { id:'db-press', name:'پرس سینه دمبل', muscle:'بالاتنه', icon:'🏋️', equipment:['dumbbell'], level:'beginner',
    cues:[ C('وضعیت شروع','روی نیمکت یا زمین، دمبل‌ها کنار سینه.'),
           C('اجرا','به سمت بالا پرس کن، آرنج کاملاً باز نشود.'),
           C('دامنه','دامنه کامل؛ در پایین سینه را کشیده حس کن.') ] },
  { id:'db-shoulder-press', name:'پرس سرشانه دمبل', muscle:'بالاتنه', icon:'🏋️', equipment:['dumbbell'], level:'beginner',
    cues:[ C('وضعیت شروع','ایستاده یا نشسته، دمبل‌ها کنار شانه.'),
           C('اجرا','به سمت بالا پرس کن تا آرنج نزدیک باز شود.'),
           C('دامنه','کمر را قوس نده؛ شکم را منقبض نگه دار.') ] },
  { id:'db-curl', name:'جلو بازو دمبل', muscle:'بالاتنه', icon:'💪', equipment:['dumbbell'], level:'beginner',
    cues:[ C('وضعیت شروع','ایستاده، دمبل‌ها کنار بدن، آرنج نزدیک تنه.'),
           C('اجرا','دمبل را تا نزدیک شانه بالا بیاور، آرنج ثابت.'),
           C('دامنه','در بالا ۱ ثانیه نگه دار؛ تکان نده.') ] },
  { id:'db-lateral', name:'نشر از جانب', muscle:'بالاتنه', icon:'🎯', equipment:['dumbbell'], level:'beginner',
    cues:[ C('وضعیت شروع','ایستاده، دمبل‌ها کنار بدن، آرنج کمی خم.'),
           C('اجرا','دمبل‌ها را تا سطح شانه باز کن، سپس آرام پایین.'),
           C('دامنه','از تکان دادن استفاده نکن؛ وزن سبک‌تر بهتر است.') ] },
  { id:'db-triceps', name:'پشت بازو دمبل', muscle:'بالاتنه', icon:'💪', equipment:['dumbbell'], level:'beginner',
    cues:[ C('وضعیت شروع','ایستاده، دمبل را با دو دست بالای سر بگیر.'),
           C('اجرا','آرنج را خم کن تا دمبل پشت سر برود، سپس صاف کن.'),
           C('دامنه','آرنج نزدیک سر ثابت بماند.') ] },
  { id:'db-row', name:'زیربغل دمبل تک‌دست', muscle:'بالاتنه', icon:'🏋️', equipment:['dumbbell'], level:'beginner',
    cues:[ C('وضعیت شروع','یک زانو روی نیمکت، کمر صاف، دمبل در دست مخالف.'),
           C('اجرا','دمبل را به سمت پهلو بکش، آرنج نزدیک تنه.'),
           C('دامنه','در بالا ۱ ثانیه نگه دار؛ کمر گرد نشود.') ] },
  { id:'db-rear-delt', name:'نشر خم دمبل', muscle:'بالاتنه', icon:'🎯', equipment:['dumbbell'], level:'beginner',
    cues:[ C('وضعیت شروع','خم از لگن، کمر صاف، دمبل‌ها آویزان.'),
           C('اجرا','دست‌ها را به طرفین باز کن تا سطح شانه.'),
           C('دامنه','شانه‌ها را جمع نکن؛ آرام و کنترل‌شده.') ] },
  { id:'pullup', name:'بارفیکس', muscle:'بالاتنه', icon:'🏋️', equipment:['pullup'], level:'intermediate',
    cues:[ C('وضعیت شروع','دست‌ها کمی بازتر از شانه، بدن آویزان.'),
           C('اجرا','بدن را بالا بکش تا چانه بالای میله برود.'),
           C('دامنه','آرام پایین بیا؛ تاب نخور.') ] },
  { id:'cable-row', name:'زیربغل سیم‌کش', muscle:'بالاتنه', icon:'🏋️', equipment:['cable'], level:'beginner',
    cues:[ C('وضعیت شروع','نشسته، زانو کمی خم، دسته را بگیر.'),
           C('اجرا','دسته را به سمت شکم بکش، آرنج نزدیک تنه.'),
           C('دامنه','در انتها کتف‌ها را جمع کن؛ آرام برگرد.') ] },
  { id:'machine-chest', name:'پرس سینه دستگاه', muscle:'بالاتنه', icon:'🏟️', equipment:['machine'], level:'beginner',
    cues:[ C('وضعیت شروع','نشسته، دسته‌ها کنار سینه، پاها روی زمین.'),
           C('اجرا','دسته‌ها را به جلو پرس کن، آرنج کامل باز نشود.'),
           C('دامنه','کمر به پشتی چسبیده باشد.') ] },
  { id:'band-row', name:'زیربغل با کش', muscle:'بالاتنه', icon:'🎗️', equipment:['band'], level:'beginner',
    cues:[ C('وضعیت شروع','کش را به نقطه ثابت ببند، دو سر را بگیر.'),
           C('اجرا','دست‌ها را به سمت شکم بکش، آرنج نزدیک تنه.'),
           C('دامنه','در انتها ۱ ثانیه نگه دار.') ] },

  // ---------- Core ----------
  { id:'plank', name:'پلانک', muscle:'مرکز بدن', icon:'🧘', equipment:['bodyweight'], level:'beginner',
    cues:[ C('وضعیت شروع','آرنج زیر شانه، بدن خط مستقیم.'),
           C('اجرا','شکم و سرینی را منقبض نگه دار، نفس آرام.'),
           C('دامنه','لگن نه بالا نه پایین؛ اگر لرزیدی زمان را کم کن.') ] },
  { id:'plank-side', name:'پلانک پهلو', muscle:'مرکز بدن', icon:'🧘', equipment:['bodyweight'], level:'beginner',
    cues:[ C('وضعیت شروع','روی پهلو، آرنج زیر شانه، پاها روی هم.'),
           C('اجرا','لگن را بالا نگه دار، بدن خط مستقیم.'),
           C('دامنه','هر دو طرف را مساوی تمرین بده.') ] },
  { id:'crunch', name:'کرانچ', muscle:'مرکز بدن', icon:'🧘', equipment:['bodyweight'], level:'beginner',
    cues:[ C('وضعیت شروع','به پشت بخواب، زانو خم، دست‌ها کنار سر.'),
           C('اجرا','بالاتنه را کمی بلند کن، کمر گرد نشود.'),
           C('دامنه','گردن را نکش؛ شکم کار کند.') ] },
  { id:'deadbug', name:'دد باگ', muscle:'مرکز بدن', icon:'🧘', equipment:['bodyweight'], level:'beginner',
    cues:[ C('وضعیت شروع','به پشت بخواب، دست‌ها بالا، زانو ۹۰ درجه.'),
           C('اجرا','دست و پای مخالف را همزمان صاف کن، سپس برگرد.'),
           C('دامنه','کمر به زمین چسبیده بماند.') ] },
  { id:'russian-twist', name:'روسی توییست', muscle:'مرکز بدن', icon:'🧘', equipment:['bodyweight'], level:'beginner',
    cues:[ C('وضعیت شروع','نشسته، زانو خم، بالاتنه کمی عقب.'),
           C('اجرا','دست‌ها را به چپ و راست بچرخان.'),
           C('دامنه','آرام؛ از تاب دادن استفاده نکن.') ] },
  { id:'mountain-climber', name:'کوهنورد', muscle:'مرکز بدن', icon:'🧗', equipment:['bodyweight'], level:'beginner',
    cues:[ C('وضعیت شروع','پلانک با دست صاف، شانه بالای دست.'),
           C('اجرا','زانوها را متناوب به سمت سینه بکش.'),
           C('دامنه','لگن بالا نرود؛ سرعت متوسط.') ] },

  // ---------- Full body / metabolic ----------
  { id:'burpee', name:'برپی', muscle:'کل بدن', icon:'🔥', equipment:['bodyweight'], level:'intermediate',
    cues:[ C('وضعیت شروع','ایستاده، پاها به عرض شانه.'),
           C('اجرا','اسکوات → پلانک → شنا → برگشت به اسکوات → پرش.'),
           C('دامنه','اگر سخت است شنا را حذف کن.') ] },
  { id:'thruster', name:'تراستر دمبل', muscle:'کل بدن', icon:'🔥', equipment:['dumbbell'], level:'intermediate',
    cues:[ C('وضعیت شروع','دمبل‌ها روی شانه، پاها به عرض شانه.'),
           C('اجرا','اسکوات بزن، سپس در بالا آمدن دمبل‌ها را پرس کن.'),
           C('دامنه','حرکت یکی باشد؛ توقف نکن.') ] },
  { id:'jumping-jack', name:'پرش قیچی', muscle:'کاردیو', icon:'🏃', equipment:['bodyweight'], level:'beginner',
    cues:[ C('وضعیت شروع','ایستاده، دست‌ها کنار بدن.'),
           C('اجرا','با پرش پاها را باز و دست‌ها را بالای سر ببر.'),
           C('دامنه','ریتم آرام و منظم.') ] },
  { id:'high-knees', name:'زانو بلند', muscle:'کاردیو', icon:'🏃', equipment:['bodyweight'], level:'beginner',
    cues:[ C('وضعیت شروع','ایستاده، دست‌ها کنار بدن.'),
           C('اجرا','زانوها را متناوب تا سطح لگن بالا بیاور.'),
           C('دامنه','بالاتنه صاف؛ روی پنجه فرود بیا.') ] },

  // ---------- Stretch / cool down ----------
  { id:'stretch-hamstring', name:'کشش همسترینگ', muscle:'کشش', icon:'🧘', equipment:['bodyweight'], level:'beginner',
    cues:[ C('وضعیت شروع','نشسته، یک پا صاف، پای دیگر خم.'),
           C('اجرا','به سمت پای صاف خم شو تا کشش حس شود.'),
           C('دامنه','۳۰ ثانیه نگه دار؛ درد نباشد.') ] },
  { id:'stretch-quad', name:'کشش چهارسر', muscle:'کشش', icon:'🧘', equipment:['bodyweight'], level:'beginner',
    cues:[ C('وضعیت شروع','ایستاده، یک پا را از پشت بگیر.'),
           C('اجرا','پاشنه را به سرینی نزدیک کن.'),
           C('دامنه','زانوها کنار هم؛ ۳۰ ثانیه نگه دار.') ] },
  { id:'stretch-chest', name:'کشش سینه', muscle:'کشش', icon:'🧘', equipment:['bodyweight'], level:'beginner',
    cues:[ C('وضعیت شروع','کنار دیوار بایست، دست روی دیوار.'),
           C('اجرا','بدن را آرام بچرخان تا کشش سینه حس شود.'),
           C('دامنه','شانه پایین؛ ۳۰ ثانیه نگه دار.') ] },
  { id:'stretch-shoulder', name:'کشش سرشانه', muscle:'کشش', icon:'🧘', equipment:['bodyweight'], level:'beginner',
    cues:[ C('وضعیت شروع','ایستاده، یک دست از جلوی سینه.'),
           C('اجرا','دست را به سمت خودت بکش.'),
           C('دامنه','۳۰ ثانیه هر طرف.') ] },
];

export const EXERCISE_BY_ID = Object.fromEntries(EXERCISES.map(e => [e.id, e]));

export function getExercise(id) {
  return EXERCISE_BY_ID[id] || null;
}

export function exercisesFor(placeId) {
  const place = PLACES.find(p => p.id === placeId);
  if (!place) return EXERCISES;
  return EXERCISES.filter(e => e.equipment.every(eq => place.equipment.includes(eq)));
}

// ------------------------------------------------------------
// Onboarding steps
// ------------------------------------------------------------
export const ONBOARDING_STEPS = [
  {
    key: 'place',
    title: 'کجا تمرین می‌کنی؟',
    hint: 'اولین و مهم‌ترین فیلتر؛ برنامه بر اساس تجهیزات در دسترس ساخته می‌شود.',
    options: PLACES,
    type: 'single',
  },
  {
    key: 'goal',
    title: 'هدف اصلی‌ات چیست؟',
    hint: 'این انتخاب روی تعداد تکرار، استراحت و شدت جلسات اثر می‌گذارد.',
    options: GOALS,
    type: 'single',
  },
  {
    key: 'level',
    title: 'سطح تجربه‌ات چقدر است؟',
    hint: 'صادقانه بگو — فاز شروع بر همین اساس تعیین می‌شود.',
    options: LEVELS,
    type: 'single',
  },
  {
    key: 'days',
    title: 'هفته‌ای چند روز می‌توانی تمرین کنی؟',
    hint: 'تعداد جلسات کل بدن؛ ۳ روز برای شروع عالی است.',
    options: DAY_COUNTS.map(d => ({ id: String(d), label: `${d} روز`, desc: d === 3 ? 'تعادل عالی' : d === 2 ? 'حداقل مؤثر' : d >= 5 ? 'برای حرفه‌ای‌ها' : 'پیشرفت سریع' })),
    type: 'single',
  },
  {
    key: 'duration',
    title: 'هر جلسه چقدر وقت داری؟',
    hint: 'مدت جلسه شامل گرم‌کردن و سردکردن می‌شود.',
    options: DURATIONS.map(d => ({ id: String(d), label: `${d} دقیقه`, desc: d <= 30 ? 'فشرده' : d >= 60 ? 'کامل' : 'استاندارد' })),
    type: 'single',
  },
  {
    key: 'age',
    title: 'سن و جنسیت',
    hint: 'برای تنظیم شدت و ریکاوری. اختیاری — می‌توانی رد کنی.',
    type: 'age-gender',
  },
];

// ------------------------------------------------------------
// Program builder
// ------------------------------------------------------------
function pickExercises(placeId, goalId, count) {
  const pool = exercisesFor(placeId).filter(e => e.muscle !== 'کشش');
  const lower = pool.filter(e => e.muscle === 'پایین‌تنه');
  const upper = pool.filter(e => e.muscle === 'بالاتنه');
  const core  = pool.filter(e => e.muscle === 'مرکز بدن');
  const full  = pool.filter(e => e.muscle === 'کل بدن' || e.muscle === 'کاردیو');

  const pick = (arr, n) => arr.slice(0, n);
  const out = [];

  if (count <= 3) {
    out.push(...pick(lower, 1), ...pick(upper, 1), ...pick(core, 1));
  } else if (count <= 5) {
    out.push(...pick(lower, 2), ...pick(upper, 2), ...pick(core, 1));
  } else {
    out.push(...pick(lower, 2), ...pick(upper, 2), ...pick(core, 1), ...pick(full, 1));
  }
  return out;
}

function setScheme(goalId, levelId) {
  if (goalId === 'strength')  return { sets: 5, reps: '4–6',  rest: 180 };
  if (goalId === 'fat')       return { sets: 3, reps: '15–20', rest: 45 };
  if (goalId === 'endurance') return { sets: 3, reps: '15–20', rest: 60 };
  // muscle
  if (levelId === 'beginner') return { sets: 3, reps: '10–12', rest: 90 };
  if (levelId === 'intermediate') return { sets: 4, reps: '8–10', rest: 90 };
  return { sets: 4, reps: '8–10', rest: 90 };
}

export function buildPlan(answers) {
  const place = PLACES.find(p => p.id === answers.place) || PLACES[0];
  const goal  = GOALS.find(g => g.id === answers.goal)   || GOALS[0];
  const level = LEVELS.find(l => l.id === answers.level) || LEVELS[0];
  const days  = Number(answers.days || 3);
  const dur   = Number(answers.duration || 45);

  const scheme = setScheme(goal.id, level.id);

  // Build weekly schedule: distribute days evenly across the week
  const schedule = [];
  const dayOrder = [0, 2, 4, 1, 3, 5, 6]; // شنبه، دوشنبه، چهارشنبه، یکشنبه، سه‌شنبه، پنجشنبه، جمعه
  for (let i = 0; i < days; i++) {
    const idx = dayOrder[i];
    const titles = ['پایین‌تنه و مرکز بدن', 'بالاتنه', 'کل بدن — ترکیبی', 'بالاتنه و مرکز بدن', 'پایین‌تنه و کاردیو', 'کل بدن'];
    const title = titles[i % titles.length];
    const ex = pickExercises(place.id, goal.id, 5);
    schedule.push({
      dayIndex: idx,
      day: WEEK_DAYS[idx],
      title,
      duration: dur,
      intensity: level.id === 'beginner' ? 'متوسط' : level.id === 'intermediate' ? 'نسبتاً سخت' : 'سخت',
      exercises: ex.map(e => ({
        exerciseId: e.id,
        sets: scheme.sets,
        reps: scheme.reps,
        rest: scheme.rest,
      })),
    });
  }

  // Rest day
  const restDayIdx = dayOrder[days % 7] ?? 6;
  schedule.push({
    dayIndex: restDayIdx,
    day: WEEK_DAYS[restDayIdx],
    title: 'استراحت فعال',
    duration: 20,
    intensity: 'سبک',
    rest: true,
    exercises: [
      { exerciseId: 'stretch-hamstring', sets: 2, reps: '۳۰ ثانیه', rest: 20 },
      { exerciseId: 'stretch-quad',      sets: 2, reps: '۳۰ ثانیه', rest: 20 },
      { exerciseId: 'stretch-chest',     sets: 2, reps: '۳۰ ثانیه', rest: 20 },
    ],
  });
  schedule.sort((a, b) => a.dayIndex - b.dayIndex);

  // 12-week structure
  const weeks = [];
  for (let w = 1; w <= 12; w++) {
    let phase = w <= 4 ? 1 : w <= 8 ? 2 : 3;
    let state = 'locked';
    let label = '';
    if (w === 8)  { state = 'deload'; label = 'دیلود'; }
    if (w === 12) { state = 'test';   label = 'تست'; }
    weeks.push({ week: w, phase, state, label });
  }
  weeks[0].state = 'current';

  // Match breakdown
  const breakdown = [
    { label: 'تجهیزات', pct: 100,
      why: `هر ${schedule[0].exercises.length} حرکت با ${place.label} اجرا می‌شود؛ هیچ حرکتی نیاز به تجهیزات اضافه ندارد.` },
    { label: `هدف: ${goal.label}`, pct: 96,
      why: `${scheme.sets} ست × ${scheme.reps} تکرار در محدوده بهینه ${goal.label}؛ استراحت ${scheme.rest} ثانیه.` },
    { label: `سطح: ${level.label}`, pct: 92,
      why: `فاز ۱ با حجم پایین شروع می‌شود؛ پیشرفت بار در هفته سوم اضافه می‌شود.` },
    { label: `زمان: ${dur} دقیقه`, pct: Math.max(85, 100 - Math.abs(45 - dur) * 0.4),
      why: `${schedule[0].exercises.length} حرکت + گرم‌کردن ۵ دقیقه ≈ ${dur - 2} دقیقه برآوردی.` },
    { label: `تعداد جلسه: ${days}`, pct: 94,
      why: `${days} جلسه در هفته بهترین تعادل بازیابی برای سطح ${level.label} است.` },
  ];
  const match = Math.round(breakdown.reduce((s, b) => s + b.pct, 0) / breakdown.length);

  return {
    place, goal, level, days, duration: dur,
    title: `Full Body ${days} روزه — فاز ۱`,
    subtitle: `${place.label}، ${days} جلسه در هفته، هر جلسه حدود ${dur} دقیقه.`,
    match,
    breakdown,
    schedule,
    weeks,
    scheme,
  };
}

// ------------------------------------------------------------
// Coach side — tone presets for nudges
// ------------------------------------------------------------
export const TONES = [
  { id:'friendly', label:'دوستانه' },
  { id:'serious',  label:'جدی' },
  { id:'cheer',    label:'تشویقی' },
];

export const NUDGE_PRESETS = {
  friendly: [
    'سلام! دو جلسه‌ات عقب افتاده. امروز فقط ۲۰ دقیقه، سبک‌تر از همیشه — شروع کن.',
    'یک جلسه کوتاه هم بهتر از هیچ است. منتظر گزارشتم.',
  ],
  serious: [
    'هفته سوم است و دو جلسه از دست رفته. برنامه هفته بعد سنگین‌تر می‌شود؛ اگر امروز نزنی عقب می‌مانی.',
    'دو جلسه غیبت یعنی هفته بعد باید جبران کنی. امروز وقتش است.',
  ],
  cheer: [
    'رکورد اسکواتت رو دیدم — عالی بود! همین روند رو ادامه بده.',
    'زنجیره‌ات داره بلندتر می‌شه. یه جلسه دیگه بزن و به ۱۵ روز برسون.',
  ],
};

// ------------------------------------------------------------
// Coherence criteria (for the coherence report view)
// ------------------------------------------------------------
export const COHERENCE_CRITERIA = [
  { key:'duration',  label:'مدت جلسه',        unit:'٪' },
  { key:'rest',      label:'فاصله بین ست‌ها',  unit:'٪' },
  { key:'timer',     label:'تایمر استراحت',    unit:'٪' },
  { key:'order',     label:'ترتیب حرکات',      unit:'٪' },
];

// ------------------------------------------------------------
// Demo students (fallback for coach desk when not authenticated)
// ------------------------------------------------------------
export const DEMO_STUDENTS = [
  { id:'s1', name:'رضا محمدی',   avatar:'ر', coherence:54, missed:2, lastSeen:'۴ روز پیش', note:'۲ جلسه غیبت',           needsAttention:true },
  { id:'s2', name:'سارا کریمی',  avatar:'س', coherence:61, missed:1, lastSeen:'۲ روز پیش', note:'پرش وزنه ۳۵٪ • کلیپ منتظر', needsAttention:true },
  { id:'s3', name:'مهدی رستمی',  avatar:'م', coherence:68, missed:0, lastSeen:'۳ روز پیش', note:'جلسه ناتمام ۳ روز پیش',   needsAttention:true },
  { id:'s4', name:'نگار احمدی',  avatar:'ن', coherence:88, missed:0, lastSeen:'امروز',     note:'کلیپ ددلیفت آماده بازبینی', needsAttention:false },
  { id:'s5', name:'امیر توکلی',  avatar:'ا', coherence:94, missed:0, lastSeen:'امروز',     note:'۳ جلسه کامل • رکورد جدید',  needsAttention:false },
  { id:'s6', name:'فرزانه نوری', avatar:'ف', coherence:91, missed:0, lastSeen:'دیروز',    note:'هفته ۱ • بدون مشکل',       needsAttention:false },
  { id:'s7', name:'حسین صادقی',  avatar:'ح', coherence:79, missed:0, lastSeen:'دیروز',    note:'پیشرفت پیوسته',           needsAttention:false },
  { id:'s8', name:'مریم رضایی',  avatar:'م', coherence:72, missed:1, lastSeen:'۵ روز پیش', note:'یک جلسه عقب',            needsAttention:false },
];

// ------------------------------------------------------------
// Demo clips (for clip review screen)
// ------------------------------------------------------------
export const DEMO_CLIPS = [
  { id:'c1', exercise:'اسکوات — ست ۴',        meta:'۱۲ کیلو × ۱۰ • دیروز ۱۹:۳۱', icon:'🏋️', status:'ok',   note:'' },
  { id:'c2', exercise:'ددلیفت رومانیایی — ست ۳', meta:'۱۴ کیلو × ۱۰ • دیروز ۱۹:۴۰', icon:'🍑', status:'rev',  note:'کمر در تکرار سوم گرد شد. وزنه را ۲ کیلو کم کن و روی «سینه بالا، شانه عقب» تمرکز کن.' },
  { id:'c3', exercise:'لانج — ست ۲',          meta:'۱۰ کیلو × ۸ • سه‌شنبه ۱۸:۵۵', icon:'🚶', status:'wait', note:'' },
];
