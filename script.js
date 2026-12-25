const intro=document.getElementById('intro');
document.body.style.overflow='hidden';
intro.onclick=()=>{
  if(intro.classList.contains('open'))return;
  intro.classList.add('open');
  const quick=matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(()=>{intro.classList.add('gone');document.body.style.overflow='';},quick?0:700);
};
