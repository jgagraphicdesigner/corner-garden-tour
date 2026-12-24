'use strict';
const embedded=null;
const url=id=>embedded?embedded[id]:'images/'+id+'.jpg';
const views=[
 {id:'garden',group:'garden',name:'The side garden',start:'The side',end:'garden',summary:'A path beside the lawn leads to a quiet seat under the palms.',detail:'Pale stepping stones lead from the carport to a stone bench. This view leaves out the front wall so you can see the full lawn.',alt:'Sunlit lawn between a palm, stone bench and white frangipani',crop:'50% 54%',mobile:'56%'},
 {id:'entrance',group:'house',name:'The front door',start:'The front',end:'door',summary:'A place to sit on the left and a separate gate to the carport on the right.',detail:'The black side gate sits beside the downpipe. The chair and table stay on the opposite side of the main door.',alt:'Closed black side gate to the right of the blue main door, with clipped hedges and a café chair',crop:'50% 57%',mobile:'68%'},
 {id:'front',group:'house',name:'Street view',start:'Street',end:'view',summary:'Clipped hedges frame the open approach to the right-hand home.',detail:'The tall black gate closes across the driveway. Illuminated steps lead straight to the main door. The home on the left belongs to the neighbor.',alt:'Blue duplex with open steps and black driveway gate on the right-hand home',crop:'50% 63%',mobile:'64%'},
 {id:'corner',group:'wall',name:'The street corner',start:'The street',end:'corner',summary:'The privacy wall turns the corner with two rows of open breeze blocks.',detail:'A solid lower wall screens the lawn. Two rows of diagonal openings near the top let air through, with a slim black cap above.',alt:'A white concrete wall wraps around the corner under two rows of angled breeze blocks',crop:'50% 54%',mobile:'57%'},
 {id:'side-wall',group:'wall',name:'The side wall',start:'The side',end:'wall',summary:'Low shrubs and ornamental grasses follow the length of the wall.',detail:'Black sconces repeat along the side street. A narrow border of pale pebbles separates the planted edge from the pavement.',alt:'The full length of the vented side wall with small black lights and trimmed shrubs',crop:'50% 56%',mobile:'43%'},
 {id:'carport',group:'house',name:'From the carport',start:'From the',end:'carport',summary:'The covered drive opens onto a strip of stone and grass.',detail:'A single slab crosses the planting strip to meet the garden path. The center of the lawn stays open.',alt:'The view from the covered parking bay across the lawn to the garden wall',crop:'50% 60%',mobile:'45%'},
 {id:'overhead',group:'garden',name:'From above',start:'From',end:'above',summary:'A look at how the carport, lawn and corner wall fit together.',detail:'The L-shaped boundary follows the streets. The path hugs the parking bay and the bench faces the front of the lot. This aerial angle is reconstructed.',alt:'Aerial view of the carport and rectangular garden with an L-shaped perimeter wall',crop:'50% 53%',mobile:'61%'},
 {id:'evening',group:'garden',name:'Garden at dusk',start:'Garden at',end:'dusk',summary:'Warm pools of light pick out the path and the frangipani canopy.',detail:'Low lights mark the route to the bench. Uplighting at the base of the trees brings the branches into view after sunset.',alt:'The garden at dusk with small path lights and an illuminated frangipani tree',crop:'50% 52%',mobile:'60%'}
];
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const pair=n=>String(n).padStart(2,'0');
const viewer=$('#viewer'), cover=$('.cover'), gatePhoto=$('#gatephoto'), entrance=views.findIndex(v=>v.id==='entrance');
const openAlt='Side gate open between the front landing and the covered parking bay';
let current=0, timer=null, gate='entrance', large=0, variant=false, sequence=views.map((_,i)=>i);
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
all('[data-src]').forEach(img=>img.src=url(img.dataset.src));
views.forEach((v,i)=>{
 const img=new Image();
 img.alt=''; img.fetchPriority=i?'low':'high'; img.src=url(v.id);
 img.style.setProperty('--crop',v.crop);img.style.setProperty('--mobile',v.mobile);
 $('.slides').append(img);
 const b=document.createElement('button');
 b.ariaLabel='Show '+v.name;b.title=v.name;
 b.innerHTML='<img alt="">'; b.firstChild.src=url(v.id);
 b.onclick=()=>{stop();show(i)};
 $('.thumbs').append(b);
 const card=document.createElement('button');card.className='tile';card.dataset.group=v.group;
 card.innerHTML='<span class="photo"><img alt="" loading="lazy"><span class="zoom">'+icon('expand')+'</span></span><span class="name">'+v.name+'</span>';
 card.querySelector('img').src=url(v.id);
 card.onclick=()=>openView(i,false,true);
 $('.gallery').append(card);
});
function show(i){
 current=(i+views.length)%views.length;
 const v=views[current];
 all('.slides img').forEach((e,j)=>e.classList.toggle('visible',j===current));
 all('.thumbs button').forEach((b,j)=>b.setAttribute('aria-pressed',j===current));
 $('#current').textContent=pair(current+1);
 $('.track i').style.width=(current+1)/views.length*100+'%';
 $('h1').innerHTML=v.start+' <em>'+v.end+'</em>';
 $('#summary').textContent=v.summary;
}
show(0);
function stop(){
 clearInterval(timer);timer=null;
 $('.play use').setAttribute('href','#play');$('.play span').textContent='Play tour';
 $('.copy').setAttribute('aria-live','polite');
}
$('.play').onclick=()=>{
 if(timer){stop();return}
 menu(false);$('.play use').setAttribute('href','#pause');$('.play span').textContent='Pause';
 $('.copy').setAttribute('aria-live','off');
 show(current+1);
 timer=setInterval(()=>show(current+1),5500);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
new IntersectionObserver(([v])=>{if(v.intersectionRatio<.45){stop();menu(false)}},{threshold:[.45]}).observe(cover);
function move(step){
 stop();
 if(viewer.open){
  const next=sequence[(sequence.indexOf(large)+step+sequence.length)%sequence.length];
  display(next,false);
 }else show(current+step);
}
all('.prev').forEach(b=>b.onclick=()=>move(-1));all('.next').forEach(b=>b.onclick=()=>move(1));
$('.full').onclick=()=>openView(current);
function menu(open){
 $('#menu').classList.toggle('open',open);
 const toggle=$('.mobiletoggle');
 toggle.setAttribute('aria-expanded',open);
 toggle.setAttribute('aria-label',open?'Close menu':'Open menu');
 toggle.querySelector('use').setAttribute('href',open?'#close':'#bars');
}
$('.mobiletoggle').onclick=()=>menu(!$('#menu').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('.mobiletoggle'))menu(false);if(e.target.closest('.phone-links'))stop()});
all('nav a').forEach(a=>a.addEventListener('click',stop));
function gateState(id){
 gate=id;
 const opened=id==='entrance-open';
 all('[data-gate]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.gate===id));
 const img=gatePhoto.querySelector('img');
 img.src=url(id);img.alt=opened?openAlt:views[entrance].alt;
 $('#gatenote').textContent=opened?'The gate swings toward the hedge, leaving the path beside the downpipe open.':'The lock sits beside the downpipe, with the hinges on the outer column.';
}
all('[data-gate]').forEach(b=>b.onclick=()=>gateState(b.dataset.gate));
gateState(gate);
gatePhoto.onclick=()=>openView(entrance,gate==='entrance-open');
all('[data-filter]').forEach(b=>b.onclick=()=>{
 const filter=b.dataset.filter;
 all('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',el===b));
 all('.tile').forEach(tile=>tile.hidden=filter!=='all'&&tile.dataset.group!==filter);
});
function openView(index,opened=false,filtered=false){
 stop();menu(false);
 sequence=views.map((_,i)=>i).filter(i=>!filtered||!all('.tile')[i].hidden);
 display(index,opened);
 viewer.showModal();
}
function display(i,opened){
 large=i;variant=opened;
 const v=views[i], id=variant?'entrance-open':v.id;
 $('#count').textContent=pair(sequence.indexOf(i)+1)+' / '+pair(sequence.length);
 $('#big').src=url(id);$('#big').alt=variant?openAlt:v.alt;
 $('.save').href=url(id);$('.save').download='corner-garden-'+id+'.jpg';
 $('#vtitle').textContent=variant?'The open side gate':v.name;
 $('.detail').textContent=variant?'The open gate rests beside the hedge. Verify the clear width between the downpipe and the column, including space for the gate frame.':v.detail;
 $('.gate').hidden=i!==entrance;$('.gate').textContent=variant?'Show gate closed':'Show gate open';
}
$('.gate').onclick=()=>display(entrance,!variant);
$('.close').onclick=()=>viewer.close();
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')menu(false);
 if(e.target.matches('input')||e.ctrlKey||e.altKey||e.metaKey)return;
 if($('#enlarged').open)return;
 if(!viewer.open&&cover.getBoundingClientRect().bottom<innerHeight*.55)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
});
for(const el of [cover,$('.stage')]){
 let point;
 el.addEventListener('touchstart',e=>{point=e.touches.length===1?e.touches[0]:null},{passive:true});
 el.addEventListener('touchend',e=>{
  if(!point)return;
  const dx=e.changedTouches[0].clientX-point.clientX,dy=e.changedTouches[0].clientY-point.clientY;
  if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5)move(dx<0?1:-1);
  point=null;
 },{passive:true});
}

function connectSlider(frame){
 const el=frame.querySelector('.comparison'), slider=el.querySelector('input');
 const left=el.querySelector('.dlabel'),right=el.querySelector('.nlabel'),controls=frame.querySelectorAll('[data-cut]');
 const refresh=()=>{
  const n=Number(slider.value);
  el.style.setProperty('--cut',n+'%');
  left.hidden=n<21;right.hidden=n>79;
  slider.setAttribute('aria-valuetext',n+'% '+left.textContent+', '+(100-n)+'% '+right.textContent);
  if(n===0||n===100)el.dataset.edge=n?'right':'left';else delete el.dataset.edge;
  controls.forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.cut)===n));
 };
 function choose(value){slider.value=value;refresh()}
 slider.oninput=refresh;
 controls.forEach(b=>b.onclick=()=>choose(b.dataset.cut));
 refresh();return choose;
}
connectSlider($('#light'));
const options={
 house:['before-house','front','Street photo of the right-hand home and bare front yard','Proposed hedges, steps, driveway gate and garden wall','The right-hand home is the project. The street photo was edited with AI to remove people and obscure the motorcycle plate.'],
 lot:['before-lot','garden','Unlandscaped end lot beside the carport','Lawn with stepping stones, bench, palms and flowering tree','The proposed view leaves out the front wall so you can see the path, lawn and planting.'],
 overhead:['overhead','shop-overhead','Garden and vented perimeter wall from above','A deeper dual storefront beside the driveway with a short pine at the back right','The shop takes up the front strip of lawn. A short pine stays in the back-right corner, and the path leads to the rear door.'],
 front:['front','shop-front','Street view with the garden wall','Street view with the meat shop and sari-sari store','The black roof trim lines up with the steel over the driveway. Both shops face the street under a shared canopy.'],
 corner:['corner','shop-corner','Vented front wall at the corner','Meat display and a separate sari-sari service hatch beside the post','The refrigerated display is on the left. Beside the grocery window, the glass entry gives a view of the children’s clothing rail.'],
 inside:[null,'shop-inside','','Cutaway showing an L-shaped meat room, sink on the left and open doorway onto the rear aisle','The sink is inside the meat shop on the left. An open doorway at the right end of the partition leads to the rear aisle and garden exit.']
};
const big=$('#enlarged');let returnTo,restoreFocus;
all('.study').forEach(section=>{
 const frame=section.querySelector('.study-frame'), choose=connectSlider(frame),holder=section.querySelector('.compare-holder');
 const before=frame.querySelector('.existing'),after=frame.querySelector('.proposed');
 const buttons=[...section.querySelectorAll('[data-angle]')],save=frame.querySelector('.get-render');
 let title='';
 function select(b){
  const [a,z,first,last,note]=options[b.dataset.angle];
  buttons.forEach(x=>x.setAttribute('aria-pressed',x===b));
  title=(section.id==='shop'?'V2 · ':'Before & after · ')+b.textContent;
  section.querySelector('.info-note').textContent=note;
  frame.classList.toggle('solo',!a);
  frame.classList.add('loading');
  const requestId=b.dataset.angle;
  frame.dataset.active=requestId;
  if(a)before.src=url(a);else before.removeAttribute('src');
  before.alt=first;after.alt=last;after.src=url(z);
  after.loading='eager';before.loading='eager';
  Promise.allSettled((a?[before,after]:[after]).map(im=>im.decode())).then(()=>{
   if(frame.dataset.active===requestId)frame.classList.remove('loading');
  });
  choose(section.id==='shop'?0:50);
  save.href=url(z);save.download='corner-garden-'+z+'.jpg';
 }
 buttons.forEach(b=>b.onclick=()=>select(b));
 select(buttons[0]);
 frame.querySelector('.enlarge').onclick=e=>{
  stop();returnTo=holder;restoreFocus=e.currentTarget;
  holder.style.height=holder.offsetHeight+'px';
  big.querySelector('.bigbar span').textContent=title;
  big.querySelector('.bigslot').append(frame);big.showModal();
 };
});
$('.close-compare').onclick=()=>big.close();
big.onclose=()=>{
 returnTo.append(big.querySelector('.study-frame'));
 returnTo.style.height='';restoreFocus.focus({preventScroll:true});
};
function linkedView(){
 const view={'#inside':'inside','#storefront':'corner','#street':'front','#shop':'overhead','#lot':'lot','#house':'house'}[location.hash];
 if(!view)return;
 const btn=$('[data-angle="'+view+'"]');
 btn.click();
 requestAnimationFrame(()=>btn.closest('section').scrollIntoView({behavior:'instant'}));
}
window.addEventListener('hashchange',linkedView);
linkedView();

