'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const scents=[
 {name:'Rouge Minéral',text:'Алый мак, розовый перец и тёплый шлейф сандала.',family:'Цветочный · Пряный',notes:['Розовый перец, мандарин','Алый мак, дамасская роза','Сандал, минеральный мускус'],story:'Горсть перца вспыхивает на коже. Через несколько минут острота уступает место тонким лепесткам мака. Сандал оставляет сухое тепло, как камень на закате.',tone:'#190305',price:[1290,3490,4990],root:146.83},
 {name:'Sel de Lune',text:'Морская соль, белый ирис и прохлада ветивера.',family:'Морской · Пудровый',notes:['Бергамот, морская соль','Белый ирис, фиалка','Ветивер, белый мускус'],story:'Первый вдох на пустом берегу. Солёный ветер сменяется пудровой мягкостью ириса, а прохладный ветивер напоминает о мокрой траве на пути домой.',tone:'#030d18',price:[1190,3290,4690],root:196},
 {name:'Ambre Doré',text:'Дымный кедр, золотая амбра и капля ванили.',family:'Древесный · Амбровый',notes:['Кардамон, горький апельсин','Кедр, ладан','Амбра, ваниль, бензоин'],story:'На столе сохнет апельсиновая цедра. Огонь уже погас, в комнате ещё пахнет кедром. В конце остаётся мягкая ваниль с едва уловимой горечью дыма.',tone:'#180b03',price:[1390,3690,5290],root:130.81}
];
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽',vol=[10,30,50],arrow='<svg aria-hidden="true"><use href="#arr"/></svg>',hero=$('#home'),frames=all('.frame'),dlg=$('dialog'),body=$('#body'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let current=0,cart=[],request=0,session=0;
try{cart=JSON.parse(localStorage.vespra1||'[]').filter(x=>scents[x.id]?.price[x.v]&&Number.isInteger(x.q)&&x.q>0&&x.q<=99&&/^[А-ЯЁA-Z.]{0,3}$/u.test(x.mark))}catch{}
function save(){
 try{localStorage.vespra1=JSON.stringify(cart)}catch{}
 $('#qty').textContent=cart.reduce((n,x)=>n+x.q,0);
 $('.bag').setAttribute('aria-label','Корзина, товаров '+$('#qty').textContent)
}
save();
let audio,amp,muted=true,voices=[];
function chord(){
 if(!audio||muted)return;
 const t=audio.currentTime;
 for(const [o,g] of voices){g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.32);o.stop(t+2)}
 voices=[];
 const ratios=[[.5,1,1.5,2,2.4,3.56],[.5,1,1.5,2.25,2.5,3],[.5,1,1.25,1.5,1.875,2.5]][current];
 ratios.forEach((r,i)=>{
  const o=audio.createOscillator(),g=audio.createGain(),lfo=audio.createOscillator(),v=audio.createGain();
  o.frequency.value=scents[current].root*r;g.gain.value=0;
  let volume=[.1,.12,.065,.044,.032,.018][i];
  g.gain.setTargetAtTime(volume,t+.13*i,.6);lfo.frequency.value=.065+.025*i;v.gain.value=volume*.55;
  lfo.connect(v).connect(g.gain);o.connect(g).connect(amp);o.start();lfo.start();o.onended=()=>{lfo.stop();g.disconnect()};voices.push([o,g]);
 })
}
$('#sound').onclick=async()=>{
 if(!window.AudioContext&&!window.webkitAudioContext){$('#sound').hidden=true;return}
 if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();amp=audio.createGain();amp.gain.value=0;amp.connect(audio.destination)}
 await audio.resume();muted=!muted;
 amp.gain.setTargetAtTime(muted?0:.32,audio.currentTime,.12);if(!muted)chord();
 $('#sound').setAttribute('aria-pressed',String(!muted));$('#sound span').textContent=muted?'Включить звук':'Выключить звук'
};
document.addEventListener('visibilitychange',()=>{if(audio&&!muted)(document.hidden?audio.suspend():audio.resume()).catch(()=>{})});
const play=$('#autoplay');
let paused=reduce.matches, timer, visible=true, effect=0, touching=false;
function ready(){return visible&&!paused&&!document.hidden&&!touching&&!dlg.open}
function schedule(){
 clearTimeout(timer);
 if(ready())timer=setTimeout(()=>change(current+1,true),5000)
}
function togglePlay(stop){
 paused=stop;
 play.setAttribute('aria-label',stop?'Включить смену ароматов':'Приостановить смену ароматов');
 play.querySelector('path').setAttribute('d',stop?'M7 5L18 12L7 19Z':'M8 5v14M16 5v14');
 $('.scent').setAttribute('aria-live',stop?'polite':'off');
 schedule()
}
play.onclick=()=>togglePlay(!paused);
reduce.addEventListener('change',()=>togglePlay(reduce.matches));
document.addEventListener('visibilitychange',schedule);
dlg.addEventListener('close',schedule);
hero.addEventListener('touchstart',()=>{touching=true;schedule()},{passive:true});
for(const name of ['touchend','touchcancel'])hero.addEventListener(name,()=>{touching=false;schedule()},{passive:true});
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
 visible=entry.intersectionRatio>=.38;
 schedule()
},{threshold:[.38]}).observe(hero);
togglePlay(paused);
async function change(n,auto=false){
 schedule();
 const id=(n+3)%3,k=++request;if(id===current)return;
 const img=frames[id].querySelector('img');if(!img.complete)try{await img.decode()}catch{}
 if(k!==request||!img.naturalWidth||(auto&&!ready()))return;
 const previous=current;
 current=id;let c=scents[id],parts=c.name.split(' ');
 const transition=['refract','slice','curtain'][effect++%3];
 frames.forEach((el,i)=>{
  el.className='frame'+(i===id?' on '+transition:i===previous?' behind':'')
 });
 schedule();
 hero.style.setProperty('--tone',c.tone);$('.index b').textContent='0'+(id+1);$('.track i').style.translate=(id*100)+'% 0';
 $('.scent').innerHTML='<h1><span>'+parts.shift()+'</span> <em>'+parts.join(' ')+'</em></h1><p>'+c.text+'</p>';
 chord()
}
$('.prev').onclick=()=>change(current-1);$('.next').onclick=()=>change(current+1);
addEventListener('keydown',e=>{if(dlg.open||scrollY>hero.offsetHeight*.6||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowRight')change(current+1);if(e.key==='ArrowLeft')change(current-1)});
let start;
hero.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
hero.addEventListener('touchcancel',()=>start=null);
hero.addEventListener('touchend',e=>{if(!start)return;let p=e.changedTouches[0],x=p.clientX-start.clientX,y=p.clientY-start.clientY;start=null;if(Math.abs(x)>46&&Math.abs(x)>1.65*Math.abs(y))change(current+(x<0?1:-1))},{passive:true});
const header=$('header'),bar=()=>header.classList.toggle('bar',scrollY>48);
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!reduce.matches){
 const glow=document.createElement('div');glow.className='glow';hero.append(glow);
 hero.addEventListener('pointermove',e=>{
  glow.style.setProperty('--x',e.clientX+'px');glow.style.setProperty('--y',e.clientY+scrollY+'px');
  glow.classList.toggle('active',e.clientX>innerWidth*.45)
 },{passive:true});
 hero.addEventListener('pointerleave',()=>glow.classList.remove('active'))
}
addEventListener('scroll',bar,{passive:true});bar();
$('.dust').innerHTML=Array.from({length:28},()=>'<i style="left:'+Math.random()*100+'%;top:'+Math.random()*110+'%;animation-delay:-'+Math.random()*10+'s"></i>').join('');
$('.products').innerHTML=scents.map((s,i)=>`<button class="product" data-id="${i}"><figure><img loading="lazy" src="still${i}.webp?v=2" alt=""><span class="round" aria-hidden="true">+</span></figure><span class="name">${s.name}</span><small>${s.family}</small><strong>от ${money(s.price[0])}</strong></button>`).join('');
if('IntersectionObserver' in window){
 let observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');observer.unobserve(e.target)}}),{rootMargin:'0px 0px -3% 0px'});
 all('.title,.products,.story>div,.montage').forEach(el=>{el.classList.add('reveal');observer.observe(el)})
}
function show(title,html){
 clearTimeout(timer);
 session++;$('#modalName').textContent=title;body.innerHTML=html;dlg.classList.remove('closing');
 if(!dlg.open){dlg.showModal();document.documentElement.classList.add('locked')}
 dlg.scrollTop=0;$('#close').focus({preventScroll:true});
 if(!reduce.matches)body.animate([{opacity:.3,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})
}
function closePanel(now=false){
 let id=++session;
 function finish(){if(id!==session)return;dlg.close();document.documentElement.classList.remove('locked');dlg.classList.remove('closing')}
 if(now||reduce.matches){finish();return}dlg.classList.add('closing');setTimeout(finish,230)
}
$('#close').onclick=()=>closePanel();dlg.oncancel=e=>{e.preventDefault();closePanel()};
dlg.onclick=e=>{if(e.target===dlg&&e.clientX<dlg.getBoundingClientRect().left)closePanel()};
function etch(canvas,i,letters){
 // Coordinates are measured on the square master, along the printed logo axis.
 const [x,y]=[[636,747],[645,805],[630,786]][i];
 canvas.width=canvas.height=1254;
 if(!letters)return;
 const ctx=canvas.getContext('2d');
 ctx.font='500 38px G, "Times New Roman", serif';
 const widths=[...letters].map(c=>ctx.measureText(c));
 const gap=6;
 let pos=x-(widths.reduce((sum,m)=>sum+m.width,0)+gap*(letters.length-1))/2;
 const gold=ctx.createLinearGradient(x-58,y-12,x+55,y+12);
 ['#d4a755','#ffdf93','#e4b761','#ffe3a2','#cf9849'].forEach((color,k)=>gold.addColorStop(k/4,color));
 ctx.fillStyle=gold;ctx.shadowOffsetY=1;ctx.shadowColor='#210d0470';ctx.shadowBlur=1;
 [...letters].forEach((c,j)=>{ctx.fillText(c,pos,y+12);pos+=widths[j].width+gap})
}
document.fonts.ready.then(()=>etch($('.montage canvas'),0,'A.V'));
function pick(i,engrave=false){
 const s=scents[i];let v=1;
 show('Extrait de parfum · 0'+(i+1),`
 <figure class="visual sample"><div class="glass"><img src="still${i}.webp?v=2" alt="Флакон ${s.name}"><canvas aria-hidden="true"></canvas></div></figure>
 <div class="info"><h2>${s.name}</h2><p class="sub">${s.family}</p>
 <div class="sizes" role="group" aria-label="Объём">${vol.map((ml,j)=>`<button data-vol="${j}" aria-pressed="${v===j}">${ml} мл</button>`).join('')}</div>
 <details ${engrave?'open':''} id="engrave"><summary>Гравировка на флаконе <small>Бесплатно</small></summary><label>До 3 букв или точек<input aria-label="Инициалы" maxlength="3" autocomplete="off" placeholder="A.V" spellcheck="false"></label><p class="hint" aria-live="polite"></p></details>
 <button class="cta ink" id="add">В корзину <span>${money(s.price[v])}</span></button>
 <p>${s.story}</p>
 <dl>${s.notes.map((n,k)=>'<div><dt>'+['Старт','Сердце','Шлейф'][k]+'</dt><dd>'+n+'</dd></div>').join('')}</dl>
 <button class="under" id="stage">Смотреть на витрине ${arrow}</button></div>`);
 const mark=$('#engrave input');
 mark.oninput=()=>{let raw=mark.value.toUpperCase();mark.value=raw.replace(/[^А-ЯЁA-Z.]/gu,'').slice(0,3);etch($('.visual canvas'),i,mark.value);$('.hint').textContent=raw===mark.value?'':'Подойдут русские и латинские буквы и точка.'};
 all('[data-vol]').forEach((el,j)=>el.onclick=()=>{v=j;all('[data-vol]').forEach((b,k)=>b.setAttribute('aria-pressed',j===k));$('#add span').textContent=money(s.price[v])});
 $('#add').onclick=()=>{
 const engraving=mark.value,existing=cart.find(x=>x.id===i&&x.v===v&&x.mark===engraving);
 if(existing)existing.q=Math.min(99,existing.q+1);else cart.push({id:i,v,mark:engraving,q:1});save();basket()
 };
 $('#stage').onclick=()=>{closePanel(true);change(i);window.scrollTo(0,0)}
}
function basket(){
 let total=cart.reduce((t,x)=>t+scents[x.id].price[x.v]*x.q,0);
 show('Ваша корзина',cart.length?`<div class="info">
 ${cart.map(({id,v,q,mark},j)=>`<div class="item"><img src="still${id}.webp?v=2" alt=""><div><h3>${scents[id].name}</h3><small>${vol[v]} мл${mark?' · '+mark:''}</small>
 <div class="row"><div class="step"><button data-dec="${j}" aria-label="Уменьшить количество">−</button>${q}<button data-inc="${j}" aria-label="Увеличить количество" ${q>=99?'disabled':''}>+</button></div><strong>${money(scents[id].price[v]*q)}</strong></div></div></div>`).join('')}
 <div class="row sum">Итого <strong>${money(total)}</strong></div><p class="sub">Демонстрационный заказ. Оплата и доставка отключены.</p>
 <button class="cta ink" id="finish">Завершить демозаказ ${arrow}</button>
 <a href="#collection" class="under">К коллекции</a></div>`:`<div class="info"><h2>Пока пусто</h2><p>Откройте коллекцию или пройдите короткий тест, чтобы найти свой аромат.</p><a class="cta ink" href="#collection">К коллекции ${arrow}</a><button class="under" data-quiz>Пройти тест</button></div>`);
 all('[data-dec],[data-inc]').forEach(el=>el.onclick=()=>{let j=Number(el.dataset.inc??el.dataset.dec);cart[j].q+=el.hasAttribute('data-inc')?1:-1;if(cart[j].q===0)cart.splice(j,1);save();let y=dlg.scrollTop;basket();dlg.scrollTop=y});
 if($('#finish'))$('#finish').onclick=()=>{cart=[];save();show('Vespra',`<div class="info"><h2>Merci!</h2><p>Демонстрация завершена. Деньги не списаны, заказ не отправлен.</p><a class="under" href="#home">На главную ${arrow}</a></div>`)}
}
const questions=[
 ['Где проведём вечер?',['В саду у старой виллы','На пустом пляже','У камина в шале']],
 ['К чему хочется прикоснуться?',['К прохладному льну','К мягкой замше','К алому шёлку']],
 ['Что останется на коже?',['Тёплое дерево и ваниль','Пряность и цветы','Морская свежесть']]
];
function quiz(chosen=[]){
 let k=chosen.length;
 if(k===3){
 const id=chosen.find(x=>chosen.filter(y=>y===x).length>=2)??chosen[2],s=scents[id];
 show('Ваш аромат',`<figure class="visual"><img src="scene${id}.webp?v=2" alt="${s.name}"></figure><div class="info"><h2>${s.name}</h2><p>${s.story}</p><button class="cta ink" data-id="${id}">Выбрать объём ${arrow}</button><button class="under" data-quiz>Пройти ещё раз</button></div>`);return}
 let [question,options]=questions[k];
 show('Подбор аромата · 0'+(k+1)+' / 03',`<div class="info"><div class="qtitle">${question}</div>${options.map((a,i)=>'<button class="option" data-opt="'+((i+k)%3)+'">'+a+arrow+'</button>').join('')}${k?'<button class="under" id="back">Назад</button>':''}</div><img class="mood" alt="" src="still${[4,3,5][k]}.webp?v=2">`);
 all('[data-opt]').forEach(el=>el.onclick=()=>quiz([...chosen,+el.dataset.opt]));if(k)$('#back').onclick=()=>quiz(chosen.slice(0,-1))
}
$('#menu').onclick=()=>show('Vespra',`<div class="info"><a href="#collection" class="option">Коллекция ${arrow}</a><button class="option" data-quiz>Подбор аромата ${arrow}</button><a href="#maison" class="option">О доме ${arrow}</a><button class="option" data-cart>Корзина ${arrow}</button></div>`);
$('#discover').onclick=()=>pick(current);$('#personal').onclick=()=>pick(0,true);
document.addEventListener('click',e=>{
 let el=e.target.closest('button,a');if(!el)return;
 if(el.matches('dialog a'))closePanel(true);
 if(el.hasAttribute('data-cart'))basket();
 if(el.hasAttribute('data-quiz'))quiz();
 if(el.hasAttribute('data-id'))pick(+el.dataset.id)
});
