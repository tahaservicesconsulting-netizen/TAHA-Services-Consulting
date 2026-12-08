const $=id=>document.getElementById(id);
let WA='221769315518',EMAIL='khadysakho6@gmail.com';
const ICONS=['M6 50h44M10 50V24L28 8l18 16v26M22 50V34h12v16','M8 8h40v40H8zM8 28h24M32 8v40M32 36h16','M14 6h20l10 10v34H14zM34 6v10h10M21 28h16M21 36h16M21 44h10'];
const esc=(s='')=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeURL=(s='')=>{s=String(s).trim();if(!s)return '';
 if(/^[a-z][a-z0-9+.-]*:/i.test(s)||s.startsWith('//')){try{const u=new URL(s,location.href);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}}
 return encodeURI(s)}; // chemin relatif du site (ex. images/projets/villa.jpg)

// Menu mobile et année
const burger=$('burger'),nav=$('nav');
burger?.addEventListener('click',()=>burger.setAttribute('aria-expanded',nav.classList.toggle('open')));
document.querySelectorAll('.y').forEach(e=>e.textContent=new Date().getFullYear());

// Contenu géré depuis l'administration (Supabase)
async function loadContent(){
 if(typeof db==='undefined'||!db)return;
 if($('serviceGrid')){
  const {data}=await db.from('services').select('title,description,sort_order').eq('active',true).order('sort_order');
  if(data?.length)$('serviceGrid').innerHTML=data.map((s,i)=>`<article class="svc"><svg viewBox="0 0 56 56"><path d="${ICONS[i%3]}"/></svg><h3>${esc(s.title)}</h3><p>${esc(s.description)}</p></article>`).join('');
 }
 if($('realGrid')){
  const LABEL={immeubles:'Immeuble',villas:'Villa',plans:'Plan',sites:'Commerce et site'};
  const {data}=await db.from('realisations').select('title,description,location,image_url,category').eq('active',true).order('sort_order').order('created_at',{ascending:false});
  if(data?.length){
   // le contenu géré dans l'administration remplace la galerie intégrée à la page
   $('realGrid').innerHTML=data.map(r=>{const u=safeURL(r.image_url||'');const sub=[r.description||LABEL[r.category]||'',r.location].filter(Boolean).map(esc).join(' · ');return `<article class="card" data-cat="${esc(r.category||'')}">${u?`<button type="button" data-full="${u}" data-alt="${esc(r.title)}" aria-label="Agrandir : ${esc(r.title)}"><img src="${u}" alt="${esc(r.title)}" loading="lazy"></button>`:''}<div><h3>${esc(r.title)}</h3><p>${sub}</p></div></article>`}).join('');
   $('demoNote')?.remove();
  }
 }
 const {data:st}=await db.from('site_settings').select('*').eq('id',1).maybeSingle();
 if(!st)return;
 if(st.address)document.querySelectorAll('.js-addr').forEach(e=>e.textContent=st.address);
 if(st.phone)document.querySelectorAll('.js-phone').forEach(a=>{a.textContent=st.phone;a.href='tel:'+st.phone.replace(/[^\d+]/g,'')});
 if(st.email){EMAIL=st.email;document.querySelectorAll('.js-email').forEach(a=>{a.textContent=st.email;a.href='mailto:'+st.email})}
 if(st.whatsapp){WA=String(st.whatsapp).replace(/\D/g,'');document.querySelectorAll('.js-wa').forEach(a=>a.href='https://wa.me/'+WA)}
}

// Agrandissement des photos
const box=$('lightbox');
if(box){
 document.addEventListener('click',e=>{const b=e.target.closest('button[data-full]');if(!b)return;const i=box.querySelector('img');i.src=b.dataset.full;i.alt=b.dataset.alt;box.showModal()});
 box.addEventListener('click',e=>{if(e.target===box||e.target.tagName==='BUTTON')box.close()});
}

// Formulaire de contact
const form=$('contactForm');
if(form){
 const fb=$('formFeedback');
 const text=fd=>`Bonjour, je suis ${fd.get('name')} (${fd.get('phone')}). ${fd.get('message')}`;
 $('waBtn').addEventListener('click',()=>{if(!form.reportValidity())return;window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(text(new FormData(form))),'_blank','noopener')});
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  const fd=new FormData(form);
  if(fd.get('website'))return; // champ piège anti-spam
  if(typeof db==='undefined'||!db){fb.textContent="L'envoi par formulaire n'est pas encore activé. Utilisez le bouton WhatsApp ou écrivez-nous par e-mail.";return}
  const btn=form.querySelector('button[type=submit]');btn.disabled=true;
  const {error}=await db.from('messages').insert({name:fd.get('name'),phone:fd.get('phone'),email:fd.get('email')||null,message:fd.get('message')});
  btn.disabled=false;
  if(error) {
    console.error("Erreur Supabase lors de l'envoi :", error);
    fb.textContent = "Impossible d'envoyer le message. Réessaie plus tard.";
}
  else{fb.textContent='Votre message a bien été envoyé. Merci, nous vous répondons rapidement.';form.reset()}
 });
}

// Animations : ombre de l'en-tête et apparition au défilement
const head=document.querySelector('header');
const onScroll=()=>head.classList.toggle('scrolled',scrollY>8);onScroll();addEventListener('scroll',onScroll,{passive:true});
document.querySelectorAll('.cols,.steps,.gal').forEach(e=>e.classList.add('stagger'));
const targets=document.querySelectorAll('main section:not(.hero):not(.banner) .wrap > *:not(.stagger),.stagger');
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
 targets.forEach(t=>{if(!t.classList.contains('stagger'))t.classList.add('reveal');io.observe(t)});
}else targets.forEach(t=>t.classList.add('in'));
// Filtres de la galerie
const filt=document.querySelector('.filters');
filt?.addEventListener('click',e=>{const b=e.target.closest('button[data-f]');if(!b)return;filt.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));const f=b.dataset.f;document.querySelectorAll('#realGrid .card').forEach(c=>c.hidden=f!=='all'&&c.dataset.cat!==f)});
loadContent();
