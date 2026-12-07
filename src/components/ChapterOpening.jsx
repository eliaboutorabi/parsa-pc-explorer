import React from 'react';
import ExpandableImage from './ExpandableImage';
import './chapterOpening.css';

export default function ChapterOpening({ number, title, src, alt, caption, children }) {
  return (
    <header className="chapter-opening">
      <div className="chapter-opening-copy">
        <span className="pw-eyebrow">فصل {number}</span>
        <h2 className="pw-chapter-title">{title}</h2>
        <p className="pw-lead">{children}</p>
      </div>
      <ExpandableImage src={src} alt={alt} caption={caption} />
    </header>
  );
}
