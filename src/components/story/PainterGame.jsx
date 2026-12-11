import React, { useRef, useState } from 'react';
import { Pencil, RotateCcw, StepForward } from 'lucide-react';
import { fa, StoryGame } from './StoryGame';
import GraphicsActionButton from '../labs/GraphicsActionButton';
import { useGraphicsCheckpoint } from '../labs/useGraphicsCheckpoint';
import PainterPattern from './PainterPattern';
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
const pictureKey = 'parsa.painter-picture.v1';
const validTurn = turn => Number.isInteger(turn) && turn >= 0 && turn <= paint.length;
const validPicture = picture => Array.isArray(picture) && picture.length === paint.length &&
  picture.every(color => typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color));

function savedPicture() {
  try {
    const saved = JSON.parse(localStorage.getItem(pictureKey));
    if (validPicture(saved) && saved.some((color, i) => color !== paint[i])) return saved;
  } catch { /* A private window can still draw. */ }
  return paint;
}

function Painting({ team, turn, picture }) {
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
        {picture.map((color, i) => {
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
  const [initial] = useState(savedPicture);
  const [round, setRound] = useGraphicsCheckpoint('painter-teams', 0,
    value => validTurn(value) || (validPicture(value?.picture) && validTurn(value.turn)));
  // Older visits stored only the turn of the original landscape.
  const legacy = typeof round === 'number';
  const picture = legacy ? initial : round.picture;
  const turn = legacy ? (initial === paint ? round : 0) : round.turn;
  const current = useRef(picture);
  current.current = picture;

  function changePicture(next) {
    if (next.every((color, i) => color === current.current[i])) return;
    current.current = next;
    setRound({ turn: 0, picture: next });
    try { localStorage.setItem(pictureKey, JSON.stringify(next)); }
    catch { /* The open tab keeps the drawing when storage is unavailable. */ }
  }

  function applyInk(cells, ink) {
    const next = current.current.slice();
    cells.forEach(index => { next[index] = ink; });
    changePicture(next);
  }

  function advance() {
    setRound(previous => {
      const last = validTurn(previous) ? turn : previous.turn;
      return { picture, turn: Math.min(last + 1, paint.length) };
    });
  }
  return (
    <StoryGame name="painters" title="یک مداد یا چهار مداد؟"
      prompt="با منظره‌ی آماده بازی کن یا نقش خودت را بکش. «یک نوبت رنگ کن» را بزن. هر مداد یک خانه را رنگ می‌کند. در نوبت ششم کدام بوم کامل است؟">
      <PainterPattern picture={picture} landscape={paint} onPaint={applyInk} onFill={changePicture} />
      <div className="painter-boards">
        <Painting team={1} turn={turn} picture={picture} />
        <Painting team={4} turn={turn} picture={picture} />
      </div>
      <div className="story-actions painter-actions">
        <GraphicsActionButton className="painter-step" disabled={turn === paint.length} onClick={advance}>
          <StepForward size={16} aria-hidden="true" /> یک نوبت رنگ کن
        </GraphicsActionButton>
        <GraphicsActionButton disabled={turn === 0} onClick={() => setRound({ turn: 0, picture })}>
          <RotateCcw size={15} aria-hidden="true" /> از اول
        </GraphicsActionButton>
        <output>{turn === 0 ? 'هر دو بوم آماده‌اند.' : turn === paint.length
          ? 'هر دو نقش کامل شدند. یک نقاش ۲۴ نوبت وقت خواست. چهار نقاش همان کار را در ۶ نوبت تمام کردند.'
          : `نوبت ${fa(turn)} · یک نقاش ${fa(turn)} خانه، چهار نقاش ${fa(Math.min(turn * 4, paint.length))} خانه.`}</output>
      </div>
    </StoryGame>
  );
}
