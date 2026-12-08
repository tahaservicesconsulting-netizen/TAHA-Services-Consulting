const feedback=document.getElementById('adminFeedback');
function notify(t){feedback.textContent=t;feedback.classList.add('show');setTimeout(()=>feedback.classList.remove('show'),3500);}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function showPanel(name){document.querySelectorAll('.admin-panel').forEach(p=>p.classList.toggle('active',p.id==='panel-'+name));document.querySelectorAll('.side-link').forEach(b=>b.classList.toggle('active',b.dataset.panel===name));document.getElementById('panelTitle').textContent=({overview:'Tableau de bord',services:'Gestion des services',realisations:'Réalisations & photos',settings:'Coordonnées',messages:'Messages reçus'})[name];}
document.querySelectorAll('.side-link').forEach(b=>b.addEventListener('click',()=>showPanel(b.dataset.panel)));
document.querySelectorAll('[data-cancel]').forEach(b=>b.addEventListener('click',()=>document.getElementById(b.dataset.cancel).classList.add('hidden')));
async function requireAdmin() {
    if (!db) {
        console.error("Supabase non configuré.");
        return false;
    }

    const { data: sessionData, error: sessionError } =
        await db.auth.getSession();

    console.log("Session :", sessionData);
    console.log("Erreur session :", sessionError);

    if (sessionError || !sessionData.session) {
        console.error("Aucune session administrateur.");
        location.href = "connexion.html";
        return false;
    }

    const userId = sessionData.session.user.id;

    console.log("Utilisateur connecté :", userId);

    const { data, error } = await db
        .from("admins")
        .select("user_id")
        .eq("user_id", userId)
        .maybeSingle();

    console.log("Résultat vérification admin :", data);
    console.error("Erreur vérification admin :", {
    code: error?.code,
    message: error?.message,
    details: error?.details,
    hint: error?.hint
});
    if (error) {
        console.error("Erreur lors de la vérification :", error);
        notify("Accès administrateur impossible : " + error.message);
        return false;
    }

    if (!data) {
        console.error("Utilisateur absent de la table admins.");
        await db.auth.signOut();
        location.href = "connexion.html";
        return false;
    }

    console.log("Accès administrateur autorisé.");
    return true;
}
async function refreshAll(){await Promise.all([loadServices(),loadRealisations(),loadSettings(),loadMessages()]);}
async function loadServices(){const {data,error}=await db.from('services').select('*').order('sort_order');if(error){document.getElementById('statServices').textContent='Erreur';console.error(error);return notify('Erreur de chargement des services : '+error.message);}document.getElementById('statServices').textContent=data.length;document.getElementById('servicesList').innerHTML=data.map(x=>`<div class="admin-item"><div><h3>${esc(x.title)} ${x.active?'':'(masqué)'}</h3><p>${esc(x.description)}</p></div><div class="item-actions"><button class="small-btn" onclick="editService('${x.id}')">Modifier</button><button class="small-btn delete" onclick="deleteService('${x.id}')">Supprimer</button></div></div>`).join('')||'<p>Aucun service enregistré.</p>';}
window.editService=async id=>{const {data}=await db.from('services').select('*').eq('id',id).single();const f=document.getElementById('serviceForm');f.elements.id.value=data.id;f.elements.title.value=data.title;f.elements.description.value=data.description;f.elements.sort_order.value=data.sort_order;f.elements.active.checked=data.active;document.getElementById('serviceFormTitle').textContent='Modifier le service';f.classList.remove('hidden');};
window.deleteService=async id=>{if(!confirm('Supprimer ce service ?'))return;const {error}=await db.from('services').delete().eq('id',id);notify(error?'Suppression impossible.':'Service supprimé.');loadServices();};
document.getElementById('addService').onclick=()=>{const f=document.getElementById('serviceForm');f.reset();f.elements.id.value='';document.getElementById('serviceFormTitle').textContent='Ajouter un service';f.classList.remove('hidden');};
document.getElementById('serviceForm').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,p={title:f.elements.title.value,description:f.elements.description.value,sort_order:Number(f.elements.sort_order.value)||0,active:f.elements.active.checked};const id=f.elements.id.value;const result=id?await db.from('services').update(p).eq('id',id):await db.from('services').insert(p);if(result.error)return notify('Enregistrement impossible.');f.classList.add('hidden');notify('Service enregistré.');loadServices();};
async function loadRealisations(){const {data,error}=await db.from('realisations').select('*').order('created_at',{ascending:false});if(error){document.getElementById('statRealisations').textContent='Erreur';console.error(error);return notify('Erreur de chargement des réalisations : '+error.message);}document.getElementById('statRealisations').textContent=data.length;document.getElementById('realisationsList').innerHTML=data.map(x=>`<div class="admin-item"><div class="item-main">${x.image_url?`<img class="thumb" src="${esc(x.image_url)}" alt="" loading="lazy">`:''}<div><h3>${esc(x.title)} ${x.active?'':'(masqué)'}</h3><p>${esc(({immeubles:'Immeubles',villas:'Villas',sites:'Commerces et sites',plans:'Plans'})[x.category]||'Sans catégorie')}${x.location?' · '+esc(x.location):''} ${x.image_url?'· Photo ajoutée':'· Sans photo'}</p></div></div><div class="item-actions"><button class="small-btn" onclick="editRealisation('${x.id}')">Modifier</button><button class="small-btn delete" onclick="deleteRealisation('${x.id}')">Supprimer</button></div></div>`).join('')||'<p>Aucune réalisation enregistrée.</p>';}
window.editRealisation=async id=>{const {data}=await db.from('realisations').select('*').eq('id',id).single();const f=document.getElementById('realisationForm');f.elements.id.value=data.id;f.elements.title.value=data.title;f.elements.description.value=data.description||'';f.elements.location.value=data.location||'';f.elements.category.value=data.category||'immeubles';f.elements.active.checked=data.active;f.elements.photo.value='';document.getElementById('realisationFormTitle').textContent='Modifier la réalisation';f.classList.remove('hidden');};
window.deleteRealisation=async id=>{if(!confirm('Supprimer cette réalisation ?'))return;const {error}=await db.from('realisations').delete().eq('id',id);notify(error?'Suppression impossible.':'Réalisation supprimée.');loadRealisations();};
async function tiffToPng(file){
  const buf = await file.arrayBuffer();
  const ifds = UTIF.decode(buf);
  if(!ifds.length) throw new Error('TIFF illisible');
  UTIF.decodeImage(buf, ifds[0]);          // première page du TIFF
  const rgba = UTIF.toRGBA8(ifds[0]);
  const w = ifds[0].width, h = ifds[0].height;
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(rgba.buffer), w, h), 0, 0);
  const blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
  return new File([blob], file.name.replace(/\.tiff?$/i, '.png'), {type: 'image/png'});
}
document.getElementById('addRealisation').onclick=()=>{const f=document.getElementById('realisationForm');f.reset();f.elements.id.value='';document.getElementById('realisationFormTitle').textContent='Ajouter une réalisation';f.classList.remove('hidden');};
document.getElementById('realisationForm').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,id=f.elements.id.value;let image_url=null;let file=f.elements.photo.files[0];
if(file && (file.type==='image/tiff' || /\.tiff?$/i.test(file.name))){
  try{ notify('Conversion du TIFF en PNG…'); file=await tiffToPng(file); }
  catch(err){ console.error(err); return notify('Conversion du TIFF impossible. Utilise un JPG ou PNG.'); }
}
if(file){if(!file.type.startsWith('image/'))return notify('Choisis un fichier image.');if(file.size>6*1024*1024)return notify('Image trop volumineuse (6 Mo maximum).');const path=`${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;const up=await db.storage.from('realisations').upload(path,file,{upsert:false});if(up.error)return notify('Envoi de la photo impossible.');image_url=db.storage.from('realisations').getPublicUrl(path).data.publicUrl;}
const p={title:f.elements.title.value,description:f.elements.description.value,location:f.elements.location.value,category:f.elements.category.value,active:f.elements.active.checked};if(image_url)p.image_url=image_url;const result=id?await db.from('realisations').update(p).eq('id',id):await db.from('realisations').insert({...p,image_url});if(result.error)return notify('Enregistrement impossible.');f.classList.add('hidden');notify('Réalisation enregistrée.');loadRealisations();};
async function loadSettings(){const {data}=await db.from('site_settings').select('*').eq('id',1).maybeSingle();if(!data)return;const f=document.getElementById('settingsForm');['company_name','phone','address','email','whatsapp'].forEach(k=>f.elements[k].value=data[k]||'');}
document.getElementById('settingsForm').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,p={id:1,company_name:f.elements.company_name.value,phone:f.elements.phone.value,address:f.elements.address.value,email:f.elements.email.value,whatsapp:f.elements.whatsapp.value};const {error}=await db.from('site_settings').upsert(p);notify(error?'Enregistrement impossible.':'Coordonnées mises à jour.');};
async function loadMessages() {
    const list = document.getElementById('messagesList');

    list.innerHTML = '<p>Chargement des messages...</p>';

    const { data, error } = await db
        .from('messages')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error("Erreur de chargement des messages :", error);

        list.innerHTML = '<p>Impossible de charger les messages.</p>';

        notify("Erreur : " + error.message);
        return;
    }

    console.log("Messages récupérés :", data);

    document.getElementById('statMessages').textContent = data.length;
    document.getElementById('messageCount').textContent = data.length;

    list.innerHTML = data.map(m => `
        <article class="admin-message">
            <h3>${esc(m.name)} · ${esc(m.phone)}</h3>
            <small>
                ${esc(m.email || 'Sans e-mail')} ·
                ${new Date(m.created_at).toLocaleString('fr-FR')}
            </small>
            <p>${esc(m.message)}</p>
        </article>
    `).join('') || '<p>Aucun message pour le moment.</p>';
}
document.getElementById('logoutBtn').onclick=async()=>{await db.auth.signOut();location.href='connexion.html';};
(async()=>{if(await requireAdmin())await refreshAll();})();
