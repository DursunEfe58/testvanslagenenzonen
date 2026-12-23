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

const corporateItem = navigation?.querySelector('.nav__corporate');
if (corporateItem) {
  const resetDropdown = () => corporateItem.classList.remove('is-dismissed');
  corporateItem.addEventListener('pointerenter', resetDropdown);
  corporateItem.addEventListener('focusin', resetDropdown);
  corporateItem.addEventListener('click', event => {
    if (event.target.closest('.corporate-dropdown a')) corporateItem.classList.add('is-dismissed');
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && corporateItem.matches(':hover, :focus-within')) {
      corporateItem.classList.add('is-dismissed');
    }
  });
}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let motionPaused = reducedMotion.matches || navigator.connection?.saveData === true;
const menu = document.getElementById('site-menu');
const films = [...document.querySelectorAll('[data-hero-film], #site-menu')].map(host => ({
  host, video: host.querySelector('video'), inView: false, autoplayBlocked: false, epoch: 0
})).filter(film => film.video);

function canPlay(film) {
  const menuOpen = menu && !menu.inert;
  const visible = film.host === menu ? menuOpen : film.inView && !menuOpen;
  return visible && !motionPaused && !document.hidden && !film.autoplayBlocked;
}

async function syncFilm(film) {
  const { host, video } = film;
  const epoch = ++film.epoch;
  if (!canPlay(film)) { video.pause(); return; }
  if (!video.getAttribute('src')) {
    video.muted = true;
    video.defaultMuted = true;
    const mobile = matchMedia('(max-width: 639px)').matches;
    video.src = (mobile && video.dataset.srcMobile) || video.dataset.src;
    video.load();
  }
  try {
    await video.play();
    // A preference/visibility change can arrive while play() is pending.
    if (film.epoch !== epoch && !canPlay(film)) video.pause();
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
  films.forEach(film => { if (film.host !== menu) filmObserver.observe(film.host); });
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

if (menu) {
  const toggle = navigation.querySelector('.menu-toggle');
  const content = document.querySelectorAll('main, footer');
  function setMenu(open) {
    navigation.classList.toggle('has-menu', open);
    toggle.setAttribute('aria-expanded', String(open));
    const labels = {
      en: { open: 'Open menu', close: 'Close menu' },
      nl: { open: 'Menu openen', close: 'Menu sluiten' },
      fr: { open: 'Ouvrir le menu', close: 'Fermer le menu' }
    };
    const menuLabels = labels[document.documentElement.lang] ?? labels.en;
    toggle.setAttribute('aria-label', open ? menuLabels.close : menuLabels.open);
    menu.inert = !open;
    content.forEach(section => { section.inert = open; });
    if (open) {
      menu.querySelectorAll('details').forEach(section => { section.open = false; });
      menu.querySelector('.site-menu__body').scrollTop = 0;
    }
    films.forEach(syncFilm);
  }
  toggle.addEventListener('click', () => setMenu(menu.inert));
  navigation.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!menu.inert && link && !['mailto:', 'tel:'].includes(link.protocol)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (menu.inert || event.key !== 'Escape') return;
    event.stopImmediatePropagation();
    setMenu(false);
    toggle.focus();
  }, true);
}

document.querySelectorAll('[data-language-switch]').forEach(languageLink => {
  const alternatePage = new URL(languageLink.href);
  const syncLanguageLink = () => {
    alternatePage.hash = location.hash;
    languageLink.href = alternatePage.href;
  };
  window.addEventListener('hashchange', syncLanguageLink);
  syncLanguageLink();
});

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
