// dashboard.js
(function(){
  // -- auth using hashed PIN in localStorage (key: 'puisi_pin_hash')
  const pinInput = document.getElementById('pinInput');
  const loginBtn = document.getElementById('loginBtn');
  const setPinBtn = document.getElementById('setPinBtn');
  const authMsg = document.getElementById('authMsg');
  const dash = document.getElementById('dash');
  const authBox = document.getElementById('authBox');

  const saveBtn = document.getElementById('saveBtn');
  const titleEl = document.getElementById('title');
  const catEl = document.getElementById('category');
  const contentEl = document.getElementById('content');
  const photoEl = document.getElementById('photo');
  const preview = document.getElementById('photoPreview');
  const poemAdminList = document.getElementById('poemAdminList');
  const clearAll = document.getElementById('clearAll');
  const logoutBtn = document.getElementById('logoutBtn');

  const TAB_BUTTONS = document.querySelectorAll('.tab');
  const TAB_CONTENTS = document.querySelectorAll('.tab-content');

  // util: sha-256 hex
  async function sha256Hex(text){
    const enc = new TextEncoder().encode(text);
    const hash = await crypto.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(hash)).map(b=>b.toString(16).padStart(2,'0')).join('');
  }

  // check pin
  loginBtn.addEventListener('click', async ()=>{
    const pin = pinInput.value.trim();
    if(!pin) return authMsg.textContent='Masukkan PIN.';
    const stored = localStorage.getItem('puisi_pin_hash');
    if(!stored) return authMsg.textContent='PIN belum diset. Gunakan "Set PIN Baru".';
    const h = await sha256Hex(pin);
    if(h === stored){ showDash(); } else { authMsg.textContent='PIN salah.'; }
  });

  setPinBtn.addEventListener('click', async ()=>{
    const pin = pinInput.value.trim();
    if(!pin || pin.length<4) return authMsg.textContent='PIN minimal 4 karakter.';
    const h = await sha256Hex(pin);
    localStorage.setItem('puisi_pin_hash', h);
    authMsg.textContent='PIN disimpan. Sekarang tekan Login.';
  });

  logoutBtn.addEventListener('click', ()=>{ hideDash(); });

  function showDash(){ authBox.style.display='none'; dash.style.display='block'; renderAdminList(); }
  function hideDash(){ authBox.style.display='block'; dash.style.display='none'; }

  // tabs
  TAB_BUTTONS.forEach(b=>b.addEventListener('click', ()=>{
    TAB_BUTTONS.forEach(x=>x.classList.remove('active'));
    b.classList.add('active');
    const tab = b.dataset.tab;
    TAB_CONTENTS.forEach(c=>c.style.display = c.id === tab ? 'block' : 'none');
  }));

  // image preview and convert to dataURL
  photoEl.addEventListener('change', ()=>{
    const f = photoEl.files[0];
    if(!f) return;
    const r = new FileReader();
    r.onload = e => { preview.style.display='block'; preview.innerHTML = `<img src="${e.target.result}" />`; preview.dataset.img = e.target.result; };
    r.readAsDataURL(f);
  });

  // store structure: array of {id,title,category,content,photoData,created}
  function loadStore(){ return JSON.parse(localStorage.getItem('puisi_store')||'[]'); }
  function saveStore(arr){ localStorage.setItem('puisi_store', JSON.stringify(arr)); }

  saveBtn.addEventListener('click', ()=>{
    const title = titleEl.value.trim();
    const cat = catEl.value.trim() || 'Umum';
    const content = contentEl.value.trim();
    const photoData = preview.dataset.img || null;
    if(!content) return alert('Isi puisi kosong.');
    const store = loadStore();
    const item = { id: Date.now().toString(), title, category:cat, content, photoData, created: Date.now() };
    store.unshift(item);
    saveStore(store);
    alert('Puisi tersimpan.');
    titleEl.value=''; catEl.value=''; contentEl.value=''; photoEl.value=''; preview.innerHTML=''; preview.style.display='none'; preview.dataset.img=''; renderAdminList();
  });

  function renderAdminList(){
    const store = loadStore();
    if(store.length===0){ poemAdminList.innerHTML = '<div class="muted">Belum ada puisi</div>'; return; }
    poemAdminList.innerHTML = store.map(p=>`<div class="poem-admin"><div><strong>${escapeHtml(p.title||'Tanpa Judul')}</strong><div class="muted">${escapeHtml(p.category||'Umum')} • ${new Date(p.created).toLocaleString()}</div></div><div><button data-id="${p.id}" class="btn ghost edit">Edit</button><button data-id="${p.id}" class="btn ghost del">Hapus</button></div></div>`).join('');

    // attach listeners
    document.querySelectorAll('.poem-admin .del').forEach(b=>b.addEventListener('click', ()=>{
      if(!confirm('Hapus puisi ini?')) return;
      const id = b.dataset.id; const s = loadStore().filter(x=>x.id!==id); saveStore(s); renderAdminList();
    }));
    document.querySelectorAll('.poem-admin .edit').forEach(b=>b.addEventListener('click', ()=>{
      const id = b.dataset.id; const s = loadStore(); const item = s.find(x=>x.id===id); if(!item) return; // populate
      titleEl.value = item.title; catEl.value = item.category; contentEl.value = item.content; if(item.photoData){ preview.style.display='block'; preview.innerHTML=`<img src="${item.photoData}" />`; preview.dataset.img = item.photoData; } else { preview.innerHTML=''; preview.style.display='none'; preview.dataset.img=''; }
      // remove the original so save will recreate at top
      saveStore(s.filter(x=>x.id!==id)); renderAdminList();
    }));
  }

  clearAll.addEventListener('click', ()=>{ if(confirm('Hapus semua puisi dari localStorage?')){ localStorage.removeItem('puisi_store'); renderAdminList(); } });

  function escapeHtml(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  // show dashboard if PIN already set and user used setPinBtn earlier — optional auto-login disabled for privacy
  renderAdminList();
})();
