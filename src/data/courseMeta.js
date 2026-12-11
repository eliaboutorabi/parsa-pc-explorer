// Structured curriculum metadata, persistent progress tracking, and concept search index
// for Parsa's Interactive PC Workshop.

export const CHAPTERS = [
  {
    id: 'hero',
    num: '۰۰',
    partLabel: 'ورود به کارگاه',
    navLabel: 'شروع سفر',
    icon: 'Compass',
    missionId: null,
  },
  {
    id: 'part-1',
    num: '۰۱',
    partLabel: 'فصل ۱',
    navLabel: 'پرش خرگوش',
    icon: 'Binary',
    missionId: 'mission-binary-lock',
  },
  {
    id: 'part-2',
    num: '۰۲',
    partLabel: 'فصل ۲',
    navLabel: 'بازی با کلیدها',
    icon: 'GitFork',
    missionId: 'mission-logic-alarm',
  },
  {
    id: 'part-3',
    num: '۰۳',
    partLabel: 'فصل ۳',
    navLabel: 'شهر مادربرد',
    icon: 'LayoutGrid',
    missionId: null,
  },
  {
    id: 'part-4',
    num: '۰۴',
    partLabel: 'فصل ۴',
    navLabel: 'پردازنده',
    icon: 'Cpu',
    missionId: null,
  },
  {
    id: 'part-5',
    num: '۰۵',
    partLabel: 'فصل ۵',
    navLabel: 'پنکه‌ی کامپیوتر',
    icon: 'Flame',
    missionId: 'mission-thermal-rescue',
  },
  {
    id: 'part-6',
    num: '۰۶',
    partLabel: 'فصل ۶',
    navLabel: 'میز و کشوی حافظه',
    icon: 'HardDrive',
    missionId: null,
  },
  {
    id: 'part-7',
    num: '۰۷',
    partLabel: 'فصل ۷',
    navLabel: 'نقاشی با پیکسل',
    icon: 'MonitorPlay',
    missionId: null,
  },
  {
    id: 'part-8',
    num: '۰۸',
    partLabel: 'فصل ۸',
    navLabel: 'برق کامپیوتر',
    icon: 'Zap',
    missionId: null,
  },
  {
    id: 'part-9',
    num: '۰۹',
    partLabel: 'فصل ۹',
    navLabel: 'ماوس، صدا و اینترنت',
    icon: 'Globe',
    missionId: 'mission-cable-workbench',
  },
  {
    id: 'part-10',
    num: '۱۰',
    partLabel: 'فصل ۱۰',
    navLabel: 'کارآگاه کامپیوتر',
    icon: 'Award',
    missionId: 'mission-doctor-pc',
  },
];

export const MISSIONS = [
  {
    id: 'mission-binary-lock',
    chapterId: 'part-1',
    title: 'ماموریت ۱: قفلِ رمزیِ بایت (ساختِ حرف P یا عدد ۴۲)',
    shortTitle: 'قفلِ باینری',
    badgeTitle: 'قفل رمزی',
  },
  {
    id: 'mission-logic-alarm',
    chapterId: 'part-2',
    title: 'ماموریت ۲: طراحیِ مدارِ دزدگیرِ هوشمند با دروازهٔ منطقی',
    shortTitle: 'مدارِ منطقی',
    badgeTitle: 'دزدگیر کارگاه',
  },
  {
    id: 'mission-thermal-rescue',
    chapterId: 'part-5',
    title: 'ماموریت ۳: نجاتِ پردازنده از دمای ۹۹ درجه زیرِ بارِ بازی',
    shortTitle: 'نجاتِ گرمایی',
    badgeTitle: 'نجات پردازنده',
  },
  {
    id: 'mission-cable-workbench',
    chapterId: 'part-9',
    title: 'ماموریت ۴: کابل‌کشیِ واقعیِ پشتِ کیسِ پارسا بدونِ خطا',
    shortTitle: 'کابل‌کشیِ کیس',
    badgeTitle: 'سیم‌های پشت کیس',
  },
  {
    id: 'mission-doctor-pc',
    chapterId: 'part-10',
    title: 'ماموریت ۵: حلِ حداقل ۴ پروندهٔ کارآگاهِ سخت‌افزار',
    shortTitle: 'کارآگاهِ سخت‌افزار',
    badgeTitle: 'کارآگاه کامپیوتر',
  },
];

export const GLOSSARY_SEARCH_ITEMS = [
  {
    id: 'g-input',
    term: 'ورودی (Input)',
    keywords: 'input کیبورد ماوس میکروفون دسته بازی ورودی',
    chapterId: 'part-1',
    summary: 'چیزی که به کامپیوتر می‌دهی، مثل پیامی که با زدن یک دکمه می‌فرستی.',
  },
  {
    id: 'g-processing',
    term: 'پردازش (Processing)',
    keywords: 'processing cpu gpu پردازش محاسبه فکر کردن',
    chapterId: 'part-1',
    summary: 'کاری که کامپیوتر روی یک پیام یا عدد انجام می‌دهد، مثل جمع کردن امتیازهای بازی.',
  },
  {
    id: 'g-memory',
    term: 'حافظه (Memory — RAM و SSD)',
    keywords: 'memory ram ssd حافظه رم اس اس دی ذخیره',
    chapterId: 'part-6',
    summary: 'جایی که کامپیوتر چیزها را نگه می‌دارد تا دوباره از آن‌ها استفاده کند.',
  },
  {
    id: 'g-output',
    term: 'خروجی (Output)',
    keywords: 'output monitor speaker headphone خروجی مانیتور صدا تصویر',
    chapterId: 'part-1',
    summary: 'نتیجه‌ای که کامپیوتر به تو می‌دهد، مثل یک تصویر یا صدا.',
  },
  {
    id: 'g-binary',
    term: 'بیت و بایت (Bit & Byte — صفر و یک)',
    keywords: 'bit byte binary ascii باینری صفر یک بیت بایت',
    chapterId: 'part-1',
    summary: 'هر بیت یک صفر یا یک است. هشت بیت کنار هم یک بایت می‌سازند.',
  },
  {
    id: 'g-transistor',
    term: 'ترانزیستور و دروازهٔ منطقی (AND / OR / XOR / NOT)',
    keywords: 'transistor logic gate half adder ترانزیستور دروازه منطقی جمع کننده',
    chapterId: 'part-2',
    summary: 'ترانزیستور یک کلید خیلی کوچک است. چند کلید با هم می‌توانند یک قانون ساده را اجرا کنند.',
  },
  {
    id: 'g-motherboard',
    term: 'مادربرد (GIGABYTE H610M K DDR4)',
    keywords: 'motherboard pcb lga1700 cmos chipset مادربرد بُرد اصلی سوکت',
    chapterId: 'part-3',
    summary: 'تخته‌ای که قطعه‌ها روی آن به هم وصل می‌شوند و برای هم پیام می‌فرستند.',
  },
  {
    id: 'g-cpu',
    term: 'پردازنده (Intel Core i5-12400F)',
    keywords: 'cpu intel core ghz fetch decode execute alu پردازنده مغز هسته',
    chapterId: 'part-4',
    summary: 'قطعه‌ای که دستورهای برنامه را اجرا می‌کند، مثل اضافه کردن یک امتیاز.',
  },
  {
    id: 'g-cooler',
    term: 'کولرِ برجکی و لولهٔ حرارتی (Heatpipe) + خمیرِ حرارتی',
    keywords: 'cooler heatpipe thermal paste throttling fan کولر گرما فن خمیر حرارتی',
    chapterId: 'part-5',
    summary: 'گرما را از پردازنده دور می‌کند. پنکه‌ی کوچکش بین پره‌ها هوا می‌دمد.',
  },
  {
    id: 'g-ram',
    term: 'حافظهٔ رم (Crucial 32GB DDR4)',
    keywords: 'ram ddr4 volatile latency cache رم حافظه موقت میز کار',
    chapterId: 'part-6',
    summary: 'مثل میز کار است. چیزهایی که برنامه همین حالا لازم دارد در رم جا می‌گیرند.',
  },
  {
    id: 'g-ssd',
    term: 'حافظهٔ اس‌اس‌دی (Exascend 256GB SATA SSD)',
    keywords: 'ssd storage sata flash hdd اس اس دی کتابخانه دائمی',
    chapterId: 'part-6',
    summary: 'عکس‌ها، بازی‌ها و نقاشی‌های ذخیره‌شده‌ات را بعد از خاموش شدن کامپیوتر هم نگه می‌دارد.',
  },
  {
    id: 'g-gpu',
    term: 'کارت گرافیک (GIGABYTE RTX 5060 Ti WINDFORCE)',
    keywords: 'gpu rtx windforce fps hz pixel rgb کارت گرافیک پیکسل فریم',
    chapterId: 'part-7',
    summary: 'قطعه‌ای که رنگ نقطه‌های تصویر بازی را حساب می‌کند.',
  },
  {
    id: 'g-psu',
    term: 'پاور ۸۵۰ وات (ASRock PRO-850B 80Plus Bronze)',
    keywords: 'psu power transformer ac dc 220v 12v پاور منبع تغذیه ترانسفورماتور',
    chapterId: 'part-8',
    summary: 'برق پریز را برای قطعه‌های کامپیوتر آماده می‌کند.',
  },
  {
    id: 'g-ports',
    term: 'درگاه‌های پشتِ کیس (USB، DisplayPort، HDMI، LAN)',
    keywords: 'usb hdmi displayport rj45 audio jack پورت کابل مانیتور کیبورد ماوس',
    chapterId: 'part-9',
    summary: 'جایی که سر سیم جا می‌رود. ماوس، کیبورد و نمایشگر هر کدام جای خودشان را دارند.',
  },
  {
    id: 'g-sound',
    term: 'تراشهٔ صدا (DAC) و فیشِ سبز / صورتی',
    keywords: 'sound audio dac adc speaker headphone microphone صدا هدفون میکروفون موج',
    chapterId: 'part-9',
    summary: 'این تراشه پیام صدا را برای هدفون آماده می‌کند. در هدفون یک صفحه‌ی کوچک می‌لرزد و صدا می‌سازد.',
  },
  {
    id: 'g-internet',
    term: 'سفر پیام در شبکه و اینترنت',
    keywords: 'internet packet ping ip router wifi ethernet fiber satellite bluetooth mobile DSL NFC اینترنت پینگ فیبر نوری مودم وای‌فای وای فای ماهواره بلوتوث سیم‌کارت دکل کابل زیردریایی بسته شبکه',
    chapterId: 'part-9',
    summary: 'ببین چگونه یک پیام در خانه با وای‌فای می‌رسد یا در سفری دور از دکل، ماهواره یا کابل فیبر می‌گذرد.',
  },
];

export const PROGRESS_KEY = 'parsa-workshop-progress-v2';

function collectProgress(...records) {
  function knownIds(list, field) {
    const ids = new Set();
    for (const source of records) {
      if (Array.isArray(source?.[field])) source[field].forEach(id => ids.add(id));
    }
    if (field === 'visited') ids.add('hero');
    return list.filter(({ id }) => ids.has(id)).map(({ id }) => id);
  }
  return { visited: knownIds(CHAPTERS, 'visited'), missions: knownIds(MISSIONS, 'missions') };
}

function parseProgress(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

const entryKey = id => `${PROGRESS_KEY}.${id}`;

export function loadProgress() {
  let saved;
  const entries = { visited: [], missions: [] };
  try {
    saved = parseProgress(localStorage.getItem(PROGRESS_KEY));
    entries.visited = CHAPTERS.filter(({ id }) => localStorage.getItem(entryKey(id)) === '1').map(({ id }) => id);
    entries.missions = MISSIONS.filter(({ id }) => localStorage.getItem(entryKey(id)) === '1').map(({ id }) => id);
  } catch {
    // A disabled store starts a fresh visit.
  }
  return collectProgress(saved, entries);
}

function storeIfChanged(key, value) {
  try {
    if (localStorage.getItem(key) !== value) localStorage.setItem(key, value);
  } catch {
    // The reader can keep earning badges during this visit.
  }
}

export function saveProgress(progress, reportedSnapshot = null) {
  const merged = collectProgress(loadProgress(), progress, parseProgress(reportedSnapshot));
  // Older open tabs replace the shared snapshot. Each earned item has its own
  // key so that a late write, or a different tab earning another badge, keeps it.
  for (const id of [...merged.visited, ...merged.missions]) {
    if (id !== 'hero') storeIfChanged(entryKey(id), '1');
  }
  storeIfChanged(PROGRESS_KEY, JSON.stringify(merged));
  return merged;
}
