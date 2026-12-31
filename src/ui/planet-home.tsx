import { useEffect, useRef, useState } from 'react';

import { StickyNavigation } from '@/components/layout';
import { mountPlanet } from '@/planet';

import { HomePage } from './home-page';
import styles from './planet-home.module.css';

/** The words and buttons around the planet. src/planet fills them in. */
const Controls = () => (
  <div id="ui">
    <header>
      <h2 id="title" tabIndex={-1} />
      <div id="status">
        <span id="pill">Live</span>
        <span id="state" />
      </div>
      <p id="text" />
      <a id="visit" hidden target="_blank" rel="noopener">
        Open the site
      </a>
    </header>
    <button id="planet" className="px" hidden>
      Back to space
    </button>
    <footer>
      <div id="nav">
        <button
          id="prev"
          className="px"
          aria-label="Previous island"
        />
        <p id="hint" />
        <button
          id="next"
          className="px"
          aria-label="Next island"
        />
      </div>
      <section id="card" hidden aria-live="polite">
        <p id="cardstate" />
        <h2 id="cardname" />
        <p id="cardtext" />
        <div id="cardrow">
          <button id="watch">Watch it join</button>
          <span id="cardcount" />
        </div>
        <button id="close" aria-label="Close" />
      </section>
      <div id="panel" hidden>
        <button id="play" aria-label="Play the story" />
        <div
          id="track"
          role="slider"
          tabIndex={0}
          aria-label="Timeline"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={100}
        >
          <div id="marks" />
          <div id="line">
            <i id="done" />
          </div>
          <i id="thumb" />
          <b id="live">Live</b>
        </div>
      </div>
    </footer>
  </div>
);

export const PlanetHome = () => {
  const root = useRef<HTMLDivElement>(null);
  const [arrived, setArrived] = useState(false);

  useEffect(() => {
    if (!root.current) return;
    return mountPlanet(root.current, setArrived);
  }, []);

  return (
    <>
      {/* the planet needs the room of the menu */}
      <StickyNavigation light hidden={arrived} />
      <div ref={root} className={styles.root}>
        <canvas id="stars" aria-hidden="true" />
        <HomePage />
        <div
          id="stage"
          role="img"
          aria-label="A small planet with an island for home, one for work and one for each app"
        />
        <div id="haze" />
        <div id="grab" />
        <div id="labels" />
        <Controls />
      </div>
    </>
  );
};
