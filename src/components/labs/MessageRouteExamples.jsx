import { ArrowLeft } from 'lucide-react';
import { messageRouteAnchor } from '../../data/messageRoutes';
import photos from '../../data/partPhotos.json';
import './messageRouteExamples.css';

const examples = [
  { route: 'bluetooth', photo: 'bluetooth', name: 'بلوتوث', destination: 'تا گوشیِ کنارم' },
  { route: 'satellite', photo: 'dish', name: 'اینترنت ماهواره‌ای', destination: 'از زمین تا آسمان و دوباره به زمین' },
  { route: 'subsea', photo: 'subsea', name: 'کابل زیردریایی', destination: 'از این ساحل تا ساحل دیگر' },
];

export default function MessageRouteExamples() {
  function rememberExample(event) {
    const link = event.currentTarget;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || location.hash === link.hash) return;
    window.history.replaceState({ ...window.history.state, bookReturnTo: link.id }, '');
  }

  return <nav className="message-examples" aria-label="انتخاب راه برای فرستادن پیام">
    {examples.map(({ route, photo, name, destination }) => <a key={route} id={'try-route-' + route}
      href={'#' + messageRouteAnchor(route)} onClick={rememberExample}>
      <img src={'./photos/' + photo + '.webp'} alt="" width={photos[photo].width} height={photos[photo].height} loading="lazy" />
      <span><strong>{name}</strong><small>{destination}</small></span>
      <ArrowLeft size={17} aria-hidden="true" />
    </a>)}
  </nav>;
}
