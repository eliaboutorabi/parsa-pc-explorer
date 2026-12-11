import React, { useState } from 'react';
import { PartPhoto } from '../PartPhotos';
import photoInfo from '../../data/partPhotos.json';
import './casePhotoClues.css';

export default function CasePhotoClues({ photos }) {
  const [index, setIndex] = useState(0);
  const photo = photos[index];
  const { width, height } = photoInfo[photo.id];

  function selectNeighbor(event, i) {
    const directions = { ArrowLeft: i + 1, ArrowRight: i - 1, Home: 0, End: photos.length - 1 };
    if (!(event.key in directions)) return;
    event.preventDefault();
    const next = (directions[event.key] + photos.length) % photos.length;
    setIndex(next);
    event.currentTarget.parentElement.children[next].focus();
  }

  return <div className="case-photo-clues" data-panoramic={width > height * 2.25 || undefined}>
    {photos.length > 1 && <div className="case-photo-controls" role="group" aria-label="انتخاب عکس سرنخ">
      {photos.map(({ id, label }, i) => <button key={id} type="button" aria-pressed={index === i}
        onKeyDown={event => selectNeighbor(event, i)} onClick={() => setIndex(i)}>{label}</button>)}
    </div>}
    <div className="part-photos">
      <PartPhoto key={photo.id} id={photo.id} caption={photo.caption} />
    </div>
  </div>;
}
