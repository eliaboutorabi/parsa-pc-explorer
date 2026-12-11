import React, { useState } from 'react';
import { PartPhoto } from '../PartPhotos';
import photoInfo from '../../data/partPhotos.json';
import './casePhotoClues.css';

export default function CasePhotoClues({ caseId, photos }) {
  const storageKey = `parsa.detective-photo.${caseId}`;
  const [index, setIndex] = useState(() => {
    try {
      const saved = sessionStorage.getItem(storageKey);
      return Math.max(0, photos.findIndex(photo => photo.id === saved));
    } catch {
      return 0;
    }
  });
  const photo = photos[index];
  const { width, height } = photoInfo[photo.id];
  const evidenceId = `${caseId}-photo-evidence`;

  function selectPhoto(next) {
    setIndex(next);
    try { sessionStorage.setItem(storageKey, photos[next].id); }
    catch { /* The photo still opens when browser storage is unavailable. */ }
  }

  function selectNeighbor(event, i) {
    const directions = {
      ArrowLeft: i + 1, ArrowDown: i + 1, ArrowRight: i - 1, ArrowUp: i - 1,
      Home: 0, End: photos.length - 1,
    };
    if (!(event.key in directions)) return;
    event.preventDefault();
    const next = (directions[event.key] + photos.length) % photos.length;
    selectPhoto(next);
    event.currentTarget.parentElement.children[next].focus();
  }

  return <div className="case-photo-clues" data-panoramic={width > height * 2.25 || undefined}>
    {photos.length > 1 && <div className="case-photo-controls" role="radiogroup" aria-label="انتخاب عکس سرنخ">
      {photos.map(({ id, label }, i) => <button key={id} type="button" role="radio"
        aria-checked={index === i} aria-controls={evidenceId} tabIndex={index === i ? 0 : -1}
        onKeyDown={event => selectNeighbor(event, i)} onClick={() => selectPhoto(i)}>{label}</button>)}
    </div>}
    <div className="part-photos" id={evidenceId}>
      <PartPhoto key={photo.id} id={photo.id} caption={photo.caption} />
    </div>
  </div>;
}
