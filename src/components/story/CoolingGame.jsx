import React, { useId } from 'react';
import { Droplet, RotateCcw, Wind } from 'lucide-react';
import { StoryGame, fa } from './StoryGame';
import { useTabCheckpoint } from '../useTabCheckpoint';
import './coolingGame.css';

const towels = [
  { id: 'folded', label: 'حوله‌ی تاخورده', loss: 1 },
  { id: 'open', label: 'حوله‌ی باز', loss: 2 },
];

export function CoolingGame() {
  const [{ round, guess }, setTrial] = useTabCheckpoint('parsa.cooling.towels', { round: 0, guess: '' },
    trial => Number.isInteger(trial?.round) && trial.round >= 0 && trial.round <= 6 &&
      ['', 'folded', 'open'].includes(trial.guess));
  const group = useId();

  function reset() {
    setTrial({ round: 0, guess: '' });
  }

  let feedback = 'هر دو حوله شش قطره آب دارند.';
  if (round === 1 || round === 2) {
    feedback = `بعد از این باد، حوله‌ی باز ${fa(6 - round * 2)} قطره آب دارد و حوله‌ی تاخورده ${fa(6 - round)} قطره. قطره‌های آبی را بشمار.`;
  } else if (round === 3) {
    const prediction = { open: 'درست حدس زدی! ', folded: 'حدست حوله‌ی تاخورده بود. ' };
    feedback = (prediction[guess] || '') + 'حوله‌ی باز خشک شد! روی حوله‌ی تاخورده هنوز ۳ قطره مانده. چند بار دیگر باید باد بزنی؟';
  } else if (round === 4 || round === 5) {
    feedback = `روی حوله‌ی تاخورده هنوز ${fa(6 - round)} قطره مانده. حوله‌ی باز از نوبت سوم خشک است.`;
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
            <input type="radio" name={group} value={id} checked={guess === id} onChange={() => setTrial({ round, guess: id })} />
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

      <div className="cooling-round-controls">
        <button type="button" aria-disabled={round === 6} onClick={() => setTrial(trial => ({ ...trial, round: Math.min(6, trial.round + 1) }))}>
          <Wind size={17} aria-hidden="true" /> یک نوبت باد
        </button>
        <span>نوبت {fa(round)} از ۶</span>
        <button type="button" onClick={reset}><RotateCcw size={14} aria-hidden="true" /> دوباره خیس کن</button>
      </div>
      <output aria-live="polite">{feedback}</output>
    </StoryGame>
  );
}
