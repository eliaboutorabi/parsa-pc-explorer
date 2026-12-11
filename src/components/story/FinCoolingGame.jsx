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
        <g className="fin-thermometer">
          <path className="fin-thermometer-ticks" d="M7 26h5m-2 16h2m-5 16h5m-2 16h2M7 90h5" />
          <path className="fin-thermometer-glass" d="M15 88V24a5 5 0 0 1 10 0v64a9 9 0 1 1-10 0Z" />
          <line className="fin-thermometer-column" x1="20" x2="20" y1="96" y2={90 - 64 * heat} />
          <circle className="fin-thermometer-bulb" cx="20" cy="96" r="5.5" />
        </g>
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
  let result = 'هر دو دماسنج از ۶۰ درجه شروع می‌کنند.';
  if (round > 0) {
    result = `فلز یک‌تکه ${fa(solid)} درجه است و فلز پره‌دار ${fa(fins)} درجه. ` + (round === lastRound
      ? 'حالا می‌دانی چرا روی خنک‌کننده پره می‌گذارند. هوا از لای آن‌ها می‌گذرد و از هر دو رویشان گرما می‌گیرد.'
      : `با همین باد، فلز پره‌دار ${fa(solid - fins)} درجه خنک‌تر است.`);
  }
  return (
    <StoryGame name="cooling-fins" title="همان باد، روی دو تکه فلز"
      searchAliases="پره‌های فلزی|سطح تماس با هوا|پره خنک کننده|آزمایش فلز|heat sink fins"
      prompt="هوای اتاق ۲۴ درجه است. دو تکه فلز هم‌وزن داریم. یکی شش پره دارد. به هر دو یک اندازه باد بزن. خط قرمز کدام دماسنج زودتر پایین می‌آید؟">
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
