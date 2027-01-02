import { site } from "./site";
import { BOOKING_CONTEXT } from "./booking-context";

/**
 * The production equivalent of the approved preview's site.js.
 * Page scripts extracted from the preview call window.CHC.*, so the same
 * API surface is provided here with data generated from lib/site.ts.
 * Serialized once at build time; keep it dependency-free plain JS.
 */

const dev = process.env.NODE_ENV !== "production";

const bctxJs = JSON.stringify(BOOKING_CONTEXT).replace(/</g, "\\u003c");

const places = site.opd.map((o) => ({
  id: o.id,
  k: o.label,
  n: o.brandName,
  v: o.venue,
  town: o.town.startsWith("[CONFIRM") ? "town to be confirmed" : o.town,
  slots: o.sessions,
  // site.weekly is Mon-first; JS getDay() is Sun-first
  days: o.weekly
    .map((v, i) => (v === 1 ? (i + 1) % 7 : -1))
    .filter((v) => v >= 0),
  rule:
    o.daysConfirm && o.days.startsWith("[CONFIRM")
      ? "Days to be confirmed"
      : o.days,
  confirm: dev && o.daysConfirm,
}));

const placesJs = JSON.stringify(places).replace(/</g, "\\u003c");

export const CHC_RUNTIME = `(function(){
var R=document.documentElement;R.classList.add('js');
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
var WA='${site.whatsapp}';
/* a question sent from a page names that page, so the clinic knows the source */
function fromPage(m){if(!m||/chiragheartcare\\.com|page:/i.test(m)||/:\\s*$/.test(m))return m;
  var h=document.querySelector('main h1');return h?m+'\\nPage: '+h.textContent.replace(/\\s+/g,' ').trim():m}
function wa(m){m=fromPage(m);return 'https://wa.me/'+WA+(m?'?text='+encodeURIComponent(m):'')}
function ist(){return new Date(Date.now()+(330+new Date().getTimezoneOffset())*60000)}
var PLACES=${placesJs};
function runsOn(p,d){return p.days.indexOf(d.getDay())>-1}
function fmt(x){var h=Math.floor(x/60),m=x%60,ap=h>=12?'pm':'am';return(h%12||12)+(m?':'+(m<10?'0':'')+m:'')+' '+ap}
function status(id){var d=ist(),m=d.getHours()*60+d.getMinutes(),open=[],next=null,L=id?PLACES.filter(function(p){return p.id===id}):PLACES;
  L.forEach(function(p){if(runsOn(p,d))p.slots.forEach(function(s){if(m>=s[0]&&m<s[1])open.push({p:p,s:s})})});
  for(var k=0;k<40&&!next;k++){var dd=new Date(d.getTime()+k*864e5);
    L.forEach(function(p){if(!runsOn(p,dd))return;p.slots.forEach(function(s){if(k===0&&s[0]<=m)return;var t=k*1440+s[0]-m;if(!next||t<next.t)next={p:p,s:s,t:t,day:k,date:dd}})})}
  return{open:open,next:next,now:d,min:m}}
/* Named events with the page path. gtag exists only after cookie consent;
   before that the event stays in the page's own dataLayer. */
function track(n,p){p=p||{};p.page_path=location.pathname;
  if(typeof window.gtag==='function')window.gtag('event',n,p);
  else{window.dataLayer=window.dataLayer||[];var e={event:n};for(var k in p)e[k]=p[k];window.dataLayer.push(e)}}
window.CHC={reduce:reduce,clamp:clamp,wa:wa,ist:ist,PLACES:PLACES,runsOn:runsOn,fmt:fmt,status:status,track:track};
/* everything below needs the parsed DOM; this script sits at body top */
function ready(fn){if(document.readyState!=='loading')fn();else document.addEventListener('DOMContentLoaded',fn)}
ready(function(){
/* reveals and counters */
function count(el){var to=+el.getAttribute('data-count'),t0=null,dur=1400;
  if(reduce){el.textContent=to;return}
  function st(t){if(!t0)t0=t;var k=clamp((t-t0)/dur,0,1);k=1-Math.pow(1-k,3);el.textContent=Math.round(to*k);if(k<1)requestAnimationFrame(st)}
  requestAnimationFrame(st)}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');
  if(e.target.hasAttribute('data-count'))count(e.target);io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
document.querySelectorAll('.rv,.rise,.strip,[data-count],.inview').forEach(function(el){
  if(reduce){el.classList.add('in');if(el.hasAttribute('data-count'))el.textContent=el.getAttribute('data-count')}
  else io.observe(el)});
/* faq accordions: opening one item closes the rest of its .qa/.gfaq block.
   capture phase catches details.toggle even where it does not bubble, and
   delegation covers faq markup injected later by any page script */
document.addEventListener('toggle',function(e){var d=e.target;
  if(d.nodeName!=='DETAILS'||!d.open)return;
  var g=d.closest('.qa,.gfaq');if(!g)return;
  [].forEach.call(g.querySelectorAll('details[open]'),function(o){if(o!==d)o.open=false})},true);
/* live OPD chips */
function live(){var s=status();document.querySelectorAll('[data-live]').forEach(function(el){
  /* data-live="raipur" or "bhilai" shows that centre only */
  var id=el.getAttribute('data-live');if(id){var q=status(id);
    if(q.open.length)el.innerHTML='<i class="pip on"></i>Open now, until '+fmt(q.open[0].s[1]);
    else if(q.next){var w=q.next.day===0?'today':q.next.day===1?'tomorrow':q.next.date.toLocaleDateString('en-IN',{weekday:'long'});el.innerHTML='<i class="pip"></i>Next OPD '+w+' at '+fmt(q.next.s[0])}
    return}
  if(s.open.length){var o=s.open[0];el.innerHTML='<i class="pip on"></i>Open now at '+o.p.n+' ('+o.p.v+'), until '+fmt(o.s[1])}
  else if(s.next){var n=s.next,when=n.day===0?'today':n.day===1?'tomorrow':n.date.toLocaleDateString('en-IN',{weekday:'long'});
    el.innerHTML='<i class="pip"></i>Next OPD '+when+' at '+fmt(n.s[0])+', '+n.p.n+(n.p.confirm?' <span class="confirm">CONFIRM</span>':'')}})}
setInterval(live,60000);
/* analytics events: gtag is present only after cookie consent */
function placeOf(el){var s=el.closest('form')?'booking_form':el.closest('header')?'header':el.closest('footer')?'footer':el.closest('main,section');return s?(s.id||'page'):'page'}
/* ---------- booking: M6 behaviour around the preview's live message ---------- */
var BCTX=${bctxJs};
var DAYN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function bookingCtx(){try{var q=new URL(location.href).searchParams.get('for');
  if(q)return BCTX[q.endsWith('/')?q:q+'/']||BCTX[q];
  var r=new URL(document.referrer);if(r.origin===location.origin)return BCTX[r.pathname.endsWith('/')?r.pathname:r.pathname+'/']}catch(e){}return null}
function bookInit(form){
  var F=function(i){return form.querySelector('#'+i)};
  var send=[].slice.call(document.querySelectorAll('#send,#send2'));
  /* error summary */
  var box=document.createElement('div');box.className='berr';box.setAttribute('role','alert');box.hidden=true;
  box.innerHTML='<b tabindex="-1">Please check these details</b><ul></ul>';
  form.insertBefore(box,form.firstChild);
  function showErrs(list){box.querySelector('ul').innerHTML=list.map(function(x){return '<li><a href="#" data-f="'+x[0]+'">'+x[1]+'</a>'}).join('');box.hidden=false;
    box.querySelectorAll('a[data-f]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var t=F(a.getAttribute('data-f'));if(t){
      var pane=t.closest&&t.closest('.pane');
      if(pane){var ps=[].slice.call(form.querySelectorAll('.pane')),sb=document.querySelectorAll('#steps3 button')[ps.indexOf(pane)];if(sb)sb.click()}
      t.focus();if(t.type==='checkbox')t.parentNode.style.color='var(--accent)';else t.style.borderColor='var(--accent)'}})});
    box.querySelector('b').focus()}
  function hideErrs(){box.hidden=true}
  function place(){var lb=form.querySelector('#locs [aria-checked="true"]');
    if(lb){var kids=[].slice.call(lb.parentNode.children);return PLACES[kids.indexOf(lb)]}
    var w=F('f-where');if(w)return PLACES[w.selectedIndex]||PLACES[0];return PLACES[0]}
  /* under-18 guardian fields */
  var guardW=form.querySelector('#guardW'),minor=F('f-minor'),ageEl=F('f-age');
  function syncGuard(){var a=parseInt(ageEl&&ageEl.value,10);
    var need=(minor&&minor.checked)||(a>0&&a<18);if(guardW)guardW.hidden=!need}
  if(ageEl)ageEl.addEventListener('input',syncGuard);
  if(minor)minor.addEventListener('change',syncGuard);syncGuard();
  /* date bounds: today to +60 days */
  var day=F('f-day'),now=ist();
  if(day){day.min=now.toISOString().slice(0,10);day.max=new Date(now.getTime()+60*864e5).toISOString().slice(0,10)}
  function val(){var e=[],t;
    t=(F('f-name')||{value:''}).value.trim();if(t.length<2)e.push(['f-name',"Please write the patient's name."]);
    var a=parseInt((F('f-age')||{value:''}).value,10),m=minor&&minor.checked;
    if(a>0&&a<18&&!m)e.push(['f-minor','For a patient under 18, please tick the under-18 box and add a parent or guardian.']);
    if(m&&(F('f-guard')||{value:''}).value.trim().length<2)e.push(['f-guard',"Please write the parent or guardian's name."]);
    if(day&&day.value){var d=new Date(day.value+'T00:00:00Z');
      if(day.value<day.min)e.push(['f-day','Please choose today or a coming day.']);
      else if(day.value>day.max)e.push(['f-day','Please choose a date within the next 60 days.']);
      else{var p=place();if(p&&!runsOn(p,d))e.push(['f-day',"${site.person.name} does not consult on "+DAYN[d.getUTCDay()]+"s. Please choose another day."])}}
    var ok=F('f-ok');if(ok&&!ok.checked)e.push(['f-ok','Please tick the consent box so the clinic can contact you.']);
    return e}
  function withGuardian(url){var g=(F('f-guard')||{value:''}).value.trim();if(!g)return url;
    try{var u=new URL(url),t=u.searchParams.get('text')||'';
      var gl='*Guardian:* '+g.replace(/[*_~\x60]/g,' ');
      if(t.indexOf('*Visit:*')>-1)t=t.replace('*Visit:*',gl+'\\n*Visit:*');
      else if(t.indexOf('*Where:*')>-1)t=t.replace('*Where:*',gl+'\\n*Where:*');
      t=t.replace('Sent from chiragheartcare.com',"I am the patient's parent or guardian, and I agree to be contacted about this appointment.\\nSent from chiragheartcare.com");
      u.searchParams.set('text',t);return u.toString()}catch(e){return url}}
  function sentPanel(url){var row=form.querySelector('.nav2')||send[0].parentNode;
    var p=document.createElement('div');p.className='bsent';p.setAttribute('role','status');p.setAttribute('aria-live','polite');
    p.innerHTML='<b tabindex="-1">Your message is ready in WhatsApp</b><p>Press Send in WhatsApp to request your appointment. ${site.person.name}&rsquo;s team will confirm your time by WhatsApp or phone.</p><div class="brow"><a class="btn btn-red" href="'+url+'" target="_blank" rel="noopener">Open WhatsApp again</a><button type="button" class="btn btn-line">Edit details</button><a class="bquiet" href="tel:${site.phone.e164}">No WhatsApp? Call ${site.phone.short}</a></div>';
    row.parentNode.insertBefore(p,row);row.hidden=true;p.querySelector('b').focus();
    p.querySelector('button').addEventListener('click',function(){p.remove();row.hidden=false})}
  send.forEach(function(a){a.addEventListener('click',function(e){
    var hp=form.querySelector('input[name="website"]');
    if(hp&&hp.value){e.preventDefault();e.stopImmediatePropagation();return}
    var errs=val();
    if(errs.length){e.preventDefault();e.stopImmediatePropagation();showErrs(errs);return}
    if(navigator.onLine===false){e.preventDefault();e.stopImmediatePropagation();showErrs([['f-name','You are offline. Your details are still here. Connect to the internet and press Send again.']]);return}
    hideErrs();
    if(minor&&minor.checked)a.href=withGuardian(a.href);
    track('form_submit',{form_type:'booking_whatsapp'});
    track('generate_lead',{form_type:'booking_whatsapp'});
    sentPanel(a.href)},true)});
  /* prefill from the page the visitor came from */
  var cx=bookingCtx();
  if(cx){
    if(cx.note){var nt=F('f-note');if(nt&&!nt.value){nt.value=cx.note;nt.dispatchEvent(new Event('input',{bubbles:true}))}}
    if(cx.reason){var sel=F('f-why');
      if(sel&&[].some.call(sel.options,function(o){return o.text===cx.reason})){sel.value=cx.reason;sel.dispatchEvent(new Event('change',{bubbles:true}))}
      [].forEach.call(form.querySelectorAll('#why button'),function(b){if(b.textContent.trim()===cx.reason)b.click()})}}
  /* a no-JS POST that failed validation comes back with ?bf=field|message pairs */
  try{var bfs=new URL(location.href).searchParams.get('bf');
    if(bfs){var l=bfs.split(',').map(function(p){var i=p.indexOf('|');
      return [p.slice(0,i),decodeURIComponent(p.slice(i+1))]}).filter(function(x){return x[0]&&x[1]});
      if(l.length)showErrs(l)}}catch(e){}
}
/* element bindings re-run on client-side navigation: the page's markup is
   replaced per route, so wa links, trackers, magnetic buttons and the
   booking form must be (re)bound. Guards make every bind idempotent. */
function initPage(){
  /* wa.me links carry their message in data-wa; href is a crawlable placeholder */
  document.querySelectorAll('a[data-wa]').forEach(function(a){a.href=wa(a.getAttribute('data-wa'))});
  live();
  document.querySelectorAll('a[href^="tel:"]').forEach(function(a){if(a.__t)return;a.__t=1;
    a.addEventListener('click',function(){track('click_call',{placement:placeOf(a)})})});
  document.querySelectorAll('a[href*="google.com/maps"],a[href*="maps.app.goo.gl"]').forEach(function(a){if(a.__t)return;a.__t=1;
    a.addEventListener('click',function(){track('directions_click',{placement:placeOf(a)})})});
  document.querySelectorAll('a[href="/book/"],a[href="#book"]').forEach(function(a){if(a.__t)return;a.__t=1;
    a.addEventListener('click',function(){track('book_click',{placement:placeOf(a)})})});
  document.querySelectorAll('a[data-wa],a[href*="wa.me"]').forEach(function(a){if(a.__t)return;a.__t=1;
    a.addEventListener('click',function(){track('click_whatsapp',{placement:placeOf(a)})})});
  if(!reduce&&matchMedia('(pointer:fine)').matches){document.querySelectorAll('.mag').forEach(function(b){if(b.__m)return;b.__m=1;
    b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();
      b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.18)+'px,'+((e.clientY-r.top-r.height/2)*.28)+'px)'});
    b.addEventListener('pointerleave',function(){b.style.transform=''})})}
  var bf=document.getElementById('bform');if(bf&&!bf.__i){bf.__i=1;bookInit(bf)}
}
initPage();
document.addEventListener('chc:route',initPage);
});
})();`;
