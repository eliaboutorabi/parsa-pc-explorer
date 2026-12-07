import React, { useId } from 'react';
import './storyGames.css';

export const fa = (n) => n.toLocaleString('fa-IR');

export function StoryGame({ name, title, prompt, searchTitle, searchAliases, children }) {
  const id = useId();
  return (
    <section id={'play-' + name} className="story-game" data-story={name}
      data-book-title={searchTitle} data-book-aliases={searchAliases} aria-labelledby={id}>
      <h4 id={id}>{title}</h4>
      <p className="story-prompt">{prompt}</p>
      {children}
    </section>
  );
}
