(() => {
  const input=document.querySelector('#q'),panel=document.querySelector('#suggestions');
  const common=window.NYAYA_COMMON_SEARCHES||[];
  const clean=s=>s.toLowerCase().trim().replace(/\s+/g,' ');
  const entries=window.NYAYA_LAWS.map(law=>({law,title:law.title.split(/[—–]/)[0],key:clean(law.title.split(/[—–]/)[0])}));
  let items=[],active=-1,timer,composing=false;
  function close(){panel.hidden=true;active=-1;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant')}
  function select(index){const item=items[index];if(!item)return;clearTimeout(timer);input.value=item.query;document.querySelector('#actFilter').value='';close();search()}
  function mark(){[...panel.children].forEach((row,i)=>{row.setAttribute('aria-selected',String(i===active));row.classList.toggle('selected',i===active)});if(active>=0)input.setAttribute('aria-activedescendant','suggestion-'+active);else input.removeAttribute('aria-activedescendant')}
  function update(){const raw=clean(input.value),query=clean(window.nyayaCorrectQuery?window.nyayaCorrectQuery(raw):raw);items=[];active=-1;if(query.length<2){close();return}
    const act=document.querySelector('#actFilter').value;
    const meaningful=query.split(' ').filter(t=>!['i','my','me','someone','is','a','the'].includes(t));
    for(const phrase of common)if(items.length<6&&(phrase.includes(query)||(meaningful.length&&meaningful.every(t=>phrase.split(' ').some(w=>w.startsWith(t))))))items.push({label:phrase,detail:'In everyday words',query:phrase});
    const ref=query.match(/^(bns|bnss|bsa)?\s*(?:section\s*)?(\d+)$/);
    const tokens=query.split(' ').filter(t=>!['bns','bnss','bsa','section'].includes(t));
    const candidates=entries.filter(e=>(!act||e.law.actShort===act)&&(ref?(!ref[1]||e.law.actShort.toLowerCase()===ref[1])&&e.law.section.startsWith(ref[2]):tokens.length&&tokens.every(t=>e.key.split(' ').some(word=>word.startsWith(t)))));
    candidates.sort((a,b)=>(a.key===query?-1:b.key===query?1:0)||a.key.length-b.key.length);
    for(const entry of candidates.slice(0,6-items.length))items.push({label:entry.title,detail:entry.law.actShort+' · Section '+entry.law.section,query:entry.law.actShort+' section '+entry.law.section});
    items=items.slice(0,6);panel.replaceChildren();if(!items.length){close();return}
    items.forEach((item,i)=>{const row=document.createElement('div');row.id='suggestion-'+i;row.className='suggestion';row.setAttribute('role','option');row.setAttribute('aria-selected','false');const label=document.createElement('span'),detail=document.createElement('small');label.textContent=item.label;detail.textContent=item.detail;row.append(label,detail);row.addEventListener('pointerdown',event=>event.preventDefault());row.addEventListener('click',()=>select(i));panel.append(row)});
    panel.hidden=false;input.setAttribute('aria-expanded','true');
  }
  input.addEventListener('input',()=>{clearTimeout(timer);if(!composing)timer=setTimeout(update,100)});
  input.addEventListener('focus',()=>{if(input.value.trim().length>=2)update()});
  input.addEventListener('compositionstart',()=>{composing=true});input.addEventListener('compositionend',()=>{composing=false;update()});
  input.addEventListener('keydown',event=>{if(event.isComposing)return;if(event.key==='Escape'){clearTimeout(timer);close();return}if(panel.hidden)return;if(['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();active=event.key==='ArrowDown'?(active+1)%items.length:(active<=0?items.length-1:active-1);mark()}else if(event.key==='Enter'&&active>=0){event.preventDefault();event.stopImmediatePropagation();select(active)}},true);
  input.addEventListener('blur',()=>{clearTimeout(timer);close()});
  document.querySelector('#search').addEventListener('click',()=>{clearTimeout(timer);close()});
})();
