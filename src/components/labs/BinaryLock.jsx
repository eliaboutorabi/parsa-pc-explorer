import React, { useRef } from 'react';
import { CheckCircle2, KeyRound, LockKeyhole, LockKeyholeOpen, RotateCcw } from 'lucide-react';
import { useTabCheckpoint } from '../useTabCheckpoint';
import './binaryLock.css';

const weights = [128, 64, 32, 16, 8, 4, 2, 1];
const fa = number => number.toLocaleString('fa-IR');
const emptyLock = { value: 0, result: null };
const opensLock = value => value === 42 || value === 80;

function validTurn(turn) {
  if (!Number.isInteger(turn?.value) || turn.value < 0 || turn.value > 255) return false;
  return turn.result === null || turn.result === (opensLock(turn.value) ? 'open' : 'retry');
}

function nextClue(value, goal) {
  if (value === goal) return 'همین حالا این رمز را ساخته‌ای!';
  const extra = weights.find(weight => (value & weight) && !(goal & weight));
  const next = extra ?? weights.find(weight => (goal & weight) && !(value & weight));
  return `کلید ${fa(next)} را ${extra ? 'خاموش' : 'روشن'} کن. عدد قفل از ${fa(value)} به ${fa(value ^ next)} می‌رسد.`;
}

export default function BinaryLock({ visible, earned, onComplete }) {
  const [{ value, result }, setTurn] = useTabCheckpoint('parsa.binary.lock', emptyLock, validTurn, { saveOnChange: true });
  const firstKey = useRef(null);
  const open = result === 'open';
  const Lock = open ? LockKeyholeOpen : LockKeyhole;
  const enabled = weights.filter(weight => (weight & value) !== 0);

  function turnKey(weight) {
    setTurn(previous => ({ value: previous.value ^ weight, result: null }));
  }

  function tryLock() {
    const unlocked = opensLock(value);
    setTurn({ value, result: unlocked ? 'open' : 'retry' });
    if (unlocked && !earned) onComplete?.('mission-binary-lock');
  }

  function reset() {
    setTurn(emptyLock);
    firstKey.current?.focus();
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

      <p>روی یک کلید بزن. رقم کوچکِ آن از ۰ به ۱ می‌رسد. عدد بزرگش به قفل اضافه می‌شود. دوباره بزن تا خاموش شود.</p>
      <div className="byte-lock-keys" role="group" aria-label="کلیدهای رمز از ۱۲۸ تا ۱" dir="ltr">
        {weights.map(weight => {
          const on = (value & weight) !== 0;
          return (
            <button key={weight} ref={weight === weights[0] ? firstKey : undefined}
              type="button" aria-pressed={on} data-weight={weight}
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
        <button type="button" className="pw-ghost-btn byte-lock-try" onClick={open ? reset : tryLock}>
          {open ? <><RotateCcw size={16} aria-hidden="true" />رمز دیگری بساز</>
            : <><KeyRound size={16} aria-hidden="true" />رمز را امتحان کن</>}
        </button>
        {!open && <button type="button" className="pw-ghost-btn" onClick={reset}>
          <RotateCcw size={15} aria-hidden="true" />از صفر شروع کن
        </button>}
      </div>
      <div role="status" className="byte-lock-result">
        {open && (value === 42 ? 'قفل باز شد! ۳۲ و ۸ و ۲ روی هم می‌شوند ۴۲.' : 'قفل باز شد! ۶۴ و ۱۶ روی هم می‌شوند ۸۰، کد حرف P.')}
        {result === 'retry' && `قفل هنوز بسته است. عددت ${fa(value)} است. برای باز کردن قفل باید ۴۲ یا ۸۰ بسازی.`}
      </div>
      <details><summary>برای کلید بعدی کمک می‌خواهم</summary>
        <ul className="byte-lock-clues">{[42, 80].map(goal =>
          <li key={goal}><strong>برای {fa(goal)}</strong><span>{nextClue(value, goal)}</span></li>
        )}</ul>
      </details>
    </section>
  );
}
