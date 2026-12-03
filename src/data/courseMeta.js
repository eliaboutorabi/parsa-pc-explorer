// Structured curriculum metadata, persistent progress tracking, and concept search index
// for Parsa's Interactive PC Workshop.

export const CHAPTERS = [
  {
    id: 'hero',
    num: '۰۰',
    partLabel: 'ورود به کارگاه',
    navLabel: 'شروع: جعبهٔ جادویی و انفجارِ ۴۶۸ قطعه',
    icon: 'Compass',
    missionId: null,
  },
  {
    id: 'part-1',
    num: '۰۱',
    partLabel: 'فصل ۱',
    navLabel: 'کامپیوتر چیست؟ ورودی، پردازش، حافظه، خروجی و صفر و یک',
    icon: 'Binary',
    missionId: 'mission-binary-lock',
  },
  {
    id: 'part-2',
    num: '۰۲',
    partLabel: 'فصل ۲',
    navLabel: 'از کلیدهای برق تا منطق: دروازه‌های منطقی و جمع‌کننده',
    icon: 'GitFork',
    missionId: 'mission-logic-alarm',
  },
  {
    id: 'part-3',
    num: '۰۳',
    partLabel: 'فصل ۳',
    navLabel: 'میزِ کالبدشکافی (۱۰ قطعه) و شهرِ بزرگِ مادربرد',
    icon: 'LayoutGrid',
    missionId: null,
  },
  {
    id: 'part-4',
    num: '۰۴',
    partLabel: 'فصل ۴',
    navLabel: 'پردازنده (Intel i5-12400F): فرماندهٔ ۶ هسته‌ای و چرخهٔ اجرا',
    icon: 'Cpu',
    missionId: null,
  },
  {
    id: 'part-5',
    num: '۰۵',
    partLabel: 'فصل ۵',
    navLabel: 'نبرد با گرما: لوله‌های فضاییِ مسی و تونلِ بادِ فن‌ها',
    icon: 'Flame',
    missionId: 'mission-thermal-rescue',
  },
  {
    id: 'part-6',
    num: '۰۶',
    partLabel: 'فصل ۶',
    navLabel: 'رازِ دو حافظه: میزِ کارِ ۳۲ گیگ رم در برابرِ گاوصندوقِ SSD',
    icon: 'HardDrive',
    missionId: null,
  },
  {
    id: 'part-7',
    num: '۰۷',
    partLabel: 'فصل ۷',
    navLabel: 'کارت گرافیک (RTX 5060 Ti): هزاران نقاش، پیکسل و FPS',
    icon: 'MonitorPlay',
    missionId: null,
  },
  {
    id: 'part-8',
    num: '۰۸',
    partLabel: 'فصل ۸',
    navLabel: 'نیروگاهِ ۸۵۰ وات (PSU)، کابل‌ها و زرهِ فولادیِ کیس',
    icon: 'Zap',
    missionId: null,
  },
  {
    id: 'part-9',
    num: '۰۹',
    partLabel: 'فصل ۹',
    navLabel: 'کیبورد، ماوس، مانیتور، جادوی صدا و سفر به اینترنت',
    icon: 'Globe',
    missionId: 'mission-cable-workbench',
  },
  {
    id: 'part-10',
    num: '۱۰',
    partLabel: 'فصل ۱۰',
    navLabel: 'کارآگاهِ سخت‌افزار: ۶ پروندهٔ تعمیر و گواهینامهٔ پارسا',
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
  },
  {
    id: 'mission-logic-alarm',
    chapterId: 'part-2',
    title: 'ماموریت ۲: طراحیِ مدارِ دزدگیرِ هوشمند با دروازهٔ منطقی',
    shortTitle: 'مدارِ منطقی',
  },
  {
    id: 'mission-thermal-rescue',
    chapterId: 'part-5',
    title: 'ماموریت ۳: نجاتِ پردازنده از دمای ۹۹ درجه زیرِ بارِ بازی',
    shortTitle: 'نجاتِ گرمایی',
  },
  {
    id: 'mission-cable-workbench',
    chapterId: 'part-9',
    title: 'ماموریت ۴: کابل‌کشیِ واقعیِ پشتِ کیسِ پارسا بدونِ خطا',
    shortTitle: 'کابل‌کشیِ کیس',
  },
  {
    id: 'mission-doctor-pc',
    chapterId: 'part-10',
    title: 'ماموریت ۵: حلِ حداقل ۴ پروندهٔ کارآگاهِ سخت‌افزار',
    shortTitle: 'کارآگاهِ سخت‌افزار',
  },
];

export const GLOSSARY_SEARCH_ITEMS = [
  {
    id: 'g-input',
    term: 'ورودی (Input)',
    keywords: 'input کیبورد ماوس میکروفون دسته بازی ورودی',
    chapterId: 'part-1',
    summary: 'هر وسیله‌ای که خواسته‌های ما را از دنیای بیرون به پالس‌های برقیِ صفر و یک تبدیل می‌کند (کیبورد، ماوس، میکروفون).',
  },
  {
    id: 'g-processing',
    term: 'پردازش (Processing)',
    keywords: 'processing cpu gpu پردازش محاسبه فکر کردن',
    chapterId: 'part-1',
    summary: 'گرفتنِ داده‌های خام، انجامِ محاسباتِ ریاضی و منطقی بر اساسِ قوانینِ برنامه و تولیدِ نتیجهٔ جدید.',
  },
  {
    id: 'g-memory',
    term: 'حافظه (Memory — RAM و SSD)',
    keywords: 'memory ram ssd حافظه رم اس اس دی ذخیره',
    chapterId: 'part-6',
    summary: 'نگه‌داری از داده‌ها در دو سطح: میزِ کارِ موقت و فوق‌سریع (RAM) و گاوصندوقِ دائمی (SSD).',
  },
  {
    id: 'g-output',
    term: 'خروجی (Output)',
    keywords: 'output monitor speaker headphone خروجی مانیتور صدا تصویر',
    chapterId: 'part-1',
    summary: 'تبدیلِ دوبارهٔ صفر و یک‌ها به چیزهایی که چشم و گوشِ ما درک می‌کنند: پیکسل‌های مانیتور و موجِ صدا در هدفون.',
  },
  {
    id: 'g-binary',
    term: 'بیت و بایت (Bit & Byte — صفر و یک)',
    keywords: 'bit byte binary ascii باینری صفر یک بیت بایت',
    chapterId: 'part-1',
    summary: 'یک بیت یعنی یک کلیدِ برق (۰ خاموش، ۱ روشن). هشت بیت کنارِ هم یک بایت می‌سازند که تا عدد ۲۵۵ یا یک حرف را ذخیره می‌کند.',
  },
  {
    id: 'g-transistor',
    term: 'ترانزیستور و دروازهٔ منطقی (AND / OR / XOR / NOT)',
    keywords: 'transistor logic gate half adder ترانزیستور دروازه منطقی جمع کننده',
    chapterId: 'part-2',
    summary: 'کلیدهای برقیِ میکروسکوپی بدونِ قطعهٔ متحرک که با ترکیبشان مدارهای منطقی و جمع‌کنندهٔ اعداد ساخته می‌شود.',
  },
  {
    id: 'g-motherboard',
    term: 'مادربرد (GIGABYTE H610M K DDR4)',
    keywords: 'motherboard pcb lga1700 cmos chipset مادربرد بُرد اصلی سوکت',
    chapterId: 'part-3',
    summary: 'شهرِ الکترونیکی و بزرگراه‌های مسیِ چندلایه که CPU، رم، کارت گرافیک، SSD و پورت‌های پشتِ کیس را به هم وصل می‌کند.',
  },
  {
    id: 'g-cpu',
    term: 'پردازنده (Intel Core i5-12400F)',
    keywords: 'cpu intel core ghz fetch decode execute alu پردازنده مغز هسته',
    chapterId: 'part-4',
    summary: 'مغزِ ۶ هسته‌ایِ کامپیوتر با سرعت ۴.۴ گیگاهرتز که هر ثانیه ۴.۴ میلیارد تپشِ چرخهٔ بگیر-بفهم-اجرا کن دارد.',
  },
  {
    id: 'g-cooler',
    term: 'کولرِ برجکی و لولهٔ حرارتی (Heatpipe) + خمیرِ حرارتی',
    keywords: 'cooler heatpipe thermal paste throttling fan کولر گرما فن خمیر حرارتی',
    chapterId: 'part-5',
    summary: '۴ لولهٔ مسیِ توخالی که با بخار شدنِ مایعِ درونشان گرمای CPU را به ۴۲ پرهٔ آلومینیومی می‌برند تا فن خنکش کند.',
  },
  {
    id: 'g-ram',
    term: 'حافظهٔ رم (Crucial 32GB DDR4)',
    keywords: 'ram ddr4 volatile latency cache رم حافظه موقت میز کار',
    chapterId: 'part-6',
    summary: 'دو ماژولِ ۱۶ گیگابایتیِ بسیار سریع کنارِ پردازنده که بازیِ در حالِ اجرا را نگه می‌دارد و با قطعِ برق پاک می‌شود.',
  },
  {
    id: 'g-ssd',
    term: 'حافظهٔ اس‌اس‌دی (Exascend 256GB SATA SSD)',
    keywords: 'ssd storage sata flash hdd اس اس دی کتابخانه دائمی',
    chapterId: 'part-6',
    summary: 'گاوصندوقِ دائمی بدونِ قطعهٔ متحرک که ویندوز و فایل‌ها را حتی در نبودِ برق برای سال‌ها حفظ می‌کند.',
  },
  {
    id: 'g-gpu',
    term: 'کارت گرافیک (GIGABYTE RTX 5060 Ti WINDFORCE)',
    keywords: 'gpu rtx windforce fps hz pixel rgb کارت گرافیک پیکسل فریم',
    chapterId: 'part-7',
    summary: 'ارتشی از هزاران هستهٔ نقاشِ هم‌زمان با ۵ لایهٔ مهندسی و ۲ فنِ خلاف‌جهت که هر ثانیه صدها صحنهٔ سه‌بعدی می‌کشد.',
  },
  {
    id: 'g-psu',
    term: 'پاور ۸۵۰ وات (ASRock PRO-850B 80Plus Bronze)',
    keywords: 'psu power transformer ac dc 220v 12v پاور منبع تغذیه ترانسفورماتور',
    chapterId: 'part-8',
    summary: 'نیروگاهِ کفِ کیس که برقِ متناوبِ ۲۲۰ ولتِ دیوار را با سیم‌پیچِ مسی و ترانسفورماتورهای زرد به ۱۲ و ۵ و ۳.۳ ولتِ صاف تبدیل می‌کند.',
  },
  {
    id: 'g-ports',
    term: 'درگاه‌های پشتِ کیس (USB، DisplayPort، HDMI، LAN)',
    keywords: 'usb hdmi displayport rj45 audio jack پورت کابل مانیتور کیبورد ماوس',
    chapterId: 'part-9',
    summary: 'کابلِ کیبورد و ماوس به USB مادربرد (بالا) می‌رود، ولی کابلِ مانیتور حتماً باید به درگاهِ افقیِ کارت گرافیک (پایین‌تر) وصل شود!',
  },
  {
    id: 'g-sound',
    term: 'تراشهٔ صدا (DAC) و فیشِ سبز / صورتی',
    keywords: 'sound audio dac adc speaker headphone microphone صدا هدفون میکروفون موج',
    chapterId: 'part-9',
    summary: 'تراشهٔ DAC روی مادربرد اعدادِ صفر و یک را به موجِ برقی تبدیل می‌کند تا آهنربای داخلِ هدفون هوا را بلرزاند.',
  },
  {
    id: 'g-internet',
    term: 'اینترنت، بسته‌های داده (Packets)، پینگ و فیبرِ نوری',
    keywords: 'internet packet ping ip router wifi ethernet fiber اینترنت پینگ فیبر نوری مودم',
    chapterId: 'part-9',
    summary: 'پیام‌ها به بسته‌های شماره‌گذاری‌شده تقسیم می‌شوند و از پورتِ لن و مودم به شکلِ پرتوهای لیزر در فیبرهای زیرِ اقیانوس سفر می‌کنند.',
  },
];

const STORAGE_KEY = 'parsa-workshop-progress-v2';

export function loadProgress() {
  if (typeof window === 'undefined') {
    return { visited: ['hero'], missions: [] };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { visited: ['hero'], missions: [] };
    const parsed = JSON.parse(raw);
    return {
      visited: Array.isArray(parsed.visited) ? parsed.visited : ['hero'],
      missions: Array.isArray(parsed.missions) ? parsed.missions : [],
    };
  } catch {
    return { visited: ['hero'], missions: [] };
  }
}

export function saveProgress(progress) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota / privacy restrictions
  }
}
