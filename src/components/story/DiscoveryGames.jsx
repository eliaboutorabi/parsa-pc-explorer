import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Clock3, Mail, PackageOpen, RotateCcw, Send } from 'lucide-react';
import { fa, StoryGame } from './StoryGame';

export { default as MouseGame } from './MouseGame';

const packetOrder = [2, 0, 3, 1];
const portraitPreview = './illustrations/previews/parsa-and-robot-512.webp';

function packetPosition(piece) {
  return (piece % 2 ? '100%' : '0%') + ' ' + (piece > 1 ? '100%' : '0%');
}

function PacketOrder({ label, pieces }) {
  return <div className="packet-order">
    <span>{label}</span>
    {pieces.length ? <ol aria-label={label}>{pieces.map(piece => <li key={piece}>{fa(piece + 1)}</li>)}</ol> : <span>هنوز هیچ‌کدام</span>}
  </div>;
}

export function EnvelopeGame() {
  const [mail, setMail] = useState(null);
  const firstPacket = useRef(null);
  const packButton = useRef(null);
  const tray = useRef(null);
  const releaseButton = useRef(null);
  const nextPacketIndex = useRef(null);
  const packed = mail !== null;
  const count = mail?.arrived.length || 0;
  const finished = count === packetOrder.length;
  const lastPiece = mail?.arrived.at(-1);
  const held = mail?.held;
  const waiting = held != null;

  useEffect(() => {
    if (packed) firstPacket.current?.focus({ preventScroll: true });
  }, [packed]);
  useEffect(() => {
    if (finished) {
      packButton.current?.focus({ preventScroll: true });
    } else if (nextPacketIndex.current !== null) {
      const buttons = Array.from(tray.current?.querySelectorAll('button') ?? []);
      const start = nextPacketIndex.current;
      const next = [...buttons.slice(start), ...buttons.slice(0, start)]
        .find(button => button.getAttribute('aria-disabled') === 'false');
      (next ?? releaseButton.current)?.focus();
    }
    nextPacketIndex.current = null;
  }, [mail?.sent, finished, waiting]);

  function send(piece, event) {
    if (!mail || mail.sent.includes(piece)) return;
    if (event.detail === 0) nextPacketIndex.current = packetOrder.indexOf(piece) + 1;
    setMail(current => {
      if (!current || current.sent.includes(piece)) return current;
      const sent = [...current.sent, piece];
      if (current.holdNext) return { ...current, sent, holdNext: false, held: piece };
      return { ...current, sent, arrived: [...current.arrived, piece] };
    });
  }
  function release() {
    nextPacketIndex.current = 0;
    setMail(current => current?.held != null
      ? { ...current, held: null, arrived: [...current.arrived, current.held] } : current);
  }

  let feedback = 'دوست پارسا هنوز منتظر عکس است.';
  if (finished) feedback = 'عکس کامل شد! شماره‌ی هر پاکت به دوست پارسا گفت تکه را در کدام خانه بگذارد.';
  else if (waiting && mail.sent.length === packetOrder.length) feedback = `${fa(count)} تکه رسیده است. پاکت ${fa(held + 1)} هنوز در راه است. آن را به مقصد برسان تا عکس کامل شود.`;
  else if (waiting && mail.sent.at(-1) === held) feedback = `پاکت ${fa(held + 1)} راه افتاد و هنوز نرسیده. یک پاکت دیگر بفرست و ببین کدام زودتر می‌رسد.`;
  else if (count) feedback = `پاکت ${fa(lastPiece + 1)} در خانه‌ی ${fa(lastPiece + 1)} نشست. ${fa(count)} از ۴ تکه رسیده است.`;
  else if (packed) feedback = 'حالا یکی از چهار پاکت را بفرست.';

  return (
    <StoryGame name="envelopes" title="عکس را با چهار پاکت بفرست" searchAliases="بسته‌های عکس|تکه‌های عکس|پاکت‌های عکس|ترتیب بسته‌ها|photo packets"
      prompt="عکس پارسا را چهار تکه کن. برای آزمایش، یک پاکت را در راه نگه دار و بعد پاکت دیگری بفرست. کدام زودتر به دست دوستش می‌رسد؟">
      {packed && <div className="packet-delay-controls">
        {waiting ? <button ref={releaseButton} type="button" className="packet-release" onClick={release}>
          <Send size={15} aria-hidden="true" />پاکت {fa(held + 1)} را به مقصد برسان
        </button> : !finished && <label><input type="checkbox" checked={mail.holdNext}
          onChange={event => { const checked = event.target.checked; setMail(current => ({ ...current, holdNext: checked })); }} />
          پاکت بعدی در راه بماند</label>}
      </div>}
      <div className="story-post">
        <div className="packet-station">
          <h5><Send size={17} aria-hidden="true" /> پیش پارسا</h5>
          {packed ? <div className="packet-tray" ref={tray}>
            {packetOrder.map((piece, i) => {
              const sent = mail.sent.includes(piece), arrived = mail.arrived.includes(piece);
              return <button key={piece} type="button" ref={i === 0 ? firstPacket : undefined}
                className="packet-envelope" data-waiting={sent && !arrived} aria-disabled={sent} tabIndex={sent ? -1 : 0}
                aria-label={'پاکت ' + fa(piece + 1) + (arrived ? ' رسید' : sent ? ' در راه' : ' را بفرست')}
                onClick={event => send(piece, event)}>
                <span className="packet-stamp" aria-hidden="true" style={{ backgroundImage: `url(${portraitPreview})`, backgroundPosition: packetPosition(piece) }} />
                {arrived ? <Check size={18} aria-hidden="true" /> : sent ? <Clock3 size={18} aria-hidden="true" /> : <Mail size={18} aria-hidden="true" />}
                <span>پاکت {fa(piece + 1)}</span>
              </button>;
            })}
          </div> : <img className="packet-source" src={portraitPreview} alt="عکس کامل پارسا پشت کامپیوتر" loading="lazy" width="512" height="560" />}
        </div>
        <div className="packet-route" aria-hidden="true">
          <ArrowLeft size={22} />
          {(waiting || count > 0) && <span data-waiting={waiting} key={waiting ? 'held' : lastPiece}>{fa((waiting ? held : lastPiece) + 1)}</span>}
        </div>
        <div className="packet-station">
          <h5><PackageOpen size={17} aria-hidden="true" /> پیش دوستش</h5>
          <div className="story-post-picture" dir="ltr" role="img"
            aria-label={finished ? 'عکس کامل به دوست پارسا رسید' : fa(count) + ' تکه از چهار تکه رسیده'}>
            {[0, 1, 2, 3].map(piece => (
              <span key={piece} className={mail?.arrived.includes(piece) ? 'revealed' : ''}
                style={mail?.arrived.includes(piece) ? { backgroundImage: `url(${portraitPreview})`, backgroundPosition: packetPosition(piece) } : undefined}>
                {!mail?.arrived.includes(piece) && fa(piece + 1)}
              </span>
            ))}
          </div>
        </div>
      </div>
      {packed && <div className="packet-orders">
        <PacketOrder label="ترتیب فرستادن" pieces={mail.sent} />
        <PacketOrder label="ترتیب رسیدن" pieces={mail.arrived} />
      </div>}
      <div className="packet-footer">
        <button ref={packButton} type="button" onClick={() => setMail(packed ? null : { sent: [], arrived: [], held: null, holdNext: false })}>
          {packed ? <RotateCcw size={16} aria-hidden="true" /> : <Mail size={16} aria-hidden="true" />}
          {packed ? 'از اول بازی کن' : 'عکس را چهار تکه کن'}
        </button>
        <output>{feedback}</output>
      </div>
    </StoryGame>
  );
}

export { default as PainterGame } from './PainterGame';

export { default as SoundDetective } from './SoundDetective';
