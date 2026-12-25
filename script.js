const intro=document.getElementById('intro');
document.body.style.overflow='hidden';
intro.onclick=()=>{
  if(intro.classList.contains('open'))return;
  intro.classList.add('open');
  const quick=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scene=intro.querySelector('.scene');
  // how much the card must grow to cover the whole screen
  intro.style.setProperty('--fill',Math.max(innerWidth/scene.offsetWidth,innerHeight/scene.offsetHeight)*1.3);
  if(!quick)intro.classList.add('zoom');
  setTimeout(()=>{intro.classList.add('gone');document.body.classList.add('enter');document.body.style.overflow='';slideTools();},quick?0:950);
};

// Project pictures: save them as assets/projects/neighbr-1.png, gymfit-1.jpg and so on.
document.querySelectorAll('[data-pic]').forEach(box => {
  box.textContent = 'Picture coming soon';
  const tryLoad = types => {
    if (!types.length) {
      // hide the empty 2nd and 3rd picture boxes
      if (box.matches('.shot') && !box.dataset.pic.endsWith('-1')) box.hidden = true;
      return;
    }
    const url = `assets/projects/${box.dataset.pic}.${types[0]}`;
    const img = new Image();
    img.onload = () => { box.style.backgroundImage = `url("${url}")`; box.textContent = ''; };
    img.onerror = () => tryLoad(types.slice(1));
    img.src = url;
  };
  tryLoad(['png', 'jpg', 'jpeg']);
});

// Tap a project card to see its details.
document.querySelectorAll('[data-open]').forEach(card => {
  card.onclick = () => {
    document.getElementById(card.dataset.open).showModal();
    document.body.style.overflow = 'hidden';
  };
});
document.querySelectorAll('dialog').forEach(box => {
  box.onclick = e => { if (e.target === box || e.target.closest('.close')) box.close(); };
  box.onclose = () => { document.body.style.overflow = ''; };
});

// Slide the tool bars in from the sides as they come into view.
const bars = matchMedia('(prefers-reduced-motion: reduce)').matches ? [] : [...document.querySelectorAll('.strip .kit>div')];
bars.forEach(bar => bar.classList.add('wait'));
function slideTools() {
  const seen = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      setTimeout(() => e.target.classList.remove('wait'), 250 + i * 120);
      seen.unobserve(e.target);
    });
  }, { threshold: 0.3 });
  bars.forEach(bar => seen.observe(bar));
}

// Menu: tap to scroll to a section; the underline follows where you are.
const topbar = document.createElement('div');
topbar.className = 'topbar';
topbar.append(document.querySelector('header nav').cloneNode(true));
document.body.append(topbar);
const menuLinks = [...document.querySelectorAll('header nav a, .topbar a')];
const parts = ['home', 'projects', 'skills', 'process', 'contact'].map(id => document.getElementById(id));
// the last sections can't reach the top of the screen, so remember what was tapped
let picked = null;
menuLinks.forEach(a => a.addEventListener('click', () => { picked = document.querySelector(a.hash); setTimeout(markMenu, 50); }));
['wheel', 'touchstart', 'keydown'].forEach(t => addEventListener(t, () => { picked = null; }, { passive: true }));
function markMenu() {
  let now = parts[0];
  parts.forEach(p => { if (p.getBoundingClientRect().top < innerHeight * 0.4) now = p; });
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) now = picked || parts[parts.length - 1];
  menuLinks.forEach(a => a.classList.toggle('on', a.hash === '#' + now.id));
  topbar.classList.toggle('show', scrollY > 140);
}
menuLinks.filter(a => a.hash === '#home').forEach(a => a.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0 }); }));
addEventListener('scroll', markMenu, { passive: true });
markMenu();

// CONTACT in the menu: not ready yet, so say so.
const soon = document.createElement('dialog');
soon.className = 'soonbox';
soon.innerHTML = '<p>This feature is coming soon.</p><button type="button">OK</button>';
document.body.append(soon);
soon.onclick = e => { if (e.target === soon || e.target.closest('button')) soon.close(); };
document.addEventListener('click', e => {
  if (!e.target.closest('nav a[href="#contact"]')) return;
  e.preventDefault();
  e.stopPropagation();
  soon.showModal();
}, true);

// Projects: show three first; the button opens and closes the rest.
const extraProjects = [...document.querySelectorAll('#projects article[hidden]')];
document.getElementById('more-projects').onclick = e => {
  const open = extraProjects[0].hidden;
  extraProjects.forEach(card => { card.hidden = !open; });
  e.currentTarget.textContent = open ? 'See less' : 'Load more';
  // after closing, keep the button in view
  if (!open) e.currentTarget.scrollIntoView({ block: 'center', behavior: 'instant' });
};

// Core competencies: cards in a row with the chosen one in front.
// Tap a name, a side card or an arrow, or swipe.
const deck = document.querySelector('#skills .skills');
const slides = [...deck.children];
const shortNames = ['Network', 'Security', 'Monitoring', 'Systems and Cloud', 'IT Support', 'App Development'];
const pills = document.createElement('div');
pills.className = 'deck-pills';
const deckNav = document.createElement('div');
deckNav.className = 'deck-nav';
deckNav.innerHTML = '<button type="button" aria-label="Previous">&larr;</button><button type="button" aria-label="Next">&rarr;</button>';
const [prevBtn, nextBtn] = deckNav.children;
let current = 0;
function showSlide(n) {
  const total = slides.length;
  current = (n + total) % total;
  slides.forEach((s, i) => {
    // how many places this card is from the front one (-3 to 2)
    const d = ((i - current + total + 3) % total) - 3;
    s.style.setProperty('--d', d);
    s.dataset.pos = Math.abs(d);
  });
  [...pills.children].forEach((b, i) => b.classList.toggle('on', i === current));
  const chosen = pills.children[current];
  pills.scrollTo({ left: chosen.offsetLeft - (pills.clientWidth - chosen.offsetWidth) / 2, behavior: 'smooth' });
}
slides.forEach((s, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = shortNames[i];
  b.onclick = () => showSlide(i);
  pills.append(b);
  s.addEventListener('click', () => showSlide(i));
});
deck.classList.add('deck');
deck.before(pills);
deck.after(deckNav);
prevBtn.onclick = () => showSlide(current - 1);
nextBtn.onclick = () => showSlide(current + 1);
let touchX = null;
deck.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
deck.addEventListener('touchend', e => {
  const moved = e.changedTouches[0].clientX - touchX;
  if (Math.abs(moved) > 50) showSlide(current + (moved < 0 ? 1 : -1));
});
showSlide(0);
