const pages = document.querySelectorAll('.page');
const dots = document.querySelectorAll('.dot');
const scroller = document.querySelector('#pages');
const logScroll = document.querySelector('.log-scroll');

function setActivePage(id) {
  pages.forEach(p => p.classList.toggle('is-active', p.id === id));
  dots.forEach(d => d.classList.toggle('is-active', d.dataset.target === id));
}

const observer = new IntersectionObserver((entries) => {
  const visible = entries
    .filter(e => e.isIntersecting)
    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (visible) setActivePage(visible.target.id);
}, { root: scroller, threshold: [0.4, 0.6, 0.8] });

pages.forEach(p => observer.observe(p));
setActivePage('home');

const initialPage = document.getElementById(window.location.hash.slice(1));
if (initialPage?.classList.contains('page')) {
  requestAnimationFrame(() => {
    scroller.scrollTo({ top: initialPage.offsetTop, behavior: 'auto' });
    setActivePage(initialPage.id);
  });
}

dots.forEach(dot => {
  dot.addEventListener('click', () => {
    const target = document.getElementById(dot.dataset.target);
    target?.scrollIntoView({ behavior: 'smooth' });
    if (target) history.replaceState(null, '', `#${target.id}`);
  });
});

// 语言切换按钮
document.querySelector('.lang-switcher')?.addEventListener('click', toggleLanguage);

if (logScroll) {
  logScroll.addEventListener('wheel', (event) => {
    const atTop = logScroll.scrollTop <= 0;
    const atBottom = Math.ceil(logScroll.scrollTop + logScroll.clientHeight) >= logScroll.scrollHeight;
    const up = event.deltaY < 0;
    const down = event.deltaY > 0;
    if ((up && !atTop) || (down && !atBottom)) event.stopPropagation();
  });
}


// The static link remains usable offline or if the release feed is unavailable.
async function updateWindowsDownload() {
  const link = document.querySelector('#windows-download');
  try {
    const response = await fetch('./version.json', { cache: 'no-cache' });
    if (!response.ok) return;
    const { latestVersion, downloadUrl } = await response.json();
    if (typeof latestVersion !== 'string' || typeof downloadUrl !== 'string') return;
    const match = /^https:\/\/dl\.animeido\.com\/AniMeido_setup_(\d+\.\d+\.\d+)(?:\+[\w.-]+)?\.exe$/.exec(downloadUrl);
    if (!match || match[1] !== latestVersion) return;
    link.href = downloadUrl;
    link.querySelector('.download-version').textContent = latestVersion;
  } catch {
    // Keep the working fallback label and URL together.
  }
}
updateWindowsDownload();
