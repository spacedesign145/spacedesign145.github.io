(() => {
  'use strict';
  const {t,shared,lang}=JSON.parse(document.querySelector('#site-data').textContent);
  const briefDialog=document.querySelector('#brief-dialog');
  const caseDialog=document.querySelector('#case-dialog');
  const formView=document.querySelector('#brief-form-view');
  const readyView=document.querySelector('#brief-ready-view');
  const form=document.querySelector('#brief-form');
  const message=document.querySelector('#ready-message');
  const status=document.querySelector('#copy-status');
  const menu=document.querySelector('#mobile-menu');
  const menuToggle=document.querySelector('.menu-toggle');
  let lastTrigger=null;
  const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const syncBody=()=>document.body.classList.toggle('modal-open',!!document.querySelector('dialog[open]'));
  function openBrief(topic,trigger){
    lastTrigger=trigger||document.activeElement;
    if(caseDialog.open)caseDialog.close();
    formView.hidden=false;readyView.hidden=true;status.textContent='';briefDialog.setAttribute('aria-labelledby','brief-title');
    form.elements.topic.value=topic||(document.body.dataset.page==='inhouse'?'role':'concept');
    briefDialog.showModal();syncBody();
  }
  function openCase(id,trigger){
    const c=t.cases.find(x=>x.id===id);if(!c)return;
    lastTrigger=trigger;
    const visual=`<div class="case-gallery">${c.gallery.map((src,i)=>`<img src="/assets/${src}" alt="${escapeHTML(c.client)} — ${i+1}" decoding="async">`).join('')}</div>${c.credit?`<p class="case-photo-credit">${escapeHTML(c.credit)}</p>`:''}`;
    document.querySelector('#case-content').innerHTML=`<p class="case-tag">${escapeHTML(c.client)} / ${escapeHTML(c.type)}</p><h2 id="case-title">${c.title}</h2><p class="dialog-intro">${escapeHTML(c.summary)}</p><div class="case-body">${c.details.map((text,i)=>`<div><h3>${t.labels[i]}</h3><p>${escapeHTML(text)}</p></div>`).join('')}</div>${visual}<div class="case-bottom">${c.link?`<a class="text-link" href="${escapeHTML(c.link)}" target="_blank" rel="noopener noreferrer">${escapeHTML(c.linkLabel||t.publication)} ↗</a>`:'<span></span>'}<button class="button" data-brief="concept">${t.contact}</button></div>`;
    caseDialog.showModal();caseDialog.scrollTop=0;syncBody();
  }
  document.addEventListener('click',event=>{
    const stripButton=event.target.closest('[data-strip]');
    if(stripButton){const track=stripButton.closest('.case-strip').querySelector('.case-track');track.scrollBy({left:Number(stripButton.dataset.strip)*track.clientWidth*.8,behavior:'smooth'});return;}
    const briefTrigger=event.target.closest('[data-brief]');
    if(briefTrigger){openBrief(briefTrigger.dataset.brief,briefTrigger);return;}
    const caseTrigger=event.target.closest('[data-case]');
    if(caseTrigger){openCase(caseTrigger.dataset.case,caseTrigger);return;}
    if(event.target.closest('[data-close]'))event.target.closest('dialog').close();
  });
  for(const dialog of [briefDialog,caseDialog]){
    dialog.addEventListener('close',()=>{syncBody();if(lastTrigger?.isConnected&&!document.querySelector('dialog[open]'))lastTrigger.focus({preventScroll:true});});
    dialog.addEventListener('click',event=>{
      if(event.target!==dialog)return;
      const rect=dialog.getBoundingClientRect();
      if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();
    });
  }
  menuToggle.addEventListener('click',()=>{const expanded=menuToggle.getAttribute('aria-expanded')==='true';menuToggle.setAttribute('aria-expanded',String(!expanded));menu.hidden=expanded;});
  menu.addEventListener('click',event=>{if(event.target.closest('a')){menu.hidden=true;menuToggle.setAttribute('aria-expanded','false');}});
  window.addEventListener('resize',()=>{if(window.innerWidth>600){menu.hidden=true;menuToggle.setAttribute('aria-expanded','false');}});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!menu.hidden){menu.hidden=true;menuToggle.setAttribute('aria-expanded','false');menuToggle.focus();}});
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const task=form.elements.task.value.trim();
    if(!task){form.elements.task.setCustomValidity(lang==='ru'?'Коротко опишите задачу.':'Please describe your brief.');form.elements.task.reportValidity();return;}
    form.elements.task.setCustomValidity('');
    const company=form.elements.company.value.trim();
    const topic=t.topics.find(([value])=>value===form.elements.topic.value)?.[1]||t.topics[0][1];
    message.value=[t.messageIntro,'',`${t.msgTopic}: ${topic}.`,company?`${t.msgCompany}: ${company}.`:'','',`${t.msgTask}:\n${task}`].filter((x,i,a)=>x!==''||a[i-1]!=='').join('\n');
    formView.hidden=true;readyView.hidden=false;status.textContent='';briefDialog.setAttribute('aria-labelledby','ready-title');
    readyView.querySelector('h2').focus();briefDialog.scrollTop=0;
  });
  form.elements.task.addEventListener('input',()=>form.elements.task.setCustomValidity(''));
  document.querySelector('#back-to-brief').addEventListener('click',()=>{readyView.hidden=true;formView.hidden=false;briefDialog.setAttribute('aria-labelledby','brief-title');form.elements.task.focus();});
  document.querySelector('#copy-message').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(message.value);status.textContent=t.copied;}
    catch{message.focus();message.select();status.textContent=t.copyFailed;}
  });
  document.querySelector('#save-message').addEventListener('click',()=>{
    const blob=new Blob([message.value],{type:'text/plain;charset=utf-8'});
    const url=URL.createObjectURL(blob);const link=document.createElement('a');
    link.href=url;link.download=lang==='ru'?'Сообщение Александру.txt':'Message to Alexander.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  document.querySelectorAll('.language a').forEach(link=>link.addEventListener('click',()=>{link.href=link.getAttribute('href').split('#')[0]+location.hash;}));
  let scheduled=false;
  const updateScroll=()=>{scheduled=false;const max=document.documentElement.scrollHeight-window.innerHeight;document.querySelector('.scroll-progress').style.transform=`scaleX(${max>0?Math.min(1,window.scrollY/max):0})`;};
  window.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(updateScroll);}},{passive:true});
  updateScroll();
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){document.querySelectorAll('.desktop-nav a').forEach(link=>link.classList.toggle('is-current',link.getAttribute('href')==='#'+entry.target.id));}}},{rootMargin:'-15% 0px -65% 0px'});
    document.querySelectorAll('main>section[id]').forEach(section=>observer.observe(section));
  }
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const reelVideo=document.querySelector('.hero-reel-video');
  if(reelVideo&&reduceMotion.matches){reelVideo.removeAttribute('autoplay');reelVideo.pause();}
  // Project strip: drifts slowly, stops while the cursor is over it, touched or open; loops over a duplicated set.
  // Hover is tracked from the cursor position (not :hover), so it also updates when the page or the strip scrolls
  // under a still cursor: leave the strip that way and it returns to its base state at once.
  const stripView=document.querySelector('.strip-viewport');
  if(stripView){
    const track=stripView.querySelector('.strip-track');
    const cards=[...stripView.querySelectorAll('.strip-card')];
    let hovered=false,heldUntil=0,pos=stripView.scrollLeft,current=null,lastPointer='',px=-1,py=-1,queued=false;
    const firstCopy=track.querySelector('.strip-item[aria-hidden="true"]');
    const half=()=>firstCopy?firstCopy.offsetLeft-track.firstElementChild.offsetLeft:track.scrollWidth/2;
    // While a card's photo is hovered (or the card is tapped open), its frames change every 0.7 s with a soft fade,
    // then return to the cover. Frames load only on the first hover.
    const timers=new Map();
    const play=card=>{
      const slides=[...card.querySelectorAll('.strip-slide')];
      if(!slides.length||timers.has(card))return;
      slides.forEach(s=>{if(!s.src&&s.dataset.src)s.src=s.dataset.src;});
      let i=0;
      const next=()=>{
        i=(i+1)%(slides.length+1); // 0 = the cover underneath
        slides.forEach((s,n)=>s.classList.toggle('is-on',n===i-1));
      };
      next(); // the first frame changes at once, then every 0.7 s
      timers.set(card,setInterval(next,700));
    };
    const stop=card=>{
      if(!card)return;
      clearInterval(timers.get(card));timers.delete(card);
      card.querySelectorAll('.strip-slide.is-on').forEach(s=>s.classList.remove('is-on'));
    };
    const flyIn=card=>{
      // The idea panel slides down from behind the photo (it sits under it) and springs into place.
      const panel=card.querySelector('.strip-idea');
      if(!panel||reduceMotion.matches||!panel.animate)return;
      const dy=-panel.offsetHeight,frames=[],steps=48;
      for(let i=0;i<=steps;i++){
        // 3.9 Hz; overshoots after the first pass are halved.
        const t=i/steps*.57,f=3.9,k=Math.exp(-12*t)*Math.cos(2*Math.PI*f*t)*(t>1/(4*f)?.5:1);
        frames.push({transform:`translateY(${(dy*k).toFixed(1)}px)`});
      }
      frames[steps].transform='none';
      panel.getAnimations().forEach(a=>a.cancel());
      panel.animate(frames,{duration:570,easing:'linear'});
    };
    const setHover=card=>{
      if(card===current)return;
      if(current){current.classList.remove('is-hover');stop(current);}
      current=card;
      if(card){card.classList.add('is-hover');flyIn(card,px,py);play(card);}
    };
    const reset=()=>{
      hovered=false;setHover(null);pos=stripView.scrollLeft;
      stripView.querySelectorAll('.strip-card[aria-expanded="true"]').forEach(c=>{c.setAttribute('aria-expanded','false');stop(c);});
    };
    const update=()=>{
      queued=false;
      if(lastPointer==='touch'||px<0)return;
      const el=document.elementFromPoint(px,py);
      if(!el||!stripView.contains(el)){if(hovered||current)reset();return;}
      // Only the photo stops the strip and opens a card; the caption under it and the gaps do not.
      const media=el.closest('.strip-media');
      hovered=!!media;
      setHover(media?media.closest('.strip-card'):null);
    };
    const queue=()=>{if(!queued){queued=true;requestAnimationFrame(update);}};
    document.addEventListener('pointermove',e=>{lastPointer=e.pointerType;px=e.clientX;py=e.clientY;if(e.pointerType!=='touch')queue();},{passive:true});
    document.documentElement.addEventListener('mouseleave',()=>{px=-1;if(hovered||current)reset();});
    addEventListener('blur',()=>{px=-1;if(hovered||current)reset();});
    addEventListener('scroll',queue,{passive:true});
    addEventListener('wheel',queue,{passive:true});
    stripView.addEventListener('scroll',()=>{if(stripView.scrollLeft>=half())stripView.scrollLeft-=half();queue();});
    stripView.addEventListener('touchstart',()=>{heldUntil=Infinity;},{passive:true});
    stripView.addEventListener('touchend',()=>{heldUntil=performance.now()+2500;},{passive:true});
    stripView.addEventListener('touchcancel',()=>{heldUntil=performance.now()+2500;},{passive:true});
    // A mouse click focuses the strip; that must not freeze it. Only keyboard focus (focus-visible) pauses it.
    const keyboardFocus=()=>{const a=document.activeElement;return !!a&&stripView.contains(a)&&a.matches(':focus-visible');};
    const tick=now=>{
      const open=stripView.querySelector('.strip-card[aria-expanded="true"]');
      if(hovered||open||now<heldUntil||reduceMotion.matches||keyboardFocus()){pos=stripView.scrollLeft;}
      else{pos+=.45;if(pos>=half())pos-=half();stripView.scrollLeft=pos;}
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    stripView.addEventListener('pointerdown',e=>{lastPointer=e.pointerType;});
    cards.forEach(card=>card.addEventListener('focus',()=>{if(card!==current)flyIn(card);}));
    stripView.addEventListener('click',event=>{
      const card=event.target.closest('.strip-card');if(!card)return;
      if(lastPointer!=='touch'&&event.detail>0)return; // with a mouse the card opens on hover; keyboard and touch toggle it
      const open=card.getAttribute('aria-expanded')!=='true';
      stripView.querySelectorAll('.strip-card[aria-expanded="true"]').forEach(c=>{c.setAttribute('aria-expanded','false');stop(c);});
      if(open){flyIn(card,event.clientX,event.clientY);play(card);}
      card.setAttribute('aria-expanded',String(open));
    });
  }
  // Страница проекта: «Все проекты» возвращает туда, откуда пришли (с той же прокруткой).
  for(const back of document.querySelectorAll('[data-back]'))back.addEventListener('click',event=>{
    try{const ref=new URL(document.referrer);if(ref.origin===location.origin&&!ref.pathname.includes('/projects/')&&history.length>1){event.preventDefault();history.back();}}catch{}
  });
  // Переключатель версий в шапке: закрывается по щелчку мимо и по Esc.
  const versionSwitch=document.querySelector('.version-switch');
  if(versionSwitch){
    document.addEventListener('click',event=>{if(versionSwitch.open&&!versionSwitch.contains(event.target))versionSwitch.open=false;});
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&versionSwitch.open){versionSwitch.open=false;versionSwitch.querySelector('summary').focus();}});
  }
})();

// Видео в статьях: грузятся и играют, только когда видны на экране.
(()=>{
  const videos=document.querySelectorAll('video[data-autoplay]');
  if(!videos.length)return;
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches){videos.forEach(v=>v.controls=true);return;}
  const io=new IntersectionObserver(list=>list.forEach(e=>{if(e.isIntersecting)e.target.play().catch(()=>{e.target.controls=true;});else e.target.pause();}),{threshold:.25});
  videos.forEach(v=>io.observe(v));
})();
