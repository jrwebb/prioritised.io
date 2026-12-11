/* Opens and closes the site menu on phones. Without scripting the links show inline. */
(function(){
  var header=document.querySelector('header'),btn=header&&header.querySelector('.nav-toggle');
  if(!btn)return;
  function set(open){header.classList.toggle('open',open);btn.setAttribute('aria-expanded',open?'true':'false');}
  btn.addEventListener('click',function(){set(btn.getAttribute('aria-expanded')!=='true');});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&header.classList.contains('open')){set(false);btn.focus();}});
})();
