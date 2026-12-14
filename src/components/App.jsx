import React from 'react';
import { useEffect, useState } from 'react';
import { About } from './About.jsx';
import { Contact } from './Contact.jsx';
import { Education } from './Education.jsx';
import { Hero, StatStrip } from './Hero.jsx';
import { Hobbies } from './Hobbies.jsx';
import { Problems, TrustBar } from './HomeSections.jsx';
import { Journey } from './Journey.jsx';
import { LinkedInFeed } from './LinkedInFeed.jsx';
import { LiveStrip } from './LiveStrip.jsx';
import { Newsletter } from './Newsletter.jsx';
import { ProjectModal } from './ProjectModal.jsx';
import { Scheduler } from './Scheduler.jsx';
import { Work } from './Work.jsx';
import { YouTubeFeed } from './YouTubeFeed.jsx';
import CursorGrid from './CursorGrid.jsx';

// Maps internal page id → URL hash fragment
const PAGE_TO_HASH = {
  home:      '',
  work:      'work',
  youtube:   'youtube',
  linkedin:  'mylogs',
  education: 'education',
  about:     'about',
  contact:   'contact',
  scheduler: 'scheduler',
  journey:   'journey',
  personal:  'personal',
};

// Reverse: hash fragment → internal page id
const HASH_TO_PAGE = Object.fromEntries(
  Object.entries(PAGE_TO_HASH).map(([k, v]) => [v, k])
);

function pageFromHash() {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.replace('#', '').toLowerCase();
  return HASH_TO_PAGE[hash] || 'home';
}

function App() {
  const [page, setPage] = useState('home');
  const [openProj, setOpenProj] = useState(null);

  useEffect(() => {
    setPage(pageFromHash());
  }, []);

  useEffect(() => {
    if (window.lucide) window.lucide.createIcons();
  }, [page, openProj]);

  useEffect(() => { window.scrollTo({top:0, behavior:'instant'}); }, [page]);

  // Sync back/forward + header-anchor hash clicks (e.g. /#work, /#about).
  useEffect(() => {
    const onPop = () => setPage(pageFromHash());
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('hashchange', onPop);
    };
  }, []);

  const onNav = (id) => {
    setPage(id);
    const hash = PAGE_TO_HASH[id];
    const url = hash ? '/#' + hash : '/';
    history.pushState({ page: id }, '', url);
  };

  return (
    <div>
      <CursorGrid />
      <main className="container">
        {page === 'home' && (
          <>
            <Hero onNav={onNav} />
            <Work />
            <Newsletter />
          </>
        )}
        {page === 'work'        && <Work />}
        {page === 'youtube'     && <YouTubeFeed />}
        {page === 'linkedin'    && <LinkedInFeed />}
        {page === 'education'   && <Education onOpen={setOpenProj} />}
        {page === 'about'       && <About />}
        {page === 'personal'    && <Hobbies />}
        {page === 'contact'     && <Contact />}
        {page === 'scheduler'   && <Scheduler />}
        {page === 'journey'     && <Journey />}
      </main>
      <ProjectModal p={openProj} onClose={()=>setOpenProj(null)} />
    </div>
  );
}

export { App };
export default App;
