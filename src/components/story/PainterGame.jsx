import React from 'react';
import { Pencil, RotateCcw, StepForward } from 'lucide-react';
import { fa, StoryGame } from './StoryGame';
import GraphicsActionButton from '../labs/GraphicsActionButton';
import { useGraphicsCheckpoint } from '../labs/useGraphicsCheckpoint';
import './painterGame.css';

const paint = [
  '#8bd5dd',
  '#8bd5dd',
  '#ffd469',
  '#f7bc54',
  '#8bd5dd',
  '#8bd5dd',
  '#8bd5dd',
  '#8bd5dd',
  '#8bd5dd',
  '#b7a3d2',
  '#8bd5dd',
  '#719ea1',
  '#937da8',
  '#b7a3d2',
  '#937da8',
  '#719ea1',
  '#89b878',
  '#e69d82',
  '#89b878',
  '#619961',
  '#78a666',
  '#89b878',
  '#78a666',
  '#89b878',
];
function Painting({ team, turn }) {
  const cellsPerWorker = paint.length / team;
  const strokes = Math.min(turn, cellsPerWorker);
  const filled = strokes * team;
  const name = team === 1 ? 'یک نقاش' : 'چهار نقاش';
  return (
    <figure className="painter-team">
      <figcaption>
        <strong><Pencil size={16} aria-hidden="true" />{name}</strong>
        <span>{fa(filled)} از ۲۴ خانه</span>
      </figcaption>
      <div className="story-paintboard" dir="ltr" role="img" aria-label={`${name}، ${fa(filled)} خانه رنگ شده`}>
        {paint.map((color, i) => {
          const column = i % 8;
          const areaWidth = 8 / team;
          const local = Math.floor(i / 8) * areaWidth + column % areaWidth;
          return <span key={i} aria-hidden="true" style={{ background: local < strokes ? color : undefined }}>
            {local === strokes ? (Math.floor(column / areaWidth) % 2 ? '🖍️' : '✏️') : ''}
          </span>;
        })}
      </div>
      <small>{filled === paint.length ? `در ${fa(cellsPerWorker)} نوبت تمام شد.` : team === 1 ? 'هر نوبت یک خانه' : 'هر نوبت چهار خانه، هر مداد یک خانه'}</small>
    </figure>
  );
}

export default function PainterGame() {
  const [turn, setTurn] = useGraphicsCheckpoint('painter-teams', 0,
    value => Number.isInteger(value) && value >= 0 && value <= paint.length);
  return (
    <StoryGame name="painters" title="یک مداد یا چهار مداد؟"
      prompt="هر مداد در هر نوبت یک خانه را رنگ می‌کند. «یک نوبت رنگ کن» را بزن. هر دو گروه همان منظره را می‌کشند. ببین در نوبت ششم هر بوم چه شکلی است.">
      <div className="painter-boards">
        <Painting team={1} turn={turn} />
        <Painting team={4} turn={turn} />
      </div>
      <div className="story-actions painter-actions">
        <GraphicsActionButton className="painter-step" disabled={turn === paint.length} onClick={() => setTurn(n => Math.min(n + 1, paint.length))}>
          <StepForward size={16} aria-hidden="true" /> یک نوبت رنگ کن
        </GraphicsActionButton>
        <GraphicsActionButton disabled={turn === 0} onClick={() => setTurn(0)}>
          <RotateCcw size={15} aria-hidden="true" /> از اول
        </GraphicsActionButton>
        <output>{turn === 0 ? 'هر دو بوم آماده‌اند.' : turn === paint.length
          ? 'هر دو منظره کامل شدند. یک نقاش ۲۴ نوبت وقت خواست. چهار نقاش همان کار را در ۶ نوبت تمام کردند.'
          : `نوبت ${fa(turn)} · یک نقاش ${fa(turn)} خانه، چهار نقاش ${fa(Math.min(turn * 4, paint.length))} خانه.`}</output>
      </div>
    </StoryGame>
  );
}
