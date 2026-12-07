import React, { useId, useState } from 'react';
import { Droplet, RotateCcw, Wind } from 'lucide-react';
import { StoryGame, fa } from './StoryGame';
import './coolingGame.css';

const towels = [
  { id: 'folded', label: 'حوله‌ی تاخورده', loss: 1 },
  { id: 'open', label: 'حوله‌ی باز', loss: 2 },
];

export function CoolingGame() {
  const [round, setRound] = useState(0);
  const [guess, setGuess] = useState('');
  const group = useId();

  function reset() {
    setRound(0);
    setGuess('');
  }

  let feedback = 'هر دو حوله شش قطره آب دارند.';
  if (round === 1 || round === 2) {
    feedback = 'به هر دو یک اندازه باد رسید. قطره‌های آبیِ زیر هر حوله را بشمار. کدام حوله آب کمتری دارد؟';
  } else if (round >= 3 && round < 6) {
    feedback = (round === 3 && guess === 'open' ? 'درست حدس زدی! ' : '') +
      'حوله‌ی باز در نوبت سوم خشک شد. هنوز روی حوله‌ی تاخورده آب مانده. دوباره باد بزن و آن را دنبال کن.';
  } else if (round === 6) {
    feedback = 'حوله‌ی باز در سه نوبت و حوله‌ی تاخورده در شش نوبت خشک شد. وقتی حوله باز است، هوا به سطح بیشتری می‌رسد. در کامپیوتر هم هوا از میان پره‌های نازک خنک‌کننده می‌گذرد و گرمایشان را می‌گیرد.';
  }

  return (
    <StoryGame name="towels" title="کدام حوله زودتر خشک می‌شود؟"
      prompt="دو حوله‌ی یکسان داریم. یکی را باز کرده‌ایم و یکی را تا زده‌ایم. حدس بزن، بعد به هر دو باد بزن.">
      <fieldset className="towel-prediction" disabled={round > 0}>
        <legend>حدس من</legend>
        {towels.map(({ id, label }) => (
          <label key={id}>
            <input type="radio" name={group} value={id} checked={guess === id} onChange={() => setGuess(id)} />
            {label}
          </label>
        ))}
      </fieldset>

      <div className="towel-line">
        {towels.map(({ id, label, loss }) => {
          const water = Math.max(0, 6 - round * loss);
          return (
            <div key={id} className="towel-sample">
              <div className={'towel-cloth ' + id} aria-hidden="true" style={{ '--wet': water / 6 }}>
                <i />
              </div>
              {round > 0 && <Wind key={round} className="towel-gust" size={25} aria-hidden="true" />}
              <strong>{label}</strong>
              <div className="towel-drops" aria-hidden="true">
                {Array.from({ length: 6 }, (_, index) => (
                  <Droplet key={index} size={17} className={index < water ? 'has-water' : ''} />
                ))}
              </div>
              <span>{water ? fa(water) + ' قطره مانده' : 'خشک شد'}</span>
            </div>
          );
        })}
      </div>

      <div className="towel-controls">
        <button type="button" aria-disabled={round === 6} onClick={() => setRound(value => Math.min(6, value + 1))}>
          <Wind size={17} aria-hidden="true" /> یک نوبت باد
        </button>
        <span>نوبت {fa(round)} از ۶</span>
        <button type="button" onClick={reset}><RotateCcw size={14} aria-hidden="true" /> دوباره خیس کن</button>
      </div>
      <output aria-live="polite">{feedback}</output>
    </StoryGame>
  );
}
