import React from 'react';
import ExpandableImage from './ExpandableImage';
import photos from '../data/partPhotos.json';
import './partPhotos.css';

export default function PartPhotos({ items }) {
  return (
    <div className="part-photos">
      {items.map((id) => {
        const photo = photos[id];
        return (
          <ExpandableImage
            key={id}
            src={`./photos/${id}.webp`}
            fullSrc={photo.large ? `./photos/${photo.large}` : undefined}
            alt={photo.name}
            caption={photo.caption}
            label={photo.name}
            credit={photo}
            width={photo.width}
            height={photo.height}
          />
        );
      })}
    </div>
  );
}
