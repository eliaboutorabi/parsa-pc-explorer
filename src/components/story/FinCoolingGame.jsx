import { RotateCcw, Wind } from 'lucide-react';
import { StoryGame, fa } from './StoryGame';
import { useTabCheckpoint } from '../useTabCheckpoint';
import './coolingGame.css';

const room = 24;
const start = 60;
const lastRound = 6;

// The blocks have equal volumes. Each equal interval removes a fraction of
// the temperature difference from the room, faster with more exposed metal.
function reading(round, finned) {
  return Math.round(room + (start - room) * (finned ? 0.65 : 0.87) ** round);
}

function MetalBlock({ finned, degrees, round }) {
  const x = finned ? 40 : 64;
  const width = finned ? 120 : 72;
  const height = finned ? 9 : 30;
  const base = 95;
  const planes = [{ x, y: base - height, w: width, h: height }];
  if (finned) {
    for (let i = 0; i < 6; i++) planes.push({ x: 40 + i * 23, y: base - height - 36, w: 5, h: 36 });
  }
  const heat = (degrees - room) / (start - room);
  return (
    <figure className="fin-sample" style={{ '--metal-heat': heat }}>
      <figcaption>{finned ? 'فلز با شش پره' : 'فلز یک‌تکه'}</figcaption>
      <svg viewBox="0 0 210 120" aria-hidden="true">
        <ellipse cx="119" cy="98" rx={width * .65} ry="6" className="fin-shadow" />
        {planes.map(({ x, y, w, h }) => (
          <g key={x + '-' + y} strokeLinejoin="round">
            <path className="fin-metal-top" d={`M${x} ${y}l22 -15h${w}l-22 15z`} />
            <path className="fin-metal-side" d={`M${x + w} ${y}l22 -15v${h}l-22 15z`} />
            <rect className="fin-metal-face" x={x} y={y} width={w} height={h} />
          </g>
        ))}
        {round > 0 && <g className="fin-air" key={round}>
          {(finned ? [55, 101, 147] : [54, 109, 161]).map((airX, i) => {
            const airY = !finned && i === 1 ? 49 : 81;
            return <path key={airX} d={`M${airX - 18} ${airY + 12}l18 -12m-7 0h7l-2 6`} />;
          })}
        </g>}
      </svg>
      <div className="fin-reading"><strong>{fa(degrees)}</strong> درجه</div>
    </figure>
  );
}

export default function FinCoolingGame() {
  const [round, setRound] = useTabCheckpoint('parsa.cooling.fins', 0,
    value => Number.isInteger(value) && value >= 0 && value <= lastRound);
  const solid = reading(round, false);
  const fins = reading(round, true);
  let result = 'هر دو دماسنج ۶۰ درجه را نشان می‌دهند. حدس بزن با وزیدن باد کدام عدد زودتر پایین می‌آید.';
  if (round > 0) {
    result = `فلز یک‌تکه ${fa(solid)} درجه است و فلز پره‌دار ${fa(fins)} درجه. ` + (round === lastRound
      ? 'حالا می‌دانی چرا روی خنک‌کننده پره می‌گذارند. هوا از لای آن‌ها می‌گذرد و از هر دو رویشان گرما می‌گیرد.'
      : `با همین باد، فلز پره‌دار ${fa(solid - fins)} درجه خنک‌تر است.`);
  }
  return (
    <StoryGame name="cooling-fins" title="همان باد، روی دو تکه فلز"
      searchAliases="پره‌های فلزی|سطح تماس با هوا|پره خنک کننده|آزمایش فلز|heat sink fins"
      prompt="در این مدل دو تکه فلز هم‌وزن داریم. یکی را به شکل شش پره ساخته‌ایم. به هر دو به یک اندازه باد بزن و دماها را بخوان.">
      <div className="fin-experiment">
        <MetalBlock degrees={solid} round={round} />
        <MetalBlock finned degrees={fins} round={round} />
      </div>
      <div className="cooling-round-controls">
        <button type="button" aria-disabled={round === lastRound} onClick={() => setRound(r => Math.min(lastRound, r + 1))}>
          <Wind size={17} aria-hidden="true" />یک نوبت باد
        </button>
        <span>نوبت {fa(round)} از {fa(lastRound)}</span>
        <button type="button" onClick={() => setRound(0)}><RotateCcw size={15} aria-hidden="true" />دوباره از ۶۰ درجه</button>
      </div>
      <output>{result}</output>
    </StoryGame>
  );
}
