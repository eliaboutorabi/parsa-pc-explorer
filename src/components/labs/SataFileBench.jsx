import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, Cable, FileImage, FolderOpen, Monitor, PlugZap, X } from 'lucide-react';
import ExpandableImage from '../ExpandableImage';
import photos from '../../data/partPhotos.json';
import SketchPicture from '../story/SketchPicture';
import { readDrawing } from '../story/drawingFile';
import './sataFileBench.css';

const ports = [
  { id: 'power', label: 'برق', size: 'پهن · ۱۵ تیغه', Icon: PlugZap },
  { id: 'data', label: 'داده', size: 'باریک · ۷ تیغه', Icon: Cable },
];
const photo = photos['ssd-connectors'];

export default function SataFileBench({ mains, restoreMains }) {
  const [attached, setAttached] = useState({ power: true, data: false });
  const [opened, setOpened] = useState(null);
  const [message, setMessage] = useState('');
  const previousMains = useRef(mains);
  useLayoutEffect(() => {
    if (previousMains.current === mains) return;
    previousMains.current = mains;
    if (!mains) setOpened(null);
    setMessage(mains ? 'برق کامپیوتر برگشت. نقاشی را دوباره از روی اس‌اس‌دی بخوان.' : 'برقِ کل کامپیوتر قطع شد. رَم خالی شد. فایل روی اس‌اس‌دی هنوز هست.');
  }, [mains]);

  function togglePort(id) {
    const adding = !attached[id];
    setAttached(previous => ({ ...previous, [id]: !previous[id] }));
    if (!mains) return;
    if (opened && !adding) {
      setMessage('سیم اس‌اس‌دی جدا شد. نقاشیِ باز هنوز در رَم است. آن را ببند و دوباره بخوان.');
    } else {
      const wire = id === 'power' ? 'سیم پهنِ برق' : 'سیم باریکِ داده';
      setMessage(wire + (adding ? ' وصل شد.' : ' جدا شد.') + ' حالا «نقاشی را بخوان» را امتحان کن.');
    }
  }
  function read() {
    if (!mains) return;
    if (!attached.power) {
      setMessage('اس‌اس‌دی برق ندارد تا فایل را بخواند. سیمِ پهن را وصل کن.' + (opened ? ' نقاشیِ قبلی هنوز در رَم است.' : ''));
    } else if (!attached.data) {
      setMessage('اس‌اس‌دی روشن است، ولی برای فرستادن نقاشی به مادربرد، سیمِ باریکِ داده را لازم دارد.' + (opened ? ' نسخه‌ی قبلی در رَم مانده است.' : ''));
    } else {
      setOpened(readDrawing());
      setMessage('نقاشی از اس‌اس‌دی، با سیمِ باریک به مادربرد رسید. حالا یک نسخه در رَم باز است.');
    }
  }

  return <section id="sata-file" className="sata-file" aria-labelledby="sata-file-title" data-book-terms="SATA اس اس دی حافظه ذخیره انتقال فایل برق ساتا دیتا" data-book-aliases="دو سیم اس‌اس‌دی|سیم باریک داده|سیم پهن برق ساتا|خواندن نقاشی با کابل ساتا">
    <h3 id="sata-file-title">برای باز کردن نقاشی کدام سیم‌ها لازم‌اند؟</h3>
    <p>این همان فایلِ نقاشیِ فصل شش است. در عکس، دو جای سیم را ببین. یکی برق می‌آورد و دیگری نقاشی را می‌برد. اول تنها با سیم پهن امتحان کن. بعد سیم باریک را هم وصل کن و نقاشی را بخوان.</p>
    <div className="sata-workbench">
      <div className="sata-drive">
        <ExpandableImage src="./photos/ssd-connectors.webp" fullSrc={`./photos/${photo.large}`} alt={photo.name} label={photo.name}
          caption={photo.caption} credit={photo} width={photo.width} height={photo.height} />
        <div className="sata-plugs" role="group" aria-label="دو سیمِ اس‌اس‌دی">
          {ports.map(({ id, label, size, Icon }) => <button key={id} type="button" aria-pressed={attached[id]}
            aria-label={`سیم ${label}، ${size}`} onClick={() => togglePort(id)}>
            <Icon size={17} aria-hidden="true" /><strong>{label} <small>{attached[id] ? 'وصل' : 'جدا'}</small></strong><span>{size}</span>
          </button>)}
        </div>
      </div>
      <ArrowLeft className="sata-flow-arrow" data-ready={mains && attached.power && attached.data} size={23} aria-hidden="true" />
      <div className="sata-readout">
        <h4><Monitor size={17} aria-hidden="true" />نقاشیِ باز در رَم</h4>
        {opened ? <SketchPicture {...opened} /> : <div className="sata-blank"><FileImage size={25} aria-hidden="true" /><span>{mains ? 'هنوز نقاشی باز نیست' : 'کامپیوتر خاموش است'}</span></div>}
      </div>
    </div>
    <div className="sata-file-actions">
      {mains ? <button type="button" onClick={read}><FolderOpen size={16} aria-hidden="true" />نقاشی را بخوان</button> :
        <button type="button" onClick={restoreMains}><PlugZap size={16} aria-hidden="true" />سیم پریز را وصل کن</button>}
      <button type="button" aria-disabled={!opened} onClick={() => { if (opened) { setOpened(null); setMessage('نقاشیِ باز در رَم بسته شد. فایلِ اس‌اس‌دی هنوز سر جایش است.'); } }}>
        <X size={15} aria-hidden="true" />بستن نقاشی
      </button>
    </div>
    <p role="status" className="sata-message">{message || 'در شروع، برق وصل است و سیم داده جداست. «نقاشی را بخوان» را بزن.'}</p>
  </section>;
}
