// Each entry names the device or network at a stop. Each link identifies
// how the message travels from that stop to the next one in this example.
export const linkMedia = {
  wifi: { kind: 'radio', label: 'وای‌فای' },
  bluetooth: { kind: 'radio', label: 'موج بلوتوث' },
  mobile: { kind: 'radio', label: 'موج موبایل' },
  radio: { kind: 'radio', label: 'موج رادیویی' },
  microwave: { kind: 'radio', label: 'مایکروویو' },
  nearField: { kind: 'near', label: 'میدان نزدیک' },
  ethernet: { kind: 'wire', label: 'کابل شبکه' },
  usbwire: { kind: 'wire', label: 'سیم USB' },
  powerline: { kind: 'wire', label: 'سیم برق' },
  phoneLine: { kind: 'wire', label: 'سیم تلفن' },
  coax: { kind: 'wire', label: 'کابل تلویزیون' },
  infrared: { kind: 'light', label: 'نور فروسرخ' },
  laser: { kind: 'light', label: 'نور در هوا' },
  fiber: { kind: 'fiber', label: 'نور در فیبر' },
  subsea: { kind: 'fiber', label: 'فیبر زیر آب' },
  internet: { kind: 'network', label: 'شبکه‌های اینترنت' },
};

const pc = ['laptop', 'رایانه‌ی پارسا'];
const phone = ['phone', 'گوشی پارسا'];
const friend = ['phone', 'گوشی دوست'];
const provider = ['building', 'شبکه‌ی شرکت'];
const server = ['server', 'رایانه‌ی بازی'];
const router = ['router', 'روتر خانه'];

export const routeGroups = [
  {
    id: 'near',
    title: 'نزدیک من',
    routes: [
      {
        id: 'wifi',
        terms: 'wifi wi-fi wireless وایفای وای فای شبکه بی سیم روتر خانه',
        links: ['wifi', 'wifi'],
        photos: ['router'],
        name: 'وای‌فای خانه',
        scene: 'home',
        stops: [pc, router, friend],
        story:
          'پارسا و دوستش به یک روتر وصل‌اند. در یک بازی محلی، خبرِ پرش خرگوش با موج رادیویی به روتر می‌رسد. روتر همان خبر را در خانه به گوشی دوستش می‌دهد.',
      },
      {
        id: 'lan',
        terms: 'ethernet lan rj45 اترنت شبکه محلی سوئیچ سوییچ کابل شبکه',
        links: ['ethernet', 'ethernet'],
        photos: ['ethernet', 'switch'],
        name: 'کابل شبکه (اترنت)',
        scene: 'wire',
        stops: [pc, ['switch', 'سوئیچ مدرسه'], ['laptop', 'رایانه‌ی دوست']],
        story:
          'دو رایانه در کلاس با کابل به یک سوئیچ وصل‌اند. سوئیچ جای رایانه‌ی دوست پارسا را یاد گرفته است. پیام را از همان کابلی می‌فرستد که به رایانه‌ی او می‌رسد. برای این گفت‌وگوی محلی اینترنت لازم نیست.',
      },
      {
        id: 'bluetooth',
        terms: 'bluetooth بلوتوث بلوتوس انتقال بی سیم نزدیک',
        links: ['bluetooth'],
        photos: ['bluetooth'],
        name: 'بلوتوث',
        scene: 'home',
        stops: [phone, friend],
        story:
          'دو گوشی نزدیک هم‌اند و اجازه‌ی فرستادن فایل را داده‌اند. پیام با موج رادیویی از یکی به دیگری می‌رسد. این راه حتی بیرون از خانه هم کار می‌کند.',
      },
      {
        id: 'nfc',
        terms: 'nfc near field communication ان اف سی برچسب تماس نزدیک',
        links: ['nearField'],
        photos: ['nfc'],
        name: 'تماس نزدیک (NFC)',
        scene: 'home',
        stops: [['tag', 'برچسب'], phone],
        story:
          'پارسا گوشی را خیلی نزدیک برچسب یک کتاب می‌برد. گوشی از فاصله‌ی چند سانتی‌متری به برچسب انرژی می‌دهد و نوشته‌ی کوتاهِ روی آن را می‌خواند. اگر نوشته نشانیِ یک سایت باشد، باز کردن آن سایت سفر دیگری است.',
      },
      {
        id: 'usb',
        terms: 'USB یو اس بی سیم انتقال فایل',
        links: ['usbwire'],
        photos: ['usb'],
        name: 'کابل USB',
        scene: 'wire',
        stops: [phone, pc],
        story:
          'پارسا در گوشی اجازه‌ی انتقال فایل می‌دهد. نوشته‌ی ذخیره‌شده از سیم داخل کابل USB به رایانه کپی می‌شود. در این سفر فقط دو دستگاه و یک کابل داریم.',
      },
      {
        id: 'infrared',
        terms: 'infrared ir مادون قرمز فروسرخ چشم نوری',
        links: ['infrared'],
        photos: ['infrared'],
        name: 'نور فروسرخ',
        scene: 'light',
        stops: [
          ['infrared', 'فرستنده‌ی نوری'],
          ['infrared', 'گیرنده‌ی نوری'],
        ],
        story:
          'دو دستگاهِ دارای چشم نوری روبه‌روی هم‌اند. یکی با چشمک‌های نوری که ما نمی‌بینیم پیام می‌دهد و دیگری آن را می‌خواند. اگر جلوی نور را بگیری، راه پیام بسته می‌شود.',
      },
      {
        id: 'powerline',
        terms: 'powerline plc internet over power سیم کشی شبکه برق پریز پاورلاین',
        links: ['ethernet', 'powerline', 'ethernet'],
        photos: ['powerline'],
        name: 'شبکه روی سیم برق',
        scene: 'wire',
        stops: [pc, ['plug', 'مبدل اتاق'], ['plug', 'مبدل کنار روتر'], router],
        story:
          'دو مبدل مخصوص، از سیم‌کشی برق خانه برای رساندن داده استفاده می‌کنند. پیام از مبدل اول تا مبدل دوم می‌رود. بعد یک کابل کوتاه آن را به روتر می‌رساند.',
      },
      {
        id: 'mesh',
        terms: 'mesh شبکه مش گره بی سیم',
        links: ['wifi', 'wifi', 'wifi'],
        photos: ['mesh'],
        name: 'شبکه‌ی مش',
        scene: 'home',
        stops: [phone, ['router', 'گره اول'], ['router', 'گره دوم'], friend],
        story:
          'بین دو دوست فاصله افتاده است. در این نمونه هر گره‌ی بی‌سیم پیام را یک قدم جلو می‌برد. «مش» یعنی دستگاه‌ها می‌توانند برای رساندن پیام به هم کمک کنند.',
      },
    ],
  },
  {
    id: 'access',
    title: 'وصل شدن به اینترنت',
    routes: [
      {
        id: 'mobile',
        terms: 'mobile cellular LTE SIM 4G 5G سیمکارت سیم کارت اینترنت همراه موبایل دکل',
        links: ['mobile', 'fiber', 'internet'],
        photos: ['simcard', 'tower'],
        name: 'سیم‌کارت (4G و 5G)',
        scene: 'radio',
        stops: [phone, ['tower', 'دکل موبایل'], ['building', 'شبکه‌ی اپراتور'], server],
        story:
          'پارسا در اتوبوس بازی می‌کند. گوشی با موج رادیویی به دکل نزدیکش خبر می‌دهد. در این سفر دکل با فیبر به شبکه‌ی شرکت موبایل وصل است. از آنجا پیام از اینترنت به رایانه‌ی بازی می‌رسد. بعضی دکل‌ها برای قدم دوم از رادیو کمک می‌گیرند.',
      },
      {
        id: 'ftth',
        terms: 'ftth fiber fibre to the home فیبر نوری خانگی تار شیشه',
        links: ['wifi', 'fiber', 'internet'],
        photos: ['ftth-terminal', 'fiber', 'server'],
        name: 'فیبر تا خانه',
        scene: 'light',
        stops: [pc, ['router', 'دستگاه فیبر خانه'], provider, server],
        story:
          'پارسا با وای‌فای به دستگاه فیبر خانه وصل است. این دستگاه هم روتر است و هم پیام را به چشمک‌های نور تبدیل می‌کند. نور از تار شیشه‌ای تا شبکه‌ی شرکت می‌رود و پیام از آنجا سفرش را ادامه می‌دهد.',
      },
      {
        id: 'dsl',
        terms: 'dsl adsl vdsl دی اس ال سیم مسی تلفن مودم',
        links: ['ethernet', 'phoneLine', 'internet'],
        photos: ['dsl'],
        name: 'سیم تلفن (DSL)',
        scene: 'wire',
        stops: [pc, ['modem', 'مودم DSL'], ['building', 'مرکز مخابرات'], server],
        story:
          'مودم پیام را به نشانه‌های برقی روی سیم مسی تلفن تبدیل می‌کند. نشانه‌ها تا مرکز مخابرات می‌روند. از آنجا پیام وارد شبکه‌ی شرکت می‌شود و به بازی می‌رسد.',
      },
      {
        id: 'coax',
        terms: 'coax coaxial cable modem docsis کواکسیال کواکسی کابل تلویزیون',
        links: ['ethernet', 'coax', 'internet'],
        photos: ['coax'],
        name: 'کابل تلویزیون',
        scene: 'wire',
        stops: [pc, ['modem', 'مودم کابلی'], provider, server],
        story:
          'در بعضی شهرها اینترنت از همان نوع کابلی می‌آید که برای تلویزیون می‌بینی. مودم کابلی خبر را روی کابل کواکسیال می‌فرستد. ادامه‌ی مسیر شرکت می‌تواند فیبر باشد.',
      },
      {
        id: 'fixed',
        terms: 'fixed wireless access fwa اینترنت بی سیم ثابت آنتن بام',
        links: ['ethernet', 'radio', 'internet'],
        photos: ['fixed'],
        name: 'آنتن ثابت خانه',
        scene: 'radio',
        stops: [pc, ['antenna', 'آنتن روی بام'], ['antenna', 'آنتن شرکت'], server],
        story:
          'پیام پارسا از شبکه‌ی سیمی خانه به دستگاهِ روی بام می‌رسد. آنتن آن دستگاه پیام را با موج رادیویی به آنتن شرکت در همان ناحیه می‌دهد. این راه در جاهایی که کابل تا خانه نیامده هم به کار می‌آید.',
      },
      {
        id: 'satellite',
        terms: 'satellite starlink ماهواره ماهواره ای دیش استارلینک',
        links: ['radio', 'radio', 'internet'],
        photos: ['dish', 'satellite'],
        name: 'اینترنت ماهواره‌ای',
        scene: 'space',
        stops: [['dish', 'آنتن کاربر'], ['satellite', 'ماهواره'], ['dish', 'ایستگاه زمینی'], server],
        story:
          'پارسا از یک جای دور پیام می‌دهد. آنتن پیام را با موج رادیویی به ماهواره می‌فرستد. در این مسیر ماهواره آن را به یک ایستگاه روی زمین برمی‌گرداند و از آنجا پیام به اینترنت می‌رسد. در بعضی شبکه‌ها پیام اول به ماهواره‌ی دیگری می‌رود.',
      },
    ],
  },
  {
    id: 'distance',
    title: 'بین شبکه‌ها',
    routes: [
      {
        id: 'land',
        terms: 'terrestrial fiber fibre backbone فیبر نوری روی خشکی بین شهری زمینی',
        links: ['fiber', 'fiber'],
        photos: ['fiber'],
        name: 'فیبر زمینی',
        scene: 'land',
        stops: [
          ['building', 'شهر پارسا'],
          ['building', 'ایستگاه بین راه'],
          ['building', 'شهر دوست'],
        ],
        story:
          'دو شهر روی یک خشکی‌اند. پیام به شکل نور داخل فیبری می‌رود که زیر زمین یا روی تیرها کشیده شده است. دستگاه‌های بین راه کمک می‌کنند پیام به شبکه‌ی شهر دوست برسد.',
      },
      {
        id: 'subsea',
        terms: 'subsea submarine undersea cable کابل زیر دریایی زیر دریا زیردریا زیر آب اقیانوس',
        links: ['subsea', 'subsea'],
        photos: ['subsea'],
        name: 'کابل زیردریایی',
        scene: 'sea',
        stops: [
          ['station', 'ایستگاه ساحلی'],
          ['repeater', 'تقویت‌کننده‌ی نور'],
          ['station', 'ساحل دیگر'],
        ],
        story:
          'این بار بین دو ساحل یک دریاست. ایستگاه ساحلی پیام را به کابل محافظت‌شده می‌دهد. نور از تار شیشه‌ای داخل کابل می‌گذرد. در این کابلِ بلند، یک دستگاه زیر آب نورِ ضعیف‌شده را تقویت می‌کند تا سفرش ادامه پیدا کند.',
      },
      {
        id: 'microwave',
        terms: 'microwave radio relay مایکروویو ریزموج رله رادیویی دکل',
        links: ['microwave', 'microwave'],
        photos: ['microwave'],
        name: 'رادیو بین دکل‌ها',
        scene: 'radio',
        stops: [
          ['tower', 'دکل اول'],
          ['tower', 'دکل روی تپه'],
          ['tower', 'دکل مقصد'],
        ],
        story:
          'بین دو شهر یک تپه هست. آنتن اول موج رادیویی را به آنتن روی تپه می‌فرستد و آن آنتن پیام را جلو می‌برد. این نوع پیوند مایکروویو معمولاً به دید مستقیم بین هر دو آنتن نیاز دارد.',
      },
      {
        id: 'laser',
        terms: 'laser free space optics fso لیزر نور آزاد پیوند نوری هوایی',
        links: ['laser'],
        photos: ['laser'],
        name: 'نور در هوای آزاد',
        scene: 'light',
        stops: [
          ['building', 'فرستنده‌ی روی بام'],
          ['building', 'گیرنده‌ی روی بام'],
        ],
        story:
          'دو ساختمان در دو سوی یک خیابان همدیگر را می‌بینند. فرستنده با یک باریکه‌ی نور پیام می‌دهد. نور این بار در هوا حرکت می‌کند. مهِ غلیظ می‌تواند گرفتنش را سخت کند.',
      },
      {
        id: 'mixed',
        terms: 'mixed hybrid routes ترکیبی چند راه چند مسیر سفر دور دو خانه دو سوی دریا',
        links: ['wifi', 'fiber', 'subsea', 'internet', 'wifi'],
        photos: ['router', 'fiber', 'subsea'],
        name: 'چند راه در یک سفر',
        scene: 'mixed',
        stops: [
          pc,
          router,
          ['station', 'ایستگاه ساحلی'],
          ['station', 'ساحل دیگر'],
          ['router', 'روتر خانه‌ی دوست'],
          friend,
        ],
        story:
          'این بار دوست پارسا در شهری آن‌سوی دریاست. رایانه‌ی پارسا «سلام» را با وای‌فای به روتر خانه می‌فرستد. پیام از فیبرِ شهر به ساحل می‌رسد و از کابل زیر آب می‌گذرد. آن‌طرف، شبکه‌های اینترنت پیام را به روتر خانه‌ی دوستش می‌رسانند. آخرین قدم تا گوشی دوست دوباره با وای‌فای است.',
      },
    ],
  },
];

export const messageRouteAnchor = id => 'message-route-' + id;
export const messageRoutes = routeGroups.flatMap(group => group.routes);
