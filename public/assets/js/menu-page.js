/**
 * menu-page.js
 * Logika halaman Kelola Menu: render grid/list, search, filter,
 * tambah/edit/hapus menu -- semua lewat BurjoAPI (MenuModel + DB asli).
 */

(function () {

  const EMOJIS = {
    makanan: ['🍚','🥣','🍜','🍝','🍛','🫕','🥗','🍖','🍗','🥩','🥚','🧆','🥞','🍱','🍣'],
    minuman: ['🥤','🧃','🍵','☕','🧋','🍹','🥛','🫖','🍺','🧉','🥂','🍶','🍷','🌊','🥜'],
    snack:   ['🍿','🥜','🍪','🍩','🍰','🧁','🍫','🍬','🍭','🥐','🧇','🫓','🍞','🥖','🎂']
  };

  let state = {
    search: '',
    kategori: 'semua',
    view: 'grid',
    editId: null,
    selectedEmoji: '🍽️',
    menus: []
  };

  const elContainer = document.getElementById('menu-container');

  function getFiltered() {
    const q = state.search.toLowerCase();
    return state.menus.filter(m => {
      const qok = !q || m.nama.toLowerCase().includes(q) || (m.deskripsi || '').toLowerCase().includes(q);
      const kok = state.kategori === 'semua' || m.kategori === state.kategori;
      return qok && kok;
    });
  }

  async function loadAndRender() {
    elContainer.innerHTML = `<div class="empty">Memuat menu...</div>`;
    try {
      state.menus = await BurjoAPI.getMenus();
    } catch (e) {
      elContainer.innerHTML = `<div class="empty"><span class="empty-icon">⚠️</span>Gagal memuat menu dari server.<br>${escapeHtml(e.message)}</div>`;
      return;
    }
    updateHeaderStats();
    render();
  }

  function render() {
    const data = getFiltered();

    if (data.length === 0) {
      elContainer.innerHTML = `
        <div class="empty">
          <span class="empty-icon">🍲</span>
          Tidak ada menu ditemukan.<br>Coba kata kunci lain atau tambah menu baru.
        </div>`;
      return;
    }

    elContainer.innerHTML = state.view === 'grid' ? renderGrid(data) : renderList(data);
  }

  function renderGrid(data) {
    return `<div class="card-grid">` + data.map(m => {
      const si = stockInfo(Number(m.stok));
      return `
      <div class="menu-card" style="opacity:${Number(m.tersedia) ? 1 : 0.55}">
        <span class="cat-pill cat-${m.kategori}">${m.kategori}</span>
        <div class="menu-card-img">${menuThumb(m)}</div>
        <div class="menu-card-body">
          <div class="menu-card-name">${escapeHtml(m.nama)}</div>
          <div class="menu-card-desc">${escapeHtml(m.deskripsi || '—')}</div>
          <div class="menu-card-price">${formatRupiah(m.harga)}</div>
          <div class="menu-card-stock ${si.cls}">● ${si.label} &bull; ${m.stok} ${m.satuan}</div>
          <div class="menu-card-actions">
            <button class="btn-icon" onclick="MenuPage.edit(${m.id})">✏️ Edit</button>
            <button class="btn-icon" onclick="MenuPage.toggle(${m.id})" title="${Number(m.tersedia) ? 'Nonaktifkan' : 'Aktifkan'}">${Number(m.tersedia) ? '🙈' : '👁️'}</button>
            <button class="btn-icon danger" onclick="MenuPage.remove(${m.id})">🗑️</button>
          </div>
        </div>
      </div>`;
    }).join('') + `</div>`;
  }

  function renderList(data) {
    return `<div class="list-view">` + data.map(m => {
      const si = stockInfo(Number(m.stok));
      return `
      <div class="list-row" style="opacity:${Number(m.tersedia) ? 1 : 0.55}">
        <div class="list-emoji">${menuThumb(m)}</div>
        <div class="list-info">
          <div class="list-name">${escapeHtml(m.nama)} <span class="cat-pill cat-${m.kategori}" style="position:static;font-size:10px;padding:2px 7px">${m.kategori}</span></div>
          <div class="list-meta ${si.cls}">● ${si.label} — ${m.stok} ${m.satuan} &bull; ${escapeHtml(m.deskripsi || '—')}</div>
        </div>
        <div class="list-price">${formatRupiah(m.harga)}</div>
        <div class="list-actions">
          <button class="btn-icon" onclick="MenuPage.edit(${m.id})">✏️</button>
          <button class="btn-icon" onclick="MenuPage.toggle(${m.id})">${Number(m.tersedia) ? '🙈' : '👁️'}</button>
          <button class="btn-icon danger" onclick="MenuPage.remove(${m.id})">🗑️</button>
        </div>
      </div>`;
    }).join('') + `</div>`;
  }

  function buildEmojiPicker(kategori) {
    const ep = document.getElementById('emoji-picker');
    const list = EMOJIS[kategori] || EMOJIS.makanan;
    ep.innerHTML = list.map(e =>
      `<span class="emoji-opt${e === state.selectedEmoji ? ' selected' : ''}" data-emoji="${e}">${e}</span>`
    ).join('');
    ep.querySelectorAll('.emoji-opt').forEach(el => {
      el.addEventListener('click', () => {
        state.selectedEmoji = el.dataset.emoji;
        ep.querySelectorAll('.emoji-opt').forEach(x => x.classList.remove('selected'));
        el.classList.add('selected');
      });
    });
  }

  function openModal() {
    state.editId = null;
    state.selectedEmoji = EMOJIS.makanan[0];
    document.getElementById('modal-title-text').textContent = 'Tambah Menu Baru';
    document.getElementById('form-menu').reset();
    document.getElementById('f-gambar').value = '';
    document.getElementById('f-kategori').value = 'makanan';
    document.getElementById('f-satuan').value = 'porsi';
    document.getElementById('f-tersedia').checked = true;
    buildEmojiPicker('makanan');
    document.getElementById('modal-menu').style.display = 'flex';
  }

  function editMenu(id) {
    const m = state.menus.find(x => Number(x.id) === Number(id));
    if (!m) return;
    state.editId = id;
    state.selectedEmoji = m.emoji;
    document.getElementById('modal-title-text').textContent = 'Edit Menu';
    document.getElementById('f-nama').value = m.nama;
    document.getElementById('f-harga').value = m.harga;
    document.getElementById('f-stok').value = m.stok;
    document.getElementById('f-deskripsi').value = m.deskripsi || '';
    document.getElementById('f-gambar').value = m.gambar || '';
    document.getElementById('f-kategori').value = m.kategori;
    document.getElementById('f-satuan').value = m.satuan;
    document.getElementById('f-tersedia').checked = !!Number(m.tersedia);
    buildEmojiPicker(m.kategori);
    document.getElementById('modal-menu').style.display = 'flex';
  }

  function closeModal() {
    document.getElementById('modal-menu').style.display = 'none';
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const nama = document.getElementById('f-nama').value.trim();
    const harga = parseInt(document.getElementById('f-harga').value) || 0;
    const stok = parseInt(document.getElementById('f-stok').value) || 0;

    if (!nama) { showToast('Nama menu tidak boleh kosong!'); return; }
    if (harga <= 0) { showToast('Harga harus lebih dari 0!'); return; }

    const data = {
      nama,
      harga,
      stok,
      kategori: document.getElementById('f-kategori').value,
      satuan: document.getElementById('f-satuan').value,
      deskripsi: document.getElementById('f-deskripsi').value.trim(),
      gambar: document.getElementById('f-gambar').value.trim(),
      emoji: state.selectedEmoji,
      tersedia: document.getElementById('f-tersedia').checked ? 1 : 0
    };

    try {
      if (state.editId) {
        await BurjoAPI.updateMenu(state.editId, data);
        showToast('Menu berhasil diperbarui!');
      } else {
        await BurjoAPI.createMenu(data);
        showToast('Menu baru berhasil ditambahkan!');
      }
      closeModal();
      await loadAndRender();
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan menu.');
    }
  }

  async function removeMenu(id) {
    const m = state.menus.find(x => Number(x.id) === Number(id));
    if (!m) return;
    if (!confirm(`Hapus menu "${m.nama}"?`)) return;
    try {
      await BurjoAPI.deleteMenu(id);
      showToast('Menu dihapus.');
      await loadAndRender();
    } catch (err) {
      showToast(err.message || 'Gagal menghapus menu.');
    }
  }

  async function toggleMenu(id) {
    const m = state.menus.find(x => Number(x.id) === Number(id));
    if (!m) return;
    try {
      await BurjoAPI.toggleMenu(id);
      showToast(!Number(m.tersedia) ? `${m.nama} diaktifkan.` : `${m.nama} dinonaktifkan.`);
      await loadAndRender();
    } catch (err) {
      showToast(err.message || 'Gagal mengubah status menu.');
    }
  }

  // ============ EVENT BINDINGS ============
  document.addEventListener('DOMContentLoaded', () => {
    loadAndRender();

    document.getElementById('search-input').addEventListener('input', e => {
      state.search = e.target.value;
      render();
    });

    document.getElementById('filter-kategori').addEventListener('change', e => {
      state.kategori = e.target.value;
      render();
    });

    document.getElementById('btn-view-grid').addEventListener('click', () => {
      state.view = 'grid';
      document.getElementById('btn-view-grid').classList.add('active');
      document.getElementById('btn-view-list').classList.remove('active');
      render();
    });

    document.getElementById('btn-view-list').addEventListener('click', () => {
      state.view = 'list';
      document.getElementById('btn-view-list').classList.add('active');
      document.getElementById('btn-view-grid').classList.remove('active');
      render();
    });

    document.getElementById('btn-tambah-menu').addEventListener('click', openModal);
    document.getElementById('btn-close-modal').addEventListener('click', closeModal);
    document.getElementById('btn-batal-modal').addEventListener('click', closeModal);
    document.getElementById('form-menu').addEventListener('submit', handleSubmit);
    document.getElementById('f-kategori').addEventListener('change', e => buildEmojiPicker(e.target.value));
  });

  // Expose ke window agar bisa dipanggil dari onclick inline HTML
  window.MenuPage = {
    edit: editMenu,
    remove: removeMenu,
    toggle: toggleMenu
  };

})();
