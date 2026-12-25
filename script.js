const intro=document.getElementById('intro');
document.body.style.overflow='hidden';
intro.onclick=()=>{
  if(intro.classList.contains('open'))return;
  intro.classList.add('open');
  const quick=matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(()=>{intro.classList.add('gone');document.body.style.overflow='';},quick?0:700);
};

// Project pictures: save them as assets/projects/neighbr-1.png, gymfit-1.jpg and so on.
document.querySelectorAll('[data-pic]').forEach(box => {
  box.textContent = 'Picture coming soon';
  const tryLoad = types => {
    if (!types.length) return;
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
