import React, { useEffect, useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ArrowLeft, Award, BookOpen, Box, Gamepad2, Search, X } from 'lucide-react';
import { CHAPTERS, GLOSSARY_SEARCH_ITEMS, MISSIONS } from '../data/courseMeta';
import { messageRouteAnchor, messageRoutes } from '../data/messageRoutes';
import './bookSearch.css';

const details = {
  'g-input': 'jump-input',
  'g-processing': 'jump-processing',
  'g-output': 'jump-output',
  'g-binary': 'binary-paint',
  'g-transistor': 'transistor-photos',
  'g-motherboard': 'activity-motherboard',
  'g-cpu': 'activity-cpu',
  'g-cooler': 'activity-cooler',
  'g-ram': 'activity-ram',
  'g-ssd': 'activity-ssd',
  'g-gpu': 'activity-gpu',
  'g-psu': 'activity-psu',
  'g-ports': 'activity-rear-ports',
  'g-sound': 'parsa-sound-picture',
  'g-internet': 'message-routes',
};

function normalize(value) {
  return value.normalize('NFKC').toLowerCase()
    .replace(/[\u064b-\u065f\u0670\u0640]/g, '')
    .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/ۀ/g, 'ه').replace(/[أإٱ]/g, 'ا')
    .replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

const glossary = GLOSSARY_SEARCH_ITEMS.map(item => ({
  id: item.id,
  chapterId: item.chapterId,
  title: item.term.split(' (')[0],
  target: details[item.id],
  terms: item.term + ' ' + item.keywords,
  description: item.summary,
}));

const modelAliases = {
  'activity-hero-explode': ['کیس', 'داخل کیس', 'فن کیس', 'فن‌های کیس', 'چراغ فن', 'چراغ فن کیس', 'case fans', 'RGB'],
  'activity-grid-10': ['میز قطعه‌ها', '۱۰ قطعه', 'ده قطعه'],
  'activity-cpu': ['CPU', 'سی پی یو', 'سیپیو'],
  'activity-cooler': ['خنک‌کننده', 'کولر پردازنده'],
  'activity-ram': ['رم', 'RAM'],
  'activity-ssd': ['SSD'],
  'activity-gpu': ['GPU', 'جی پی یو'],
  'activity-psu': ['PSU', 'پی اس یو', 'منبع تغذیه'],
  'activity-cables': ['سیم‌های کیس', 'کابل‌های داخل کیس'],
};

function indexGlossaryAndModels() {
  const items = new Map(glossary.map(item => [item.target || item.id, item]));
  for (const card of document.querySelectorAll('[data-book-model][id]')) {
    // A glossary term and its interactive model share one result and destination.
    const existing = items.get(card.id);
    items.set(card.id, {
      ...existing,
      id: existing?.id || card.id,
      target: card.id,
      chapterId: card.closest('.pw-chapter').id,
      title: card.dataset.bookModel,
      model: true,
      aliases: [existing?.title, ...(modelAliases[card.id] || [])].filter(Boolean),
      terms: [existing?.terms, card.querySelector('.pw-3d-badge')?.textContent, 'مدل سه بعدی 3D'].filter(Boolean).join(' '),
    });
  }
  return Array.from(items.values(), indexItem);
}

function indexItem(item) {
  const aliases = (item.aliases || []).map(normalize).filter(Boolean);
  return {
    ...item,
    chapter: CHAPTERS.find(ch => ch.id === item.chapterId).partLabel,
    name: normalize(item.title),
    terms: normalize([item.terms, ...aliases].join(' ')),
    exact: [normalize(item.title), ...aliases].map(value => value.replaceAll(' ', '')),
    description: normalize(item.description || ''),
  };
}

function indexActivities() {
  const nodes = document.querySelectorAll('.story-game[id], .bunny-game[id], .bunny-insert[id], .pw-lab[id], [data-book-terms][id], .pw-subsection > h3[id]');
  return Array.from(nodes, node => {
    const heading = node.matches('h3') ? node : node.querySelector('.bunny-launcher, h3, h4');
    const title = node.dataset.bookTitle || heading?.textContent.trim();
    const chapter = node.closest('.pw-chapter');
    if (!title || !chapter || MISSIONS.some(mission => mission.id === node.id)) return null;
    const game = !node.matches('h3');
    const aliases = (node.dataset.bookAliases || '').split('|');
    if (heading && node.dataset.bookTitle) aliases.push(heading.textContent.trim());
    const reveal = node.closest('[data-book-reveal]');
    const printedLabel = reveal?.querySelector(':scope > summary')?.textContent.trim();
    if (printedLabel) aliases.push(printedLabel);
    return indexItem({
      id: 'activity-' + node.id,
      chapterId: chapter.id,
      target: node.id,
      revealIn: reveal?.dataset.bookReveal,
      title,
      game,
      aliases,
      terms: [game && 'بازی آزمایش کارگاه', node.dataset.bookTerms, node.id.replace(/-/g, ' ')].filter(Boolean).join(' '),
      description: node.querySelector('.story-prompt, .bunny-intro p')?.textContent,
    });
  }).filter(Boolean);
}

const numberWords = [
  [], ['یک', 'یکم', 'اول', 'نخست'], ['دو', 'دوم'], ['سه', 'سوم'], ['چهار', 'چهارم'],
  ['پنج', 'پنجم'], ['شش', 'ششم'], ['هفت', 'هفتم'], ['هشت', 'هشتم'], ['نه', 'نهم'], ['ده', 'دهم'],
];

function numberedAliases(label, english, number) {
  const numerals = [String(number), String(number).padStart(2, '0')];
  return [
    ...numerals.flatMap(n => [label + ' ' + n, english + ' ' + n]),
    ...(numberWords[number] || []).map(word => label + ' ' + word),
  ];
}

function indexChapters() {
  return CHAPTERS.map(chapter => {
    const heading = document.getElementById(chapter.id)?.querySelector('.pw-hero-title, .pw-chapter-title');
    const number = Number(normalize(chapter.num));
    const labels = number
      ? [String(number), ...numberedAliases('فصل', 'chapter', number)]
      : ['جلد', 'جلد کتاب', 'صفحه اول', 'روی جلد', 'book cover'];
    return indexItem({
      id: chapter.id, chapterId: chapter.id,
      title: heading?.textContent.trim() || chapter.navLabel,
      terms: chapter.partLabel, aliases: [chapter.navLabel, ...labels],
    });
  });
}

const missionLabels = {
  'mission-binary-lock': ['قفل رمزی کارگاه', 'قفل دودویی', 'رمز قفل', 'قفل بایت', 'binary lock'],
  'mission-logic-alarm': ['دزدگیر کارگاه را بساز', 'دزدگیر هوشمند', 'مدار دزدگیر', 'دو کلید را امتحان کن. چراغ کی روشن می‌شود؟', 'logic alarm'],
  'mission-thermal-rescue': ['چالش خنک‌کردن بازی', 'چالش ۹۹ درجه', 'خنک کردن پردازنده', 'thermal rescue'],
  'mission-cable-workbench': ['کابل‌کشی پشت کیس', 'یک سیم بردار و جای آن را پیدا کن', 'پشت کیس', 'اتصال کابل', 'cable workbench'],
  'mission-doctor-pc': ['پرونده‌های کارآگاه پارسا', 'تعمیر کامپیوتر', 'تشخیص عیب', 'عیب‌یابی', 'doctor pc', 'detective repair'],
};

const entries = [
  ...MISSIONS.map((mission, index) => {
    const [title, ...aliases] = missionLabels[mission.id] || [mission.shortTitle];
    // Keep a chapter's own title as its direct shortcut when it also names a badge.
    const badgeAliases = CHAPTERS.some(chapter => chapter.navLabel === mission.badgeTitle) ? [] : [mission.badgeTitle];
    return {
      id: mission.id, target: mission.id, chapterId: mission.chapterId, game: true, title,
      missionNumber: (index + 1).toLocaleString('fa-IR'),
      terms: mission.badgeTitle,
      aliases: [mission.shortTitle, mission.title, ...badgeAliases, 'مأموریت ' + mission.badgeTitle, ...aliases,
        ...numberedAliases('مأموریت', 'mission', index + 1)],
    };
  }),
  {
    id: 'doctor-certificate', target: 'doctor-certificate', chapterId: 'part-10',
    title: 'کارنامه‌ی کارگاه پارسا',
    aliases: ['کارنامه', 'کارنامه پارسا', 'گواهی', 'گواهینامه', 'گواهی پایان کتاب',
      'گواهی مهندس ارشد سخت‌افزار', 'نشان', 'نشان‌ها', 'نشان‌های من', 'نشان‌هایم', 'نشان‌های پارسا',
      'پنج نشان', 'پنج مأموریت کارگاه', 'ماموریت‌های من', 'certificate', 'report card'],
  },
  ...MISSIONS.map((mission, index) => ({
    id: 'badge-' + mission.id, target: 'badge-' + mission.id, chapterId: 'part-10',
    title: 'نشان ' + mission.badgeTitle, badge: true,
    aliases: numberedAliases('نشان', 'badge', index + 1),
  })),
  ...messageRoutes.map(route => ({
    id: messageRouteAnchor(route.id), target: messageRouteAnchor(route.id),
    chapterId: 'part-9', title: route.name, terms: route.terms, game: true,
    revealIn: 'message-routes',
  })),
].map(indexItem);
const suggestions = ['g-transistor', 'part-1', 'g-cpu', 'g-internet'];

function containsToken(field, token) {
  if (/^\d+$/.test(token)) return field.split(/\D+/).includes(token);
  return field.includes(token);
}

function matches(query, activities) {
  const q = normalize(query);
  const all = [...entries, ...activities];
  if (!q) return suggestions.map(id => all.find(item => item.id === id)).filter(Boolean);
  const compact = q.replaceAll(' ', '');
  const tokens = q.split(' ');
  return all.map(entry => {
    if (entry.exact.includes(compact)) return { entry, score: 100 + Number(entry.name === q) };
    let score = 0;
    for (const token of tokens) {
      if (containsToken(entry.name, token)) score += 6;
      else if (containsToken(entry.terms, token)) score += 3;
      else if (containsToken(entry.description, token)) score += 1;
      else return { entry, score: 0 };
    }
    if (tokens.length > 1 && (entry.name.includes(q) || entry.terms.includes(q))) score += 8;
    return { entry, score };
  }).filter(hit => hit.score > 0).sort((a, b) => b.score - a.score).map(hit => hit.entry);
}

export default function BookSearch({ onNavigate }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const [activities, setActivities] = useState([]);
  const container = useRef(null);
  const input = useRef(null);
  const trigger = useRef(null);
  const listId = useId();
  const results = matches(query, activities);
  const selected = results[index];

  function show() {
    setActivities([...indexGlossaryAndModels(), ...indexChapters(), ...indexActivities()]);
    setQuery('');
    setIndex(0);
    setOpen(true);
  }

  function dismiss() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  function choose(item) {
    setOpen(false);
    if (item.revealIn) {
      // Reveal the chosen experiment before the book navigates to its heading.
      flushSync(() => document.getElementById(item.revealIn)?.dispatchEvent(
        new CustomEvent('book-reveal', { detail: item.target }),
      ));
    }
    onNavigate(item.chapterId, item.target);
  }

  useEffect(() => {
    function shortcut(event) {
      // The K key types «ن» with the Persian layout.
      const searchKey = event.key.toLowerCase() === 'k' || event.code === 'KeyK';
      if (!searchKey || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey ||
          event.isComposing || event.defaultPrevented || document.querySelector('dialog:modal')) return;
      event.preventDefault();
      if (open) {
        input.current?.focus();
        input.current?.select();
      } else show();
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    input.current?.focus({ preventScroll: true });
    function outside(event) {
      if (!container.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open]);

  useEffect(() => {
    if (open && selected) {
      document.getElementById(listId + selected.id)?.scrollIntoView({ block: 'nearest' });
    }
  }, [open, listId, selected]);

  function handleKeys(event) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      dismiss();
    } else if (event.key === 'Enter' && selected) {
      event.preventDefault();
      choose(selected);
    } else if (results.length && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setIndex(i => (i + step + results.length) % results.length);
    }
  }

  return (
    <div className="book-search" ref={container}>
      <button type="button" ref={trigger} className="pw-hdr-btn book-search-trigger"
        aria-expanded={open} aria-controls={open ? listId + '-panel' : undefined}
        aria-label="جست‌وجو در کتاب" onClick={() => open ? dismiss() : show()}>
        <Search size={15} aria-hidden="true" />
        <span className="pw-hdr-btn-lbl">جست‌وجو</span>
        <kbd className="pw-hdr-kbd" dir="ltr">{/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K'}</kbd>
      </button>
      {open && (
        <div id={listId + '-panel'} className="book-search-panel" onKeyDown={event => {
          if (event.target !== input.current && event.key === 'Escape') dismiss();
        }}>
          <div className="book-search-field">
            <Search size={17} aria-hidden="true" />
            <input ref={input} role="combobox" type="text" autoComplete="off"
              aria-autocomplete="list" aria-controls={listId} aria-expanded={open}
              aria-activedescendant={selected ? listId + selected.id : undefined}
              aria-label="جست‌وجو در کتاب" placeholder="نام قطعه، بازی یا فصل…"
              value={query} onChange={event => { setQuery(event.target.value); setIndex(0); }}
              onKeyDown={handleKeys} />
            <button type="button" className="book-search-close" aria-label="بستن جست‌وجو" onClick={dismiss}>
              <X size={16} aria-hidden="true" />
            </button>
          </div>
          <ul id={listId} role="listbox" aria-label="پیشنهادهای جست‌وجو" className="book-search-options">
            {results.map((item, i) => (
              <li key={item.id} id={listId + item.id} role="option" aria-selected={i === index}
                onMouseDown={event => event.preventDefault()} onClick={() => choose(item)}>
                {item.badge ? <Award size={15} aria-hidden="true" />
                  : item.model ? <Box size={15} role="img" aria-label="مدل سه‌بعدی" />
                  : item.game ? <Gamepad2 size={15} aria-hidden="true" /> : <BookOpen size={15} aria-hidden="true" />}
                <span>{item.title}</span>
                <small>
                  {item.missionNumber && <span className="book-search-mission-number">مأموریت {item.missionNumber}</span>}
                  {item.badge ? 'کارنامه' : item.chapter}
                </small>
                <ArrowLeft size={14} aria-hidden="true" />
              </li>
            ))}
          </ul>
          {!results.length && <p className="book-search-empty" role="status">چیزی پیدا نشد. یک واژه مثل «ماوس» را امتحان کن.</p>}
        </div>
      )}
    </div>
  );
}
