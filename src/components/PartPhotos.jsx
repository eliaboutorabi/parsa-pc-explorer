import React from 'react';
import ExpandableImage from './ExpandableImage';
import photos from '../data/partPhotos.json';
import './partPhotos.css';

export function PartPhoto({ id, caption }) {
  const photo = photos[id];
  return <ExpandableImage
    src={`./photos/${id}.webp`}
    fullSrc={photo.large ? `./photos/${photo.large}` : undefined}
    alt={photo.name}
    caption={caption ?? photo.caption}
    label={photo.name}
    credit={photo}
    width={photo.width}
    height={photo.height}
  />;
}

export default function PartPhotos({ items, compare = false }) {
  return <div className={compare ? 'part-photos compare-photos' : 'part-photos'}>{items.map(id => <PartPhoto key={id} id={id} />)}</div>;
}
