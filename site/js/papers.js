/* Papers: bookshop shelf and page-turning reader */
(function(){
  var d=document;
  d.documentElement.classList.add('js');

  /* shelf: one panel open at a time */
  var btns=[].slice.call(d.querySelectorAll('.book-btn'));
  function panel(b){return d.getElementById(b.getAttribute('aria-controls'))}
  function setOpen(b,open){b.setAttribute('aria-expanded',open?'true':'false');panel(b).hidden=!open}
  btns.forEach(function(b){
    setOpen(b,false);
    b.addEventListener('click',function(){
      var was=b.getAttribute('aria-expanded')==='true';
      btns.forEach(function(o){setOpen(o,false)});
      if(!was){setOpen(b,true);
        var p=panel(b),r=p.getBoundingClientRect();
        if(r.bottom>innerHeight||r.top<0)p.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});
        history.replaceState(null,'','#'+b.parentNode.id);}
    });
  });
  var h=location.hash.slice(1);
  if(h){var bk=d.getElementById(h);if(bk&&bk.classList.contains('book')){setOpen(bk.querySelector('.book-btn'),true);}}

  /* reader */
  var dlg=d.querySelector('.reader');if(!dlg||!dlg.showModal)return;
  var book=dlg.querySelector('.rd-book'),L=dlg.querySelector('.rd-l'),R=dlg.querySelector('.rd-r'),
      leaf=dlg.querySelector('.rd-leaf'),F=dlg.querySelector('.rd-front'),B=dlg.querySelector('.rd-back'),
      prev=dlg.querySelector('.rd-prev'),next=dlg.querySelector('.rd-next'),count=dlg.querySelector('.rd-count'),
      title=dlg.querySelector('.rd-title'),dl=dlg.querySelector('.rd-dl'),stage=dlg.querySelector('.rd-stage');
  var slug,n=0,pos=0,wide=true,busy=false,opener=null;
  var calm=matchMedia('(prefers-reduced-motion: reduce)');
  function src(i){return '/assets/papers/pages/'+slug+'/p'+(i<10?'0':'')+i+'.webp'}
  function put(el,i){var im=el.querySelector('img');if(i>=1&&i<=n){el.classList.remove('blank');im.src=src(i);im.alt='Page '+i+' of '+n}else{el.classList.add('blank');im.removeAttribute('src');im.alt=''}}
  function preload(i){if(i>=1&&i<=n){var im=new Image();im.src=src(i)}}
  /* wide: spread k shows pages 2k and 2k+1 (spread 0 is the cover on the right) */
  function first(){return wide?0:1}
  function last(){return wide?Math.floor(n/2):n}
  function pagesOf(k){return wide?[2*k,2*k+1]:[0,k]}
  function label(){var p=pagesOf(pos),v=p.filter(function(i){return i>=1&&i<=n});
    count.textContent=v.length===2?'Pages '+v[0]+' and '+v[1]+' of '+n:'Page '+v[0]+' of '+n;
    prev.disabled=pos<=first();next.disabled=pos>=last()}
  function show(){var p=pagesOf(pos);if(wide)put(L,p[0]);put(R,p[1]);label();
    var q=pagesOf(pos+1),r=pagesOf(pos-1);[q[0],q[1],r[0],r[1]].forEach(preload)}
  function size(){
    wide=innerWidth>=900&&innerWidth/innerHeight>1.05;
    book.classList.toggle('single',!wide);
    var sh=stage.clientHeight-32-(wide?0:70),sw=stage.clientWidth-(wide?160:32),ratio=595/842;
    var ph=Math.min(sh,(wide?sw/2:sw)/ratio);book.style.setProperty('--ph',Math.max(200,Math.floor(ph))+'px');
  }
  function go(dir){
    if(busy)return;var to=pos+dir;if(to<first()||to>last())return;
    var cur=pagesOf(pos),nx=pagesOf(to);
    if(calm.matches||!leaf.animate){pos=to;show();return}
    busy=true;
    if(wide){
      leaf.className='rd-leaf '+(dir>0?'fwd':'back');leaf.hidden=false;
      if(dir>0){put(F,cur[1]);put(B,nx[0]);put(R,nx[1]);}
      else{put(F,cur[0]);put(B,nx[1]);put(L,nx[0]);}
      var a=leaf.animate([{transform:'rotateY(0deg)'},{transform:'rotateY('+(dir>0?-180:180)+'deg)'}],{duration:650,easing:'cubic-bezier(.45,.05,.3,1)'});
      a.onfinish=function(){pos=to;show();leaf.hidden=true;busy=false};
    }else{
      var o=R.animate([{transform:'translateX(0)',opacity:1},{transform:'translateX('+(dir>0?-40:40)+'px)',opacity:0}],{duration:160,easing:'ease-in'});
      o.onfinish=function(){pos=to;show();R.animate([{transform:'translateX('+(dir>0?40:-40)+'px)',opacity:0},{transform:'translateX(0)',opacity:1}],{duration:200,easing:'ease-out'}).onfinish=function(){busy=false}};
    }
  }
  function open(btn){
    opener=btn;slug=btn.getAttribute('data-read');n=+btn.getAttribute('data-pages');
    title.textContent=btn.getAttribute('data-title');dl.href=btn.getAttribute('data-pdf');
    dlg.showModal();d.documentElement.style.overflow='hidden';size();pos=first();show();dlg.querySelector('.rd-next').focus();
  }
  d.querySelectorAll('[data-read]').forEach(function(b){b.addEventListener('click',function(){open(b)})});
  prev.addEventListener('click',function(){go(-1)});next.addEventListener('click',function(){go(1)});
  dlg.querySelector('.rd-close').addEventListener('click',function(){dlg.close()});
  dlg.addEventListener('close',function(){d.documentElement.style.overflow='';if(opener)opener.focus()});
  dlg.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();go(1)}else if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}});
  /* tap the right or left page to turn */
  var swiped=false;
  book.addEventListener('click',function(e){if(swiped){swiped=false;return}var r=book.getBoundingClientRect();go(e.clientX>r.left+r.width/2?1:-1)});
  /* swipe on touch screens */
  var sx=null;
  book.addEventListener('pointerdown',function(e){sx=e.clientX});
  book.addEventListener('pointerup',function(e){if(sx===null)return;var dx=e.clientX-sx;sx=null;if(Math.abs(dx)>40){swiped=true;go(dx<0?1:-1)}});
  addEventListener('resize',function(){if(!dlg.open)return;var w=wide;
    var p=pagesOf(pos);size();if(w!==wide){pos=wide?Math.floor(Math.max(p[1],1)/2):Math.min(Math.max(p[1]<=n?p[1]:p[0],1),n)}show()});
})();
