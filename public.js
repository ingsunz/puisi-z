public.js — baca puisi dari localStorage (key: 'puisi_store') dan render ke halaman publik
(function(){
  const DEFAULT = [];
  const store = JSON.parse(localStorage.getItem('puisi_store') || 'null') || DEFAULT;
  const poemList = document.getElementById('poemList');
  const categoriesEl = document.getElementById('categories');

  function renderCats(items){
    const cats = Array.from(new Set(items.map(i=>i.category||'Umum')));
    categoriesEl.innerHTML = '';
    const allBtn = document.createElement('div'); allBtn.className='category-item active'; allBtn.textContent='Semua'; allBtn.onclick=()=>{render(items)}; categoriesEl.appendChild(allBtn);
    cats.forEach(c=>{const d=document.createElement('div');d.className='category-item';d.textContent=c;d.onclick=()=>render(items.filter(x=> (x.category||'Umum')===c));categoriesEl.appendChild(d)});
  }

  function render(list){
    if(!list || list.length===0){ poemList.innerHTML = '<div class="card poem-card">Belum ada puisi. Tambahkan lewat Dashboard.</div>'; return; }
    poemList.innerHTML = list.map(p=>{
      const img = p.photoData? `<img src="${p.photoData}" style="max-width:100px;border-radius:8px;margin-right:10px">` : '';
      return `<article class="card poem-card"><div style="display:flex;gap:12px;align-items:flex-start">${img}<div><h3 class="poem-title">${escapeHtml(p.title||'Tanpa Judul')}</h3><div class="poem-meta">${escapeHtml(p.category||'Umum')} • ${new Date(p.created||Date.now()).toLocaleString()}</div><pre style="white-space:pre-wrap;margin-top:8px;color:var(--muted)">${escapeHtml(p.content||'')}</pre></div></div></article>`
    }).join('\n');
  }

  function escapeHtml(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  renderCats(store);
  render(store);

  // theme toggle
  const toggle = document.getElementById('toggleTheme');
  toggle && toggle.addEventListener('click', ()=>{
    document.documentElement.classList.toggle('dark');
  });
})();
