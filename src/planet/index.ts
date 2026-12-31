import { createScroll, finder } from './scroll';
import { startStars } from './stars';

/** Shows a picture of the planet right away, and swaps it for the real one when that is ready. */
export const mountPlanet = (
  root: HTMLElement,
  /** You're at the planet, or you've left it again. */
  onArrive: (arrived: boolean) => void
) => {
  const stopped = new AbortController();
  const { signal } = stopped;
  const scroll = createScroll(root);
  scroll.measure();
  addEventListener('resize', scroll.measure, { signal });
  startStars(
    finder(root)<HTMLCanvasElement>('stars'),
    signal,
    // the sky of an island is in front of them
    () =>
      root.classList.contains('city') &&
      !root.classList.contains('air')
  );

  const load = async () => {
    const { startPlanet } = await import('./app');
    // building the world and drawing it are both big jobs, so the page gets a moment in between
    await new Promise((done) => setTimeout(done, 30));
    if (signal.aborted) return;
    startPlanet(root, scroll, signal, onArrive);
    root.classList.add('ready');
  };
  // the keycap letters are drawn with the pixel font, so it has to be there before the world is built
  const font = Promise.race([
    document.fonts.load("30px 'Jersey 25'", 'Aéع✦✓'),
    new Promise((done) => setTimeout(done, 2500)),
  ]);
  font.then(load).catch((error) => {
    if (signal.aborted) return;
    // without the planet this is still a normal page: the picture stays and the last section goes
    console.error('The planet could not be drawn.', error);
    root.classList.add('flat');
    scroll.measure();
  });

  return () => {
    stopped.abort();
    scroll.stop();
    root.classList.remove('ready', 'flat');
  };
};
