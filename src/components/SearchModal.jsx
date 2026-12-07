import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, Search, X } from 'lucide-react';
import { CHAPTERS, GLOSSARY_SEARCH_ITEMS } from '../data/courseMeta';
import './bookSearch.css';

const details = {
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
    .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/ۀ/g, 'ه')
    .replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/\u200c/g, ' ').replace(/\s+/g, ' ').trim();
}

const glossary = GLOSSARY_SEARCH_ITEMS.map(item => ({
  id: item.id,
  chapterId: item.chapterId,
  title: item.term.split(' (')[0],
  target: details[item.id],
  terms: item.term + ' ' + item.keywords,
  description: item.summary,
}));
const entries = [
  ...glossary,
  ...CHAPTERS.map(ch => ({
    id: ch.id, chapterId: ch.id, title: ch.navLabel,
    terms: ch.partLabel, description: '',
  })),
].map(item => ({
  ...item,
  chapter: CHAPTERS.find(ch => ch.id === item.chapterId).partLabel,
  name: normalize(item.title),
  terms: normalize(item.terms),
  description: normalize(item.description),
}));
const suggestions = ['g-transistor', 'part-1', 'g-cpu', 'g-internet']
  .map(id => entries.find(item => item.id === id));

function matches(query) {
  const q = normalize(query);
  if (!q) return suggestions;
  const tokens = q.split(' ');
  return entries.map(entry => {
    let score = 0;
    for (const token of tokens) {
      if (entry.name.includes(token)) score += 6;
      else if (entry.terms.includes(token)) score += 3;
      else if (entry.description.includes(token)) score += 1;
      else return { entry, score: 0 };
    }
    if (entry.name === q) score += 12;
    return { entry, score };
  }).filter(hit => hit.score > 0).sort((a, b) => b.score - a.score).map(hit => hit.entry);
}

export default function BookSearch({ onNavigate }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const container = useRef(null);
  const input = useRef(null);
  const trigger = useRef(null);
  const listId = useId();
  const results = matches(query);
  const selected = results[index];

  function show() {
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
    const destination = document.getElementById(item.target || item.chapterId);
    if (destination && !destination.getClientRects().length) {
      // A shared single-chapter URL may hide the selected chapter.
      const url = new URL(window.location.href);
      if (item.chapterId === 'hero') url.searchParams.delete('focus');
      else url.searchParams.set('focus', item.chapterId);
      url.searchParams.delete('section');
      url.hash = destination.id;
      window.location.assign(url);
      return;
    }
    onNavigate(item.chapterId, item.target);
    if (destination) {
      destination.tabIndex = -1;
      destination.focus({ preventScroll: true });
    }
  }

  useEffect(() => {
    function shortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog:modal')) {
        event.preventDefault();
        if (open) {
          input.current?.focus();
          input.current?.select();
        } else show();
      }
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
                <BookOpen size={15} aria-hidden="true" />
                <span>{item.title}</span><small>{item.chapter}</small>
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
