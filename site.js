// Film playback follows device preferences, visibility and viewport presence.
const root = document.documentElement;
// Keep the header over the hero, then switch its surface and supplied logo together.
const navigation = document.querySelector('.nav--overlay');
if (navigation) {
  let navUpdatePending = false;
  const syncNavigation = () => {
    navigation.classList.toggle('is-scrolled', window.scrollY > 32);
    navUpdatePending = false;
  };
  window.addEventListener('scroll', () => {
    if (navUpdatePending) return;
    navUpdatePending = true;
    requestAnimationFrame(syncNavigation);
  }, { passive: true });
  window.addEventListener('pageshow', syncNavigation);
  syncNavigation();
}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let motionPaused = reducedMotion.matches || navigator.connection?.saveData === true;
const films = [...document.querySelectorAll('[data-hero-film], [data-fleet-film]')].map(host => ({
  host, video: host.querySelector('video'), inView: false, autoplayBlocked: false, epoch: 0
})).filter(film => film.video);

async function syncFilm(film) {
  const { host, video } = film;
  const epoch = ++film.epoch;
  const shouldPlay = !motionPaused && film.inView && !document.hidden && !film.autoplayBlocked;
  if (!shouldPlay) { video.pause(); return; }
  if (!video.getAttribute('src')) {
    video.muted = true;
    video.defaultMuted = true;
    const mobile = matchMedia('(max-width: 639px)').matches;
    video.src = mobile ? video.dataset.srcMobile : video.dataset.src;
    video.load();
  }
  try {
    await video.play();
    // A preference/visibility change can arrive while play() is pending.
    if (film.epoch !== epoch && (motionPaused || !film.inView || document.hidden)) video.pause();
  } catch (error) {
    if (error.name === 'NotAllowedError') film.autoplayBlocked = true;
    host.dataset.videoReady = 'false';
  }
}

function applyMotionState() {
  root.dataset.seaMotion = motionPaused ? 'paused' : 'running';
  root.dataset.pageHidden = String(document.hidden);
  films.forEach(syncFilm);
}

films.forEach(film => {
  film.video.addEventListener('playing', () => { film.host.dataset.videoReady = 'true'; });
  film.video.addEventListener('error', () => { film.host.dataset.videoReady = 'false'; });
});

if ('IntersectionObserver' in window) {
  const waveObserver = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.dataset.waveVisible = String(entry.isIntersecting);
  });
  document.querySelectorAll('[data-wave-host]').forEach(host => waveObserver.observe(host));
  const filmObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const film = films.find(item => item.host === entry.target);
      film.inView = entry.isIntersecting;
      syncFilm(film);
    }
  }, { threshold: 0.05 });
  films.forEach(film => filmObserver.observe(film.host));
} else {
  films.forEach(film => { film.inView = true; });
}

document.addEventListener('visibilitychange', applyMotionState);
function updateDevicePreference() {
  motionPaused = reducedMotion.matches || navigator.connection?.saveData === true;
  films.forEach(film => { film.autoplayBlocked = false; });
  applyMotionState();
}
reducedMotion.addEventListener('change', updateDevicePreference);
navigator.connection?.addEventListener?.('change', updateDevicePreference);
applyMotionState();

// Start each photo pair only after both local images are available.
const servicePhotoObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        entry.target.dataset.photosVisible = String(entry.isIntersecting && entry.intersectionRatio > 0);
      });
    }, { threshold: 0.01 })
  : null;
document.querySelectorAll('[data-service-photos]').forEach(media => {
  media.dataset.photosVisible = String(!servicePhotoObserver);
  servicePhotoObserver?.observe(media);
  const pictures = [...media.querySelectorAll('img')];
  const updateReady = () => {
    media.dataset.photosReady = String(pictures.length === 2 && pictures.every(picture => picture.complete && picture.naturalWidth > 0));
  };
  pictures.forEach(picture => {
    picture.addEventListener('load', updateReady);
    picture.addEventListener('error', updateReady);
  });
  updateReady();
});
