import React from 'react';
import ExpandableImage from './ExpandableImage';
import photos from '../data/partPhotos.json';
import './chapterOpening.css';

export default function ChapterOpening({ number, title, src, alt, caption, photoId, children }) {
  const photo = photos[photoId];
  return (
    <header className="chapter-opening">
      <div className="chapter-opening-copy">
        <span className="pw-eyebrow">فصل {number}</span>
        <h2 className="pw-chapter-title">{title}</h2>
        <p className="pw-lead">{children}</p>
      </div>
      <ExpandableImage
        src={photo ? `./photos/${photoId}.webp` : src}
        fullSrc={photo?.large ? `./photos/${photo.large}` : undefined}
        alt={photo?.name ?? alt} caption={photo?.caption ?? caption}
        width={photo?.width} height={photo?.height} credit={photo}
      />
    </header>
  );
}
