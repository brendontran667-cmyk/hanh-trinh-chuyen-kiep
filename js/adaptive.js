/* V5.4 adaptive capabilities. No UA sniffing, no persistent performance polling. */
(() => {
  'use strict';
  const root=document.documentElement;
  const narrow=matchMedia('(max-width: 650px)');
  const coarse=matchMedia('(pointer:coarse)');
  const net=navigator.connection;
  const compact=()=>narrow.matches||coarse.matches;
  const economy=()=>!!(net?.saveData||((net?.effectiveType==='2g'||net?.effectiveType==='slow-2g'))||(navigator.deviceMemory>0&&navigator.deviceMemory<=3)||(compact()&&navigator.hardwareConcurrency>0&&navigator.hardwareConcurrency<=4));
  function apply(){
    root.classList.toggle('compact-motion',compact());
    root.classList.toggle('economy-motion',economy());
  }
  apply();
  const listen=(m,fn)=>m.addEventListener?m.addEventListener('change',fn):m.addListener?.(fn);
  listen(narrow,apply);listen(coarse,apply);net?.addEventListener?.('change',apply);
  // Mobile quick actions: keep checkout and feedback usable without a fixed layer.
  const bar=document.querySelector('.mobile-actions'),hero=document.querySelector('.hero-v4');
  const shop=document.querySelector('#dat-mua'),feedback=document.querySelector('#y-kien');
  let heroSeen=true,shopSeen=false,feedbackSeen=false;
  function barState(){
    if(!bar)return;
    const visible=narrow.matches&&!heroSeen&&!shopSeen&&!feedbackSeen&&!root.classList.contains('modal-open')&&!document.querySelector('.top.menu-open');
    bar.hidden=!visible;root.classList.toggle('quick-actions-visible',visible);
  }
  if(bar&&'IntersectionObserver'in window){
    const observer=new IntersectionObserver(entries=>{
      for(const e of entries){
        if(e.target===hero)heroSeen=e.isIntersecting;
        if(e.target===shop)shopSeen=e.isIntersecting;
        if(e.target===feedback)feedbackSeen=e.isIntersecting;
      }
      barState();
    },{threshold:0});
    [hero,shop,feedback].filter(Boolean).forEach(e=>observer.observe(e));
    new MutationObserver(barState).observe(root,{attributes:true,attributeFilter:['class']});
    new MutationObserver(barState).observe(document.querySelector('.top'),{attributes:true,attributeFilter:['class']});
    listen(narrow,barState);
  }
})();
