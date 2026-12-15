'use strict';

// Demo campus data. Replace these examples with verified, current admissions data before launch.
const campuses = [
  {id:1,name:'Institut Teknologi Bandung',city:'Bandung',field:'Teknologi & Rekayasa',fee:12000000,match:96,description:'Pilihan program sains, teknologi, seni, dan desain dengan komunitas akademik yang aktif.',color:1,programs:['Informatika','Teknik Sipil','Desain Komunikasi Visual']},
  {id:2,name:'Universitas Gadjah Mada',city:'Yogyakarta',field:'Kesehatan & Sains',fee:8500000,match:93,description:'Universitas dengan beragam program studi dan lingkungan belajar lintas disiplin.',color:2,programs:['Kedokteran','Biologi','Ilmu Komunikasi']},
  {id:3,name:'Universitas Indonesia',city:'Depok',field:'Bisnis & Sosial',fee:15000000,match:91,description:'Pilihan fakultas luas di bidang sosial, kesehatan, sains, dan bisnis.',color:3,programs:['Manajemen','Psikologi','Ilmu Komputer']},
  {id:4,name:'Institut Pertanian Bogor',city:'Bogor',field:'Lingkungan & Pangan',fee:7000000,match:89,description:'Belajar tentang pangan, lingkungan, bisnis, dan pemanfaatan sumber daya hayati.',color:4,programs:['Agribisnis','Kehutanan','Teknologi Pangan']},
  {id:5,name:'Universitas Airlangga',city:'Surabaya',field:'Kesehatan & Sains',fee:9000000,match:87,description:'Program kesehatan dan ilmu sosial dengan beragam kegiatan kemahasiswaan.',color:5,programs:['Kesehatan Masyarakat','Farmasi','Ekonomi']},
  {id:6,name:'Universitas Brawijaya',city:'Malang',field:'Bisnis & Sosial',fee:6500000,match:85,description:'Pilihan studi beragam di kota pelajar dengan komunitas mahasiswa yang aktif.',color:6,programs:['Administrasi Bisnis','Peternakan','Teknik Informatika']}
];
const fields = ['Teknologi & Rekayasa','Kesehatan & Sains','Bisnis & Sosial','Lingkungan & Pangan'];
const savedIds = new Set();
const interestClicks = Object.create(null);
let currentRole = 'student';
let activeQuickField = '';
let nextId = 7;

const $ = (selector, root=document) => root.querySelector(selector);
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const formatRupiah = (amount) => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(amount);

function setOptions(select, values, firstLabel) {
  const fragment = document.createDocumentFragment();
  const first = document.createElement('option'); first.value=''; first.textContent=firstLabel; fragment.append(first);
  values.forEach((value) => { const option=document.createElement('option'); option.value=value; option.textContent=value; fragment.append(option); });
  select.replaceChildren(fragment);
}

function initOptions() {
  setOptions($('#study-field'), fields, 'Semua bidang');
  setOptions($('#region'), [...new Set(campuses.map(c => c.city))].sort(), 'Semua lokasi');
  setOptions($('#campus-form select[name="field"]'), fields, 'Pilih bidang');
  const chips=$('#quick-filters');
  const all=document.createElement('button'); all.type='button'; all.className='chip active'; all.dataset.field=''; all.textContent='Semua pilihan'; chips.append(all);
  fields.forEach(field=>{const button=document.createElement('button');button.type='button';button.className='chip';button.dataset.field=field;button.textContent=field.split(' & ')[0];chips.append(button);});
}

function cardMarkup(campus) {
  const monogram=campus.name.split(/\s+/).filter(word=>/^[A-Z]/.test(word)).slice(0,2).map(word=>word[0]).join('') || 'K';
  return `<article class="campus-card"><div class="campus-cover cover-${campus.color||1}"><span class="campus-monogram">${escapeHTML(monogram)}</span><span class="match-badge">${campus.match}% cocok</span></div><div class="campus-body"><div class="campus-location">⌖ &nbsp;${escapeHTML(campus.city)}</div><h3>${escapeHTML(campus.name)}</h3><div class="campus-field">${escapeHTML(campus.field)}</div><div class="campus-meta"><span>Biaya / semester</span><b>${escapeHTML(formatRupiah(campus.fee))}</b></div></div><div class="card-actions"><button class="detail-button" type="button" data-detail="${campus.id}">Lihat detail</button><button class="save-button ${savedIds.has(campus.id)?'saved':''}" type="button" data-save="${campus.id}">${savedIds.has(campus.id)?'✓ Tersimpan':'♡ Simpan'}</button></div></article>`;
}

function getFilteredCampuses() {
  const field=$('#study-field').value;
  const region=$('#region').value;
  const budget=Number($('#budget').value)||Infinity;
  const query=$('#campus-search').value.trim().toLocaleLowerCase('id-ID');
  return campuses.filter(c => (!field||c.field===field)&&(!activeQuickField||c.field===activeQuickField)&&(!region||c.city===region)&&c.fee<=budget&&(!query||`${c.name} ${c.city} ${c.field}`.toLocaleLowerCase('id-ID').includes(query))).sort((a,b)=>b.match-a.match);
}

function renderCampuses() {
  const matches=getFilteredCampuses();
  $('#campus-list').innerHTML=matches.map(cardMarkup).join('');
  $('#result-count').textContent=`${matches.length} kampus ditemukan`;
  $('#empty-state').hidden=matches.length>0;
}

function recordInterest(field) {
  if(field) interestClicks[field]=(interestClicks[field]||0)+1;
  renderInsights();
}

function renderInsights() {
  const target=$('#interest-insights');
  const entries=fields.map(field=>[field,interestClicks[field]||0]).sort((a,b)=>b[1]-a[1]);
  const max=Math.max(1,...entries.map(entry=>entry[1]));
  if(entries.every(entry=>entry[1]===0)) { target.innerHTML='<p class="privacy-note">Belum ada aktivitas pencarian. Minat akan muncul saat siswa memilih bidang atau membuka detail kampus.</p>'; return; }
  target.innerHTML=entries.map(([field,count])=>`<div class="insight-row"><span>${escapeHTML(field.split(' & ')[0])}</span><div class="insight-track"><i style="width:${Math.round(count/max*100)}%"></i></div><b>${count}</b></div>`).join('');
}

function renderManaged() {
  const target=$('#managed-list');
  const userAdded=campuses.filter(c=>c.userAdded);
  target.innerHTML=userAdded.length ? userAdded.map(c=>`<div class="managed-item"><div><b>${escapeHTML(c.name)}</b><small>${escapeHTML(c.city)} · ${escapeHTML(c.field)}</small></div><button class="remove-campus" type="button" data-remove="${c.id}">Hapus</button></div>`).join('') : '<p class="privacy-note">Belum ada kampus tambahan di sesi ini.</p>';
}

function showStudentView() {
  currentRole='student'; $('#staff-view').hidden=true; document.querySelectorAll('main > section,main > footer').forEach(el=>el.hidden=false);
  $('#chat-launcher').hidden=false; $('#role-label').textContent='Mode siswa'; window.scrollTo({top:0,behavior:'smooth'});
}
function showStaffView() {
  currentRole='staff'; document.querySelectorAll('main > section,main > footer').forEach(el=>el.hidden=true);
  $('#chat-panel').hidden=true; $('#chat-launcher').hidden=true; $('#staff-view').hidden=false; $('#role-label').textContent='Mode guru / kesiswaan';
  renderInsights();renderManaged();$('#staff-stats').innerHTML=`<div class="stat-card"><span>Kampus dalam katalog</span><b>${campuses.length}</b><small>Contoh data untuk demonstrasi</small></div><div class="stat-card"><span>Kampus tersimpan siswa</span><b>${savedIds.size}</b><small>Pilihan pada sesi browser ini</small></div><div class="stat-card"><span>Minat yang tercatat</span><b>${Object.values(interestClicks).reduce((a,b)=>a+b,0)}</b><small>Aktivitas tanpa identitas</small></div>`;
  window.scrollTo({top:0,behavior:'smooth'});
}

function addMessage(text, who) {
  const bubble=document.createElement('div'); bubble.className=`message ${who==='user'?'user-message':'bot-message'}`;
  bubble.textContent=text; $('#chat-messages').append(bubble); $('#chat-messages').scrollTop=$('#chat-messages').scrollHeight;
}

function assistantReply(raw) {
  const message=raw.toLocaleLowerCase('id-ID');
  const foundField=fields.find(field=>field.toLocaleLowerCase('id-ID').split(' & ').some(part=>part.length>4&&message.includes(part)) || (field.startsWith('Teknologi')&&/teknologi|komputer|coding|rekayasa/.test(message)) || (field.startsWith('Kesehatan')&&/kesehatan|dokter|sains|biologi/.test(message)) || (field.startsWith('Bisnis')&&/bisnis|sosial|ekonomi|manajemen/.test(message)) || (field.startsWith('Lingkungan')&&/lingkungan|pangan|pertanian|alam/.test(message)));
  if(foundField) {
    recordInterest(foundField);
    const suggestions=campuses.filter(c=>c.field===foundField).slice(0,3).map(c=>`${c.name} (${c.city})`).join(', ');
    $('#study-field').value=foundField; activeQuickField=''; document.querySelectorAll('.chip').forEach(chip=>chip.classList.toggle('active',chip.dataset.field===''));
    renderCampuses();
    return `Kalau kamu tertarik ${foundField.toLowerCase()}, beberapa contoh yang bisa kamu telusuri: ${suggestions||'belum ada di daftar demo'}. Coba bandingkan program, biaya terbaru, dan jalur masuknya melalui situs resmi kampus. Ini rekomendasi awal, ya.`;
  }
  if(/biaya|mahal|murah|budget|uang|beasiswa/.test(message)) return 'Untuk membandingkan biaya, tentukan dulu batas yang nyaman untuk keluarga, lalu cek UKT, biaya hidup, dan beasiswa di sumber resmi kampus. Kamu juga bisa pakai filter biaya di sebelah kiri. Angka di demo ini hanya contoh.';
  if(/memilih|cocok|bingung|mulai|tips/.test(message)) return 'Mulailah dari tiga hal: bidang yang ingin kamu pelajari, suasana/lokasi yang kamu sukai, dan perkiraan biaya. Setelah itu, cek mata kuliah, akreditasi, dukungan mahasiswa, serta jalur masuk di situs resmi. Kamu tidak harus langsung memutuskan hari ini.';
  if(/guru|kesiswaan|data|privasi/.test(message)) return 'Mode guru/kesiswaan menyediakan ringkasan minat anonim pada sesi ini dan formulir untuk menambahkan data demo. Siswa tidak diminta nama atau informasi kontak. Untuk konseling pribadi, gunakan kanal sekolah yang sesuai.';
  return 'Aku bisa bantu menyaring ide tentang bidang minat, lokasi, biaya, dan cara membandingkan kampus. Coba ceritakan mata pelajaran atau kegiatan yang kamu sukai. Jawabanku berbasis aturan sederhana dan data demo, jadi verifikasi informasi penting di situs resmi.';
}

initOptions();renderCampuses();renderInsights();
$('#filter-form').addEventListener('submit',event=>{event.preventDefault();activeQuickField='';document.querySelectorAll('.chip').forEach(chip=>chip.classList.toggle('active',chip.dataset.field===''));renderCampuses();});
$('#reset-filters').addEventListener('click',()=>{$('#filter-form').reset();activeQuickField='';document.querySelectorAll('.chip').forEach(chip=>chip.classList.toggle('active',chip.dataset.field===''));renderCampuses();});
$('#clear-empty').addEventListener('click',()=>$('#reset-filters').click());
$('#quick-filters').addEventListener('click',event=>{const button=event.target.closest('[data-field]');if(!button)return;activeQuickField=button.dataset.field;$('#study-field').value='';document.querySelectorAll('.chip').forEach(chip=>chip.classList.toggle('active',chip===button));if(activeQuickField)recordInterest(activeQuickField);renderCampuses();});
$('#campus-list').addEventListener('click',event=>{
  const save=event.target.closest('[data-save]');
  if(save){const id=Number(save.dataset.save);const campus=campuses.find(c=>c.id===id);if(!campus)return;if(savedIds.has(id))savedIds.delete(id);else{savedIds.add(id);recordInterest(campus.field);}renderCampuses();if(currentRole==='staff')showStaffView();return;}
  const detail=event.target.closest('[data-detail]');if(detail){const campus=campuses.find(c=>c.id===Number(detail.dataset.detail));if(!campus)return;recordInterest(campus.field);const content=$('#detail-content');content.innerHTML=`<div class="detail-content"><div class="campus-cover cover-${campus.color||1}"><span class="campus-monogram">${escapeHTML(campus.name.split(/\s+/).slice(0,2).map(w=>w[0]).join(''))}</span><span class="match-badge">${campus.match}% cocok</span></div><div class="campus-location">⌖ &nbsp;${escapeHTML(campus.city)}</div><h2>${escapeHTML(campus.name)}</h2><div class="detail-facts"><span>${escapeHTML(campus.field)}</span><span>${escapeHTML(formatRupiah(campus.fee))} / semester</span></div><p>${escapeHTML(campus.description)}</p><p><b>Contoh program:</b> ${campus.programs.map(escapeHTML).join(' · ')}</p><p>Hubungi atau kunjungi situs resmi kampus untuk informasi program, biaya, akreditasi, dan penerimaan terbaru.</p></div>`;$('#detail-dialog').showModal();}
});
$('#detail-dialog .dialog-close').addEventListener('click',()=>$('#detail-dialog').close());
$('#role-toggle').addEventListener('click',()=>$('#role-dialog').showModal());
$('#role-dialog .dialog-close').addEventListener('click',()=>$('#role-dialog').close());
$('#role-dialog').addEventListener('click',event=>{const button=event.target.closest('[data-role]');if(!button)return;$('#role-dialog').close();if(button.dataset.role==='staff')showStaffView();else showStudentView();});
$('#back-student').addEventListener('click',showStudentView);
$('#campus-form').addEventListener('submit',event=>{
  event.preventDefault();const form=event.currentTarget;const data=new FormData(form);
  const name=String(data.get('name')||'').trim(),city=String(data.get('city')||'').trim(),field=String(data.get('field')||'');
  const description=String(data.get('description')||'').trim(),fee=Number(data.get('fee')),match=Number(data.get('match'));
  if(name.length<2||city.length<2||description.length<8||!fields.includes(field)||!Number.isFinite(fee)||fee<0||fee>100000000||!Number.isInteger(match)||match<0||match>100){form.reportValidity();return;}
  campuses.push({id:nextId++,name,city,field,description,fee,match,color:(campuses.length%6)+1,programs:['Informasi program belum ditambahkan'],userAdded:true});form.reset();form.elements.match.value='80';
  const cityOptions=[...new Set(campuses.map(c=>c.city))].sort();setOptions($('#region'),cityOptions,'Semua lokasi');renderCampuses();renderManaged();$('#staff-stats').querySelector('.stat-card b').textContent=campuses.length;
});
$('#managed-list').addEventListener('click',event=>{const button=event.target.closest('[data-remove]');if(!button)return;const id=Number(button.dataset.remove);const index=campuses.findIndex(c=>c.id===id&&c.userAdded);if(index<0)return;campuses.splice(index,1);renderManaged();renderCampuses();$('#staff-stats').querySelector('.stat-card b').textContent=campuses.length;});

function sendChat(text) {
  const clean=String(text).trim().slice(0,300);if(!clean)return;addMessage(clean,'user');$('#chat-input').value='';window.setTimeout(()=>addMessage(assistantReply(clean),'bot'),250);
}
$('#chat-form').addEventListener('submit',event=>{event.preventDefault();sendChat($('#chat-input').value);});
document.querySelectorAll('[data-prompt]').forEach(button=>button.addEventListener('click',()=>sendChat(button.dataset.prompt)));
$('#chat-launcher').addEventListener('click',()=>{$('#chat-panel').hidden=false;$('#chat-input').focus();});
$('#chat-close').addEventListener('click',()=>$('#chat-panel').hidden=true);
