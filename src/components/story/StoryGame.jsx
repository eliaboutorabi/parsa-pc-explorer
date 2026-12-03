import React, { useId } from 'react';
import './storyGames.css';

export const fa = (n) => n.toLocaleString('fa-IR');

export function StoryGame({ name, title, prompt, children }) {
  const id = useId();
  return (
    <section id={'play-' + name} className="story-game" data-story={name} aria-labelledby={id}>
      <h4 id={id}>{title}</h4>
      <p className="story-prompt">{prompt}</p>
      {children}
    </section>
  );
}
