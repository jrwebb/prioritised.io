/* Scroll reveal for site pages (not the tools).
   Each section reveals in reading order: its heading first, then the text
   under it, one step at a time. Illustrations come in with their heading.
   Anything above the trigger line, and everything before it in the
   section, reveals together, so text never beats its heading. */
(function(){
  var root=document.documentElement;
  if(!('IntersectionObserver' in window)){root.classList.remove('js');return;}
  var ART='.hero-art,.sec-art img,.mf-art';
  var SEL=['h1','h2','main .wrap>p','.sec-art .sub','.actions','.section-cta',ART,
    'main .wrap>article','.prose>p','.prose>h3','.prose>ul','.prose>ol','.prose>table','.prose>div','.grid>article','.stats>p','details',
    '.steps>li','.shot','.cmp-wrap','.when>div'].join(',');
  var STEP=0.12,MAX_STEPS=6,LINE=0.88;
  var groups=[],byEl=new Map(),nextAt=0;
  var all=Array.prototype.filter.call(document.querySelectorAll(SEL),function(el){
    // Skip anything inside another revealed block, so it moves as one.
    var p=el.parentElement;
    while(p&&p!==document.body){if(p.matches(SEL))return false;p=p.parentElement;}
    return !el.closest('header,footer');
  });
  all.forEach(function(el){
    var sec=el.closest('section')||el.closest('main')||document.body;
    var g=sec.__reveal;
    if(!g){g=sec.__reveal={items:[],hero:sec.classList.contains('hero')};groups.push(g);}
    var item={el:el,art:el.matches(ART),head:/^H[12]$/.test(el.tagName),done:false};
    g.items.push(item);byEl.set(el,{g:g,item:item});
    el.classList.add('reveal');
  });
  function above(el){var r=el.getBoundingClientRect();return r.top<innerHeight*LINE&&r.bottom>0;}
  function fire(g,trigger){
    var items=g.items,last=items.indexOf(trigger);
    items.forEach(function(it,i){if(!it.done&&i>last&&above(it.el))last=i;});
    var batch=items.filter(function(it,i){return !it.done&&i<=last&&!it.art;});
    // One queue across sections, so a batch never overtakes the one before
    // it (the hero always leads on first load).
    var now=performance.now(),wait=Math.min(Math.max(0,nextAt-now)/1000,0.6);
    var base=(g.hero?0.15:0)+wait,k=0,headDelay=null,end=base;
    batch.forEach(function(it){
      var d=base+Math.min(k++,MAX_STEPS)*STEP;
      if(it.head&&headDelay===null)headDelay=d;
      show(it,d);end=d;
    });
    nextAt=now+(end+STEP)*1000;
    // Art joins its heading. If it is not yet on screen (stacked lower on
    // phones), it waits and reveals on its own when scrolled to.
    items.forEach(function(it,i){
      if(it.done||!it.art)return;
      if(it===trigger||(i<=last&&above(it.el))){
        var head=items.some(function(h){return h.head&&h.done;});
        show(it,headDelay!==null?headDelay:(head?0:base));
        if(!head){var h=items.filter(function(h){return h.head&&!h.done;})[0];if(h)show(h,base);}
      }
    });
  }
  function show(it,d){
    var el=it.el;it.done=true;io.unobserve(el);
    el.style.transitionDelay=d.toFixed(2)+'s';el.classList.add('in');
    // Clear the delay once settled, so hover effects on buttons stay instant.
    setTimeout(function(){el.style.transitionDelay='';},(d+1.3)*1000);
  }
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(!e.isIntersecting)return;
      var m=byEl.get(e.target);if(m&&!m.item.done)fire(m.g,m.item);
    });
  },{threshold:0,rootMargin:'0px 0px -'+Math.round((1-LINE)*100)+'% 0px'});
  all.forEach(function(el){io.observe(el);});
})();
