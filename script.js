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
