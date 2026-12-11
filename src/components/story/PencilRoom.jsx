import { useLayoutEffect, useRef, useState } from 'react';
import { Footprints, Hand, RotateCcw } from 'lucide-react';
import { StoryGame, fa } from './StoryGame';
import './pencilRoom.css';

// Positions in the illustrated room, from the open notebook to each pencil.
const routes = {
  desk: [[13, 53], [30, 57], [13, 53]],
  drawer: [[13, 53], [36, 53], [61, 53], [84, 72], [13, 53]],
};
const travelMs = 450;
const messages = {
  desk: ['دفتر روی میز باز است. مداد هم همین نزدیکی است.', 'مداد را از روی میز برداشتی.', 'با دو حرکت، یک ستاره در دفترت کشیدی.'],
  drawer: ['دفتر روی میز باز است. این بار مداد توی کشوی اتاق کناری است.', 'از کنار میز راه افتادی.', 'از در گذشتی و به اتاق کناری رسیدی.', 'کشو را باز کردی و مداد را برداشتی.', 'با چهار حرکت، یک ستاره در دفترت کشیدی.'],
};

function drawRoom(canvas, far, step, inked) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.lineJoin = ctx.lineCap = 'round';
  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function shape(d, fill, edge, width = 2) {
    const p = new Path2D(d);
    if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
    if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = width; ctx.stroke(p); }
  }
  const wood = '#a2684f', darkWood = '#735044';
  rect(0, 0, 500, 145, '#e4d4bd');
  rect(230, 0, 270, 145, '#c3d6da');
  rect(0, 104, 500, 41, '#cfaa86');
  for (let x = -25; x < 501; x += 46) shape(`M${x} 145 l22 -40`, null, '#b99375', 1);
  rect(0, 101, 500, 5, '#856b60');
  // A small window lights the writing desk. The cabinet is beyond the doorway.
  rect(18, 13, 50, 39, '#8d6d5b'); rect(21, 16, 44, 32, '#a5cdd3');
  shape('M21 40l14 -10 11 9 8 -6 11 7v8H21Z', '#85a090');
  rect(41, 16, 2, 33, '#faf1d9'); rect(21, 30, 44, 2, '#faf1d9');
  rect(14, 49, 59, 4, '#a98465');
  rect(228, 0, 8, 106, '#a48d7a'); rect(236, 0, 4, 105, '#f6e6cd');
  rect(240, 0, 39, 9, '#e8ded1'); rect(274, 9, 5, 96, '#9da9a8');
  // A rug marks the short walk through the door.
  shape('M196 120h113l9 9H187Z', '#a78c99', '#907887', 1);
  shape('M201 122h104m-109 4h115', null, '#d0b7ae', 1);
  // Pinned moon print and books above the drawers.
  rect(383, 15, 33, 26, '#73594f'); rect(386, 18, 27, 20, '#676483');
  shape('M405 21a7 7 0 1 0 2 11a7 7 0 0 1 -2 -11Z', '#f5d484');
  rect(25, 88, 6, 36, darkWood); rect(172, 88, 6, 36, darkWood);
  shape('M17 80l7 -8h148l13 8v9H17Z', '#c18c65', darkWood);
  rect(19, 81, 164, 6, wood);
  // Open notebook, with a genuinely blank right page until the child returns.
  shape('M28 71q15 -6 31 -1q15 -8 32 -5l9 12q-22 -1 -36 7q-16 -7 -32 -3Z', '#8977a0', '#695979', 1.2);
  shape('M29 69q15 -6 30 0q15 -8 31 -5l7 10q-18 0 -33 7q-17 -6 -31 -3Z', '#fff6dd', '#997d63', 1);
  shape('M59 69l5 12m-28 -10q10 -2 16 0m-14 3q7 -2 15 0', null, '#b9aaaa', .8);
  if (inked) shape('M76 66l2.2 3 5 -1 -2.7 3.1 2 2.4 -5.2 -.3 -3.8 2.4 .5 -3.6 -3 -1.6 4.1 -1.2Z', '#d08b41', '#78513c', 1);
  // A stack of drawers with a lower, pull-out pencil tray.
  rect(382, 67, 73, 52, darkWood); rect(386, 71, 65, 46, wood);
  rect(379, 63, 79, 6, '#a4745f'); rect(389, 119, 5, 6, darkWood); rect(445, 119, 5, 6, darkWood);
  rect(387, 73, 63, 16, '#c68e6c'); rect(411, 78, 13, 3, '#655963');
  rect(390, 54, 28, 5, '#697b94'); rect(389, 59, 30, 4, '#9e6c6a');
  const open = far && step >= 3;
  if (open) shape('M387 91h63l7 8h-75Z', '#654b44', darkWood, 1);
  rect(open ? 381 : 387, open ? 100 : 92, open ? 77 : 63, 17, '#d5a07a');
  rect(411, open ? 104 : 97, 13, 3, '#655963');
  // A yellow pencil is unmistakable on the desk. In the room next door it is inside the drawer.
  if (!far && step === 0) {
    shape('M137 75l20 -5 1 3 -20 5Z', '#f4bb4c', '#946542', 1);
    shape('M137 75l-5 3 6 0Z', '#705c52');
    shape('M155 70.5l3 -.7 1 3 -3 .7Z', '#da8f8b');
  }
}

export default function PencilGame() {
  const canvas = useRef(null);
  const [place, setPlace] = useState('desk');
  const [requested, setRequested] = useState(0);
  const [arrived, setArrived] = useState(0);
  const [tried, setTried] = useState({});
  const far = place === 'drawer', route = routes[place], last = route.length - 1;
  const destination = Math.min(requested, arrived + 1);
  const walking = destination > arrived;
  const finished = arrived === last;
  // Lift the hand beside the book so the new star can be seen.
  const [x, y] = finished ? [20, 48] : destination === last ? [15, 51] : route[destination];
  useLayoutEffect(() => {
    if (!walking) return;
    function arrive() {
      setArrived(destination);
      if (destination === last) setTried(previous => ({ ...previous, [place]: true }));
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      arrive();
      return;
    }
    const timer = setTimeout(arrive, travelMs);
    return () => clearTimeout(timer);
  }, [walking, destination, last, place]);
  useLayoutEffect(() => { drawRoom(canvas.current, far, arrived, finished); }, [far, arrived, finished]);
  function start(id) {
    setPlace(id);
    setRequested(0);
    setArrived(0);
  }
  function next() {
    if (finished) start(place);
    else setRequested(count => Math.min(count + 1, last));
  }
  const allStepsQueued = requested === last && !finished;
  const action = finished ? 'دوباره برو' : allStepsQueued ? 'کمی صبر کن' : 'قدم بعدی';
  const journey = destination === last ? 'مداد در راه برگشت به دفتر است.' : 'دستت به طرف مداد می‌رود.';
  return <StoryGame name="pencil" title="مدادت کجا مانده؟"
    prompt="یک مداد انتخاب کن. «قدم بعدی» را بزن تا مداد را به دفتر برسانی و یک ستاره بکشی. کدام مداد زودتر به دفتر می‌رسد؟">
    <div className="pencil-room" style={{ '--pencil-travel': `${travelMs}ms` }} aria-hidden="true">
      <canvas width="1000" height="290" ref={canvas} />
      <span key={place} className="pencil-hand" style={{ left: `${x}%`, top: `${y}%` }}>
        <Hand />{arrived >= last - 1 && <i />}
      </span>
    </div>
    <div className="story-actions pencil-actions">
      {Object.entries({ desk: 'مداد روی میز', drawer: 'مداد توی کشو' }).map(([id, label]) =>
        <button key={id} type="button" aria-pressed={place === id} onClick={() => start(id)}>
          {label}{tried[id] && <small>{fa(routes[id].length - 1)} حرکت</small>}
        </button>)}
      <button type="button" className="pencil-next" aria-disabled={allStepsQueued} onClick={next}>
        {finished ? <RotateCcw size={16} /> : <Footprints size={16} />}{action}
      </button>
    </div>
    <output>قدم {fa(destination)} · {walking ? journey : messages[place][arrived]}{finished && tried.desk && tried.drawer && ' مدادِ روی میز دو حرکت زودتر رسید.'}</output>
  </StoryGame>;
}
