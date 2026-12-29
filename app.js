(() => {
  const services=window.SERVICES||[];
  const photos={
    braces:['braces-crop.jpg','Учебная модель с брекетами'],
    ceramic:['jaw-model.jpg','Учебная модель зубного ряда'],
    aligners:['aligners.jpg','Прозрачная ортодонтическая капа'],
    retainers:['aligners.jpg','Прозрачная капа'],
    scan:['dental-cast.jpg','Модель зубного ряда'],
    therapy:['restoration-model.jpg','Учебная модель стоматологического лечения'],
    filling:['filling.jpg','Пример композитной реставрации зуба'],
    endo:['dental-cast.jpg','Модель строения зубов'],
    hygiene:['tools.jpg','Стоматологические инструменты']
  };
  function photo(type,priority=false){
    const [file,alt]=photos[type]||photos.scan;
    const img=document.createElement('img');
    img.src='assets-'+file;img.alt=alt;img.decoding='async';
    img.loading=priority?'eager':'lazy';
    if(priority)img.fetchPriority='high';
    return img;
  }
  document.querySelectorAll('[data-scene]').forEach(el=>{
    const holder=el.querySelector('.art-render');
    if(holder)holder.replaceChildren(photo(el.dataset.scene,!!el.closest('.hero-visual,.detail-hero')));
  });
  const modes=['diagnostics','braces','ceramic','aligners','retainers','therapy','filling'].map(slug=>services.find(s=>s.slug===slug)).filter(Boolean);
  const tabs=[...document.querySelectorAll('[data-mode]')];
  const visual=document.querySelector('.hero-visual .art-render');
  const label=document.getElementById('visualName');
  let selected=0;
  function makeFrame(type){
    const frame=document.createElement('div');
    frame.className='scene-frame';frame.dataset.photoType=type;
    frame.append(photo(type,true));
    return frame;
  }
  if(visual){
    const initial=document.createElement('div');
    initial.className='scene-frame';
    initial.append(...visual.childNodes);
    visual.append(initial);
  }
  function showMode(i){
    if(!visual||!modes.length)return;
    selected=(i+modes.length)%modes.length;
    const s=modes[selected];
    tabs.forEach((b,j)=>{b.classList.toggle('selected',j===selected);b.setAttribute('aria-pressed',String(j===selected));});
    const previous=visual.querySelector('.scene-frame:not(.leaving)');
    if(previous){previous.classList.add('leaving');setTimeout(()=>previous.remove(),450);}
    visual.append(makeFrame(s.type));
    if(label)label.textContent=s.name;
    const detail=document.getElementById('sceneDetail');
    if(detail)detail.href=s.slug+'.html';
  }
  tabs.forEach(b=>b.addEventListener('click',()=>showMode(Number(b.dataset.mode))));
  document.getElementById('prevScene')?.addEventListener('click',()=>showMode(selected-1));
  document.getElementById('nextScene')?.addEventListener('click',()=>showMode(selected+1));
  const menu=document.getElementById('menu'),nav=document.getElementById('nav');
  menu?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
  const page=location.pathname.split('/').pop()?.replace('.html','');
  document.querySelectorAll('a[href="booking.html"]').forEach(a=>{
    if(services.some(s=>s.slug===page))a.href='booking.html?service='+encodeURIComponent(page);
  });
  document.querySelectorAll('.cards').forEach(grid=>{
    const bar=document.createElement('div');bar.className='filter-bar';
    const groups=[['all','Все услуги'],['ortho','Ортодонтия'],['therapy','Лечение зубов']];
    groups.forEach(([key,name],i)=>{
      const b=document.createElement('button');b.textContent=name;b.className=i===0?'selected':'';
      b.setAttribute('aria-pressed',String(i===0));
      b.addEventListener('click',()=>{
        [...bar.children].forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b));});
        grid.querySelectorAll('.card').forEach(card=>{
          const slug=card.getAttribute('href')?.replace('.html','');
          const group=['therapy','filling','endodontics','hygiene'].includes(slug)?'therapy':'ortho';
          card.hidden=key!=='all'&&key!==group;
        });
      });
      bar.append(b);
    });
    grid.before(bar);
  });
  const detail=document.querySelector('.detail-content');
  if(detail){
    const service=services.find(s=>s.slug===page);
    if(service){
      const gallery=document.createElement('section');
      gallery.className='section visual-story';
      gallery.innerHTML='<div class="kicker"><i></i> ВИЗУАЛЬНЫЙ ОБЗОР</div><h2>Детали <em>направления.</em></h2><div class="story-grid"></div>';
      const grid=gallery.querySelector('.story-grid');
      for(const [type,caption] of [[service.type,'Иллюстрация направления'],['hygiene','Инструменты и материалы']]){
        const fig=document.createElement('figure');
        fig.append(photo(type));
        const cap=document.createElement('figcaption');cap.textContent=caption;fig.append(cap);grid.append(fig);
      }
      detail.after(gallery);
    }
  }
  if(page==='clinic'){
    const block=document.querySelector('.clinic-block');
    if(block){
      const figure=document.createElement('figure');figure.className='clinic-photo';
      const img=document.createElement('img');img.src='assets-clinic.jpg';img.alt='Пример интерьера стоматологического кабинета';img.loading='lazy';
      const cap=document.createElement('figcaption');cap.textContent='Иллюстрация интерьера';figure.append(img,cap);block.after(figure);
    }
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduced&&'IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
      if(e.isIntersecting){e.target.classList.add('revealed');observer.unobserve(e.target);}
    }),{threshold:.08});
    document.querySelectorAll('.card,.steps article,.info-box,.timeline div,.story-grid figure').forEach(el=>{
      el.classList.add('reveal');observer.observe(el);
    });
  }
  document.body.classList.add('page-enter');
  document.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target||a.hasAttribute('download'))return;
    const href=a.getAttribute('href');
    if(!href||!/^[-a-z]+\.html(?:\?[^#]*)?$/.test(href)||reduced)return;
    e.preventDefault();document.body.classList.remove('page-enter');document.body.classList.add('page-exit');
    setTimeout(()=>location.href=href,210);
  });
  window.addEventListener('pageshow',()=>document.body.classList.remove('page-exit'));
  const form=document.getElementById('bookingForm');
  if(form){
    const service=new URLSearchParams(location.search).get('service');
    if(service&&services.some(s=>s.slug===service))form.elements.service.value=service;
    const phone=form.elements.phone;
    function validatePhone(){
      const value=phone.value.trim();
      const count=(value.match(/\d/g)||[]).length;
      const valid=!value||(/^[+\d\s().-]+$/.test(value)&&count>=7&&count<=15);
      phone.setCustomValidity(valid?'':'Введите номер телефона от 7 до 15 цифр.');
      return valid;
    }
    phone.addEventListener('input',validatePhone);
    phone.addEventListener('change',validatePhone);
    form.addEventListener('submit',e=>{
      e.preventDefault();
      if(!validatePhone()){phone.reportValidity();return;}
      document.getElementById('formStatus').textContent='Это демонстрационная форма. Заявка в клинику не отправлена.';
    });
  }
})();
