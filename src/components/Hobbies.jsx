import React from 'react';
import { useState } from 'react';

const MOMENTS = [
  {
    type: 'story',
    id: 'kitchen',
    layout: 'personal-story--wide personal-story--kitchen',
    eyebrow: 'IN THE KITCHEN',
    title: 'Croissants and South Asian cooking',
    body: 'Croissants are one of the things I bake particularly well. I also love cooking across South Asian cuisines.',
  },
  {
    type: 'photo',
    id: 'branches',
    src: '/assets/photos/branches.jpg',
    label: 'Bare branches against a winter sky',
    location: 'New Jersey',
  },
  {
    type: 'story',
    id: 'gymnastics',
    eyebrow: 'ARTISTIC GYMNASTICS',
    title: 'A big part of growing up',
    body: 'I trained in artistic gymnastics at the national level. The sport still has a special place in my life.',
  },
  {
    type: 'story',
    id: 'south-asian-cooking',
    eyebrow: 'COOKING',
    title: 'Cook by feel',
    body: 'I’m a natural cook, and South Asian cuisines are where I most love to explore and experiment.',
  },
  {
    type: 'photo',
    id: 'park',
    src: '/assets/photos/park-reflection.jpg',
    label: 'Autumn colors reflected in a pond',
    location: 'New Jersey',
  },
  {
    type: 'story',
    id: 'swimming',
    eyebrow: 'SWIMMING',
    title: 'Backstroke and freestyle',
    body: 'I competed at state level in the 200m backstroke and 800m freestyle.',
  },
  {
    type: 'photo',
    id: 'beach',
    src: '/assets/photos/beach-pier.jpg',
    label: 'A quiet morning at the shore',
    location: 'New Jersey shore',
  },
  {
    type: 'story',
    id: 'table-tennis',
    eyebrow: 'TABLE TENNIS',
    title: 'Still love a quick game',
    body: 'I also played table tennis at state level. It is a sport I still enjoy.',
  },
  {
    type: 'photo',
    id: 'forest',
    src: '/assets/photos/forest-overlook.jpg',
    label: 'A ridge line in the New Jersey Highlands',
    location: 'New Jersey Highlands',
  },
  {
    type: 'photo',
    id: 'night-sky',
    src: '/assets/photos/night-sky.jpg',
    label: 'A long exposure of the night sky',
    location: 'New Jersey',
  },
];

function Hobbies() {
  const [lightbox, setLightbox] = useState(null);

  return (
    <section id="personal" className="personal-section">
      <header className="section-head">
        <span className="eyebrow">BEYOND WORK · THE PERSONAL SIDE</span>
        <h2 className="section-title">The rest of the picture.</h2>
        <p className="section-lede">
          Cooking, sport, and the places I like to stop and look. They all belong in the same story.
        </p>
      </header>

      <div className="personal-mosaic">
        {MOMENTS.map((item) => item.type === 'photo' ? (
          <button
            key={item.id}
            type="button"
            className={`personal-image ${item.layout || ''}`}
            onClick={() => setLightbox(item)}
            aria-label={`Expand photo: ${item.label}`}
          >
            <img src={item.src} alt={item.label} />
            <span className="personal-image-caption">
              <span>{item.label}</span>
              <span>{item.location}</span>
            </span>
          </button>
        ) : (
          <article key={item.id} className={`personal-story ${item.layout || ''}`}>
            <span className="eyebrow">{item.eyebrow}</span>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </article>
        ))}
      </div>

      {lightbox && (
        <div className="recipe-modal-overlay" onClick={() => setLightbox(null)}>
          <div
            className="photo-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={lightbox.label}
            onClick={(event) => event.stopPropagation()}
          >
            <button className="recipe-modal-close" aria-label="Close photo" onClick={() => setLightbox(null)}>✕</button>
            <img src={lightbox.src} alt={lightbox.label} className="photo-lightbox-img" />
            <div className="personal-lightbox-caption">
              <span className="eyebrow">{lightbox.location}</span>
              <p>{lightbox.label}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export { Hobbies };
