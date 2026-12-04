import React, { useState, useEffect } from 'react';
import {
  Wrench,
  CheckCircle2,
  XCircle,
  Award,
  RotateCcw,
  Activity,
} from 'lucide-react';
import PartPhotos from '../PartPhotos';
import { MISSIONS } from '../../data/courseMeta';

const CASES = [
  {
    id: 'case-black-screen',
    photos: ['gpuports', 'hdmi'],
    code: 'پرونده ۰۱',
    title: 'فن‌ها می‌چرخند و چراغ‌ها روشن‌اند، ولی مانیتور کاملاً سیاه است!',
    symptom:
      'پارسا تازه کامپیوتر را تمیز کرده و کابل‌ها را دوباره زده است. پاور روشن می‌شود، فن‌های RTX 5060 Ti می‌چرخند، ولی مانیتور پیام «No Signal» نشان می‌دهد.',
    telemetry: [
      { label: 'CPU', value: 'Intel i5-12400F (بدون گرافیک داخلی)' },
      { label: 'کابلِ مانیتور', value: 'وصل‌شده به پورتِ عمودیِ بالای کیس (مادربرد)' },
      { label: 'پاورِ ۸۵۰ وات', value: 'روشن و سالم' },
    ],
    options: [
      {
        text: 'کابلِ مانیتور را از بالای مادربرد باز کن و به درگاهِ افقیِ کارت گرافیکِ RTX 5060 Ti بزن.',
        correct: true,
        feedback:
          'تشخیصِ دقیق! چون حرف F در انتهای i5-12400F یعنی پردازنده گرافیکِ داخلی ندارد، پورتِ HDMI مادربرد هیچ تصویری نمی‌فرستد و کابل حتماً باید به کارت گرافیک وصل شود.',
      },
      {
        text: 'باتریِ سکه‌ایِ CR2032 مادربرد را عوض کن.',
        correct: false,
        feedback: 'باتریِ سکه‌ای فقط ساعت و تنظیماتِ مادربرد را نگه می‌دارد و باعثِ قطعِ سیگنالِ تصویر از کارت گرافیک نمی‌شود.',
      },
      {
        text: 'کابلِ شبکهٔ اینترنت (LAN) را از مودم جدا کن.',
        correct: false,
        feedback: 'مانیتور بدونِ اینترنت هم باید تصویرِ ویندوز را نشان دهد!',
      },
    ],
  },
  {
    id: 'case-throttling',
    photos: ['heatsink', 'fanplug'],
    code: 'پرونده ۰۲',
    title: 'بازی اول خیلی روان است، اما بعد از ۴ دقیقه به شدت کند و تیک‌دار می‌شود!',
    symptom:
      'فریم‌ریتِ بازی از ۱۴۰ FPS یک‌باره به ۲۸ FPS سقوط می‌کند و فنِ کولرِ برجکی هیچ صدایی نمی‌دهد.',
    telemetry: [
      { label: 'دمای CPU', value: '۹۹°C (بحرانی!)' },
      { label: 'سرعتِ فنِ کولر', value: '0 RPM (متوقف!)' },
      { label: 'فرکانسِ CPU', value: 'افت کرده به ۱.۸ GHz' },
    ],
    options: [
      {
        text: 'کابلِ ۴ پینِ فنِ کولرِ CPU (CPU_FAN) را به مادربرد وصل کن تا دما پایین بیاید و Thermal Throttling تمام شود.',
        correct: true,
        feedback:
          'آفرین! وقتی فنِ کولر نچرخد (0 RPM)، گرما در پره‌های آلومینیومی حبس می‌شود و CPU برای نسوختن سرعتش را شدیداً کم می‌کند.',
      },
      {
        text: 'رمِ ۳۲ گیگابایتی را به ۶۴ گیگ ارتقا بده.',
        correct: false,
        feedback: 'در گزارشِ سنسورها دمای CPU به ۹۹ درجه رسیده و سرعتِ فن صفر است — مشکل گرمایی است، نه کمبودِ رم!',
      },
      {
        text: 'فیشِ سبزِ هدفون را به فیشِ صورتی جابه‌جا کن.',
        correct: false,
        feedback: 'فیش‌های صدا هیچ ربطی به دمای ۹۹ درجهٔ پردازنده ندارند.',
      },
    ],
  },
  {
    id: 'case-unsaved',
    photos: ['ram', 'ssd'],
    code: 'پرونده ۰۳',
    title: 'برقِ محله رفت! نقاشیِ نیمه‌کاره پرید، ولی فایل‌های دیروز سالم ماندند!',
    symptom:
      'دوستِ پارسا می‌پرسد چرا وقتی وسطِ کشیدنِ نقاشی برق رفت و هنوز «Save» نزده بود نقاشی‌اش پاک شد، ولی بازی‌هایی که هفتهٔ پیش نصب کرده بود سرِ جایشان‌اند؟',
    telemetry: [
      { label: 'حافظهٔ RAM (۳۲GB)', value: 'خالی شد (Volatile / فرّار)' },
      { label: 'حافظهٔ SSD (۲۵۶GB)', value: 'تمامِ فایل‌ها سالم (Non-Volatile)' },
    ],
    options: [
      {
        text: 'چون نقاشیِ ذخیره‌نشده فقط روی میزِ کارِ موقت (RAM) بود که با قطعِ برق پاک می‌شود، اما فایل‌های ذخیره‌شده روی گاوصندوقِ دائمیِ SSD نوشته شده‌اند.',
        correct: true,
        feedback:
          'کاملاً درست! زدنِ دکمهٔ Save یعنی کپی کردنِ کار از روی میزِ موقتِ RAM به درونِ سلول‌های دائمیِ SSD!',
      },
      {
        text: 'چون کارت گرافیک نقاشی‌ها را پاک می‌کند.',
        correct: false,
        feedback: 'کارت گرافیک فقط تصویر را می‌کشد؛ تفاوتِ ماندگاریِ اطلاعات به RAM (موقت) در برابرِ SSD (دائمی) برمی‌گردد.',
      },
      {
        text: 'چون اینترنتِ خانه هم‌زمان با برق قطع شده بود.',
        correct: false,
        feedback: 'ذخیره کردنِ فایل روی SSD کامپیوترت هیچ نیازی به اینترنت ندارد.',
      },
    ],
  },
  {
    id: 'case-no-sound',
    photos: ['audio', 'panel'],
    code: 'پرونده ۰۴',
    title: 'صدای دوستانت در هدفون نمی‌آید، ولی آن‌ها صدای میکروفونِ تو را می‌شنوند!',
    symptom:
      'صدای بازی ویندوز روی ۱۰۰٪ است و تراشهٔ صدای Realtek مادربرد بدونِ خطا کار می‌کند، اما هیچ صدایی از گوشی‌های هدفون بیرون نمی‌آید.',
    telemetry: [
      { label: 'فیشِ صورتی (Mic-In)', value: 'متصل و سالم' },
      { label: 'فیشِ سبز (Line-Out)', value: 'خالی! فیشِ هدفون به سوراخِ آبی خورده است!' },
    ],
    options: [
      {
        text: 'فیشِ هدفون را از سوراخِ آبی (Line-In) درآور و به فیشِ سبزِ فسفری (خروجیِ تراشهٔ DAC) بزن.',
        correct: true,
        feedback:
          'دقیقاً! فیشِ آبی «ورودی» است نه «خروجی». موجِ برقیِ خروجی از تراشهٔ DAC فقط از فیشِ سبز بیرون می‌آید تا آهنربای هدفون را بلرزاند.',
      },
      {
        text: 'پاورِ ۸۵۰ وات را خاموش و روشن کن.',
        correct: false,
        feedback: 'نگاهی به وضعیتِ فیش‌ها در جدولِ بالا بینداز — فیشِ هدفون در جای اشتباهی خورده است!',
      },
      {
        text: 'کابلِ DisplayPort مانیتور را جدا کن.',
        correct: false,
        feedback: 'جدا کردنِ کابلِ مانیتور فقط تصویر را قطع می‌کند.',
      },
    ],
  },
  {
    id: 'case-ping-spike',
    photos: ['router', 'ethernet'],
    code: 'پرونده ۰۵',
    title: 'در بازیِ آنلاین شخصیتت مدام به عقب برمی‌گردد (پینگ ناگهان ۲۰۰ms شده)!',
    symptom:
      'بازی‌های آفلاین با ۱۵۰ فریم عالی اجرا می‌شوند و دمای قطعات ۵۵ درجه است، اما در بازیِ آنلاین پیام‌های حرکت دیر می‌رسند و بسته‌های داده گم می‌شوند.',
    telemetry: [
      { label: 'نرخِ فریم (RTX 5060 Ti)', value: '150 FPS (فوق‌العاده)' },
      { label: 'اتصالِ شبکه', value: 'وای‌فایِ ضعیف از پشتِ ۲ دیوار (افتِ بسته ۹٪)' },
      { label: 'پورتِ RJ-45 پشتِ کیس', value: 'خالی' },
    ],
    options: [
      {
        text: 'کامپیوتر را با یک کابلِ شبکهٔ مستقیم (Ethernet) به درگاهِ RJ-45 پشتِ مادربرد و مودم وصل کن تا افتِ بسته صفر شود.',
        correct: true,
        feedback:
          'تشخیصِ حرفه‌ای! کارت گرافیک و CPU کاملاً عالی‌اند؛ مشکل از تداخلِ امواجِ وای‌فای و گم شدنِ بسته‌های داده (Packet Loss) بود که با کابلِ LAN حل می‌شود.',
      },
      {
        text: 'کارت گرافیکِ RTX 5060 Ti را عوض کن.',
        correct: false,
        feedback: 'کارت گرافیک دارد ۱۵۰ فریم بر ثانیه تولید می‌کند! مشکل از مسیرِ اینترنت است، نه گرافیک.',
      },
      {
        text: 'سرعتِ فن‌های جلوی کیس را روی ۱۰۰٪ بگذار.',
        correct: false,
        feedback: 'دمای قطعات ۵۵ درجه و عالی است؛ سرعتِ فن تأثیری روی پینگِ شبکه ندارد.',
      },
    ],
  },
  {
    id: 'case-mouse-surface',
    photos: ['mouse'],
    code: 'پرونده ۰۶',
    title: 'نشانگرِ ماوس روی میزِ شیشه‌ایِ براق اصلاً تکان نمی‌خورد!',
    symptom:
      'دکمه‌های چپ و راستِ ماوس کار می‌کنند (پس کابلِ USB سالم است)، اما وقتی ماوس را روی شیشهٔ شفافِ میز می‌کشی، نشانگر سرِ جایش می‌ماند.',
    telemetry: [
      { label: 'اتصالِ USB', value: 'متصل و سالم (کلیک‌ها کار می‌کنند)' },
      { label: 'سطحِ زیرِ ماوس', value: 'شیشهٔ کاملاً شفاف (بدونِ بافت)' },
    ],
    options: [
      {
        text: 'یک پدِ ماوسِ پارچه‌ای زیرِ ماوس بگذار تا دوربینِ نوریِ زیرِ ماوس بتواند از بافتِ سطح عکس بگیرد و حرکت را بفهمد!',
        correct: true,
        feedback:
          'فوق‌العاده! چون ماوسِ نوری یک دوربینِ میکروسکوپی است که هزاران عکس در ثانیه از بافتِ زیرِ خودش می‌گیرد، روی شیشهٔ شفاف نور رد می‌شود و بافتی برای مقایسه دیده نمی‌شود!',
      },
      {
        text: 'ویندوز را از اول روی SSD نصب کن.',
        correct: false,
        feedback: 'کلیک‌های ماوس کار می‌کنند، پس سیستم‌عامل و سیمِ USB کاملاً سالم‌اند.',
      },
      {
        text: 'درِ شیشه‌ایِ کیس را باز کن.',
        correct: false,
        feedback: 'مشکل از شیشهٔ زیرِ حسگرِ ماوس است، نه درِ کیس!',
      },
    ],
  },
];

export default function DoctorPcCapstone({
  solvedMissions = [],
  onMissionComplete,
}) {
  const [answers, setAnswers] = useState({});

  const correctCount = CASES.reduce((acc, c) => {
    const pick = answers[c.id];
    if (pick !== undefined && c.options[pick]?.correct) return acc + 1;
    return acc;
  }, 0);

  useEffect(() => {
    if (correctCount >= 4 && !solvedMissions.includes('mission-doctor-pc')) {
      onMissionComplete?.('mission-doctor-pc');
    }
  }, [correctCount, solvedMissions, onMissionComplete]);

  const totalMissionsDone = solvedMissions.length;

  return (
    <div className="pw-capstone">
      <div className="pw-capstone-top">
        <div>
          <span className="pw-lab-kicker is-challenge">
            <Wrench size={14} aria-hidden="true" />
            ماموریتِ نهایی ۵ · پرونده‌های واقعیِ کارآگاهِ سخت‌افزار
          </span>
          <h3 className="pw-capstone-title">یک پرونده انتخاب کن.</h3>
          <p className="pw-capstone-sub">سرنخ‌ها را بخوان. حدس می‌زنی مشکل از کدام قطعه است؟</p>
        </div>
        <div className="pw-capstone-score">
          <span>پرونده‌های حل‌شده</span>
          <strong className="pw-tabular">
            {correctCount} / {CASES.length}
          </strong>
        </div>
      </div>

      <div className="pw-cases-grid">
        {CASES.map((c) => {
          const picked = answers[c.id];
          const isAnswered = picked !== undefined;
          const isRight = isAnswered && c.options[picked]?.correct;

          return (
            <article
              key={c.id}
              className={`pw-case-card ${isRight ? 'is-solved' : ''}`}
            >
              <div className="pw-case-head">
                <span className="pw-case-code">{c.code}</span>
                <h4>{c.title}</h4>
              </div>
              <p className="pw-case-symptom">{c.symptom}</p>
              <PartPhotos items={c.photos} />

              <div className="pw-case-telemetry">
                <div className="pw-case-tele-hdr">
                  <Activity size={13} aria-hidden="true" />
                  <span>گزارشِ سنسورها و وضعیتِ دستگاه:</span>
                </div>
                <div className="pw-case-tele-rows">
                  {c.telemetry.map((t, idx) => (
                    <div key={idx} className="pw-case-tele-row">
                      <span>{t.label}:</span>
                      <strong>{t.value}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pw-case-opts">
                {c.options.map((opt, oIdx) => {
                  let cls = 'pw-case-opt';
                  if (isAnswered) {
                    if (oIdx === picked && opt.correct) cls += ' is-correct';
                    else if (oIdx === picked && !opt.correct) cls += ' is-wrong';
                    else if (opt.correct) cls += ' is-reveal';
                  }
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      className={cls}
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [c.id]: oIdx }))
                      }
                    >
                      <span>{opt.text}</span>
                      {isAnswered && oIdx === picked && opt.correct && (
                        <CheckCircle2 size={16} />
                      )}
                      {isAnswered && oIdx === picked && !opt.correct && (
                        <XCircle size={16} />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div className={`pw-case-feedback ${isRight ? 'is-ok' : 'is-warn'}`}>
                  {c.options[picked].feedback}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Engineer Certificate & Overall Mission Summary */}
      <div className="pw-certificate">
        <div className="pw-cert-icon">
          <Award size={32} aria-hidden="true" />
        </div>
        <div className="pw-cert-body">
          <span className="pw-cert-kicker">کارنامهٔ مهندسیِ کارگاهِ پارسا</span>
          <h4>
            {totalMissionsDone === MISSIONS.length
              ? 'تبریک! گواهینامهٔ مهندسِ ارشدِ سخت‌افزار به نامِ پارسا صادر شد!'
              : `${totalMissionsDone} از ${MISSIONS.length} ماموریتِ عملیِ کارگاه را کامل کرده‌ای`}
          </h4>
          <div className="pw-cert-badges">
            {MISSIONS.map((m) => {
              const done = solvedMissions.includes(m.id);
              return (
                <span
                  key={m.id}
                  className={`pw-cert-badge ${done ? 'is-done' : ''}`}
                >
                  {done && <CheckCircle2 size={13} aria-hidden="true" />}
                  <span>{m.shortTitle}</span>
                </span>
              );
            })}
          </div>
        </div>
        {Object.keys(answers).length > 0 && (
          <button
            type="button"
            className="pw-ghost-btn"
            onClick={() => setAnswers({})}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>تمرینِ دوبارهٔ پرونده‌ها</span>
          </button>
        )}
      </div>
    </div>
  );
}
