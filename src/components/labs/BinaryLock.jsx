import React, { useState } from 'react';
import { CheckCircle2, KeyRound, LockKeyhole, LockKeyholeOpen, RotateCcw } from 'lucide-react';
import './binaryLock.css';

const weights = [128, 64, 32, 16, 8, 4, 2, 1];
const fa = number => number.toLocaleString('fa-IR');

export default function BinaryLock({ visible, earned, onComplete }) {
  const [value, setValue] = useState(0);
  const [result, setResult] = useState(null);
  const open = result === 'open';
  const Lock = open ? LockKeyholeOpen : LockKeyhole;
  const enabled = weights.filter(weight => (weight & value) !== 0);

  function turnKey(weight) {
    setValue(previous => previous ^ weight);
    setResult(null);
  }

  function tryLock() {
    if (value === 42 || value === 80) {
      setResult('open');
      if (!earned) onComplete?.('mission-binary-lock');
    } else {
      setResult('retry');
    }
  }

  function reset() {
    setValue(0);
    setResult(null);
  }

  return (
    <section id={visible ? 'mission-binary-lock' : undefined} className="byte-lock" aria-labelledby="byte-lock-title">
      <header className="byte-lock-heading">
        <span className="byte-lock-symbol" data-open={open}><Lock size={25} aria-hidden="true" /></span>
        <div>
          <h4 id="byte-lock-title">قفلِ رمزی کارگاه</h4>
          <p>دو رمز این قفل را باز می‌کنند. عدد ۴۲ را بساز، یا ۸۰ را که کد حرف <bdi>P</bdi> است.</p>
        </div>
        {earned && <span className="byte-lock-earned"><CheckCircle2 size={16} aria-hidden="true" />نشان گرفتی</span>}
      </header>

      <p>روی کلیدها بزن. عددهای کلیدهای روشن با هم جمع می‌شوند.</p>
      <div className="byte-lock-keys" role="group" aria-label="کلیدهای رمز از ۱۲۸ تا ۱" dir="ltr">
        {weights.map(weight => {
          const on = (value & weight) !== 0;
          return (
            <button key={weight} type="button" aria-pressed={on} data-weight={weight}
              aria-label={`کلیدِ ${fa(weight)}`} onClick={() => turnKey(weight)}>
              <span className="byte-lock-value">{fa(weight)}</span>
              <span className="byte-lock-bit" aria-hidden="true">{on ? '1' : '0'}</span>
            </button>
          );
        })}
      </div>
      <div className="byte-lock-dial">
        <span>عددِ روی قفل</span>
        <output aria-live="off">{fa(value)}</output>
        {enabled.length > 1 && <bdi dir="ltr">{enabled.map(fa).join(' + ')} = {fa(value)}</bdi>}
      </div>
      <div className="byte-lock-actions">
        <button type="button" className="pw-ghost-btn byte-lock-try" disabled={open} onClick={tryLock}>
          <KeyRound size={16} aria-hidden="true" />رمز را امتحان کن
        </button>
        <button type="button" className="pw-ghost-btn" onClick={reset}>
          <RotateCcw size={15} aria-hidden="true" />{open ? 'رمز دیگری بساز' : 'از صفر شروع کن'}
        </button>
      </div>
      <div role="status" className="byte-lock-result">
        {open && (value === 42 ? 'قفل باز شد! ۳۲ و ۸ و ۲ روی هم می‌شوند ۴۲.' : 'قفل باز شد! ۶۴ و ۱۶ روی هم می‌شوند ۸۰، کد حرف P.')}
        {result === 'retry' && `قفل هنوز بسته است. عددت ${fa(value)} است. یک کلید را عوض کن و دوباره امتحان کن.`}
      </div>
      <details><summary>برای ساختن رمز کمک می‌خواهم</summary>
        <p>برای رسیدن به ۴۲، از ۳۲ شروع کن. ۱۰ تا کم داری. کدام دو کلید روی هم ۱۰ می‌شوند؟ برای رسیدن به ۸۰، از ۶۴ شروع کن و ۱۶ تا به آن اضافه کن.</p>
      </details>
    </section>
  );
}
