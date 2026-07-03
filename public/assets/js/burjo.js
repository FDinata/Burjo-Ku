/**
 * burjo.js
 * Fungsi umum yang dipakai di semua halaman CI4 (yang sudah terhubung
 * database asli): helper panggil API, format rupiah, toast, status stok,
 * dan render thumbnail foto/emoji menu.
 */

const BurjoAPI = (function () {
  const base = window.BASE_API_URL || '/';

  async function req(path, options) {
    const res = await fetch(base.replace(/\/$/, '') + path, Object.assign({
      headers: { 'Accept': 'application/json' }
    }, options));
    let body = null;
    try { body = await res.json(); } catch (e) { /* no body */ }
    if (!res.ok) {
      const msg = (body && (body.message || (body.errors && Object.values(body.errors)[0]))) || 'Terjadi kesalahan.';
      throw new Error(msg);
    }
    return body;
  }

  function toForm(data) {
    const fd = new URLSearchParams();
    Object.keys(data || {}).forEach(k => fd.append(k, data[k]));
    return fd;
  }

  return {
    getMenus: () => req('/api/menu'),
    getMenusTersedia: () => req('/api/menu/tersedia'),
    createMenu: (data) => req('/api/menu', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }),
    updateMenu: (id, data) => req(`/api/menu/${id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }),
    toggleMenu: (id) => req(`/api/menu/${id}/toggle`, { method: 'POST' }),
    deleteMenu: (id) => req(`/api/menu/${id}/delete`, { method: 'POST' }),

    getTransaksi: () => req('/api/transaksi'),

    getCart: () => req('/cart'),
    cartInsert: (id, qty) => req('/cart/insert', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: toForm({ id, qty }) }),
    cartUpdate: (id, qty) => req('/cart/update', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: toForm({ id, qty }) }),
    cartRemove: (id) => req('/cart/remove', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: toForm({ id }) }),
    cartDestroy: () => req('/cart/destroy', { method: 'POST' }),
    cartCheckout: (dibayar) => req('/cart/checkout', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: toForm({ dibayar }) }),
  };
})();

function formatRupiah(n) {
  return 'Rp' + Number(n || 0).toLocaleString('id-ID');
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str == null ? '' : str;
  return div.innerHTML;
}

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => t.classList.remove('show'), 2500);
}

function stockInfo(stok) {
  if (stok === 0) return { cls: 'stock-out', label: 'Habis' };
  if (stok <= 5) return { cls: 'stock-low', label: 'Hampir habis' };
  return { cls: 'stock-ok', label: 'Tersedia' };
}

/**
 * Menghasilkan markup thumbnail menu: pakai foto asli (m.gambar) jika ada,
 * kalau tidak fallback ke emoji supaya menu tanpa foto tetap tampil rapi.
 */
function menuThumb(m) {
  if (m && m.gambar) {
    return `<img src="${window.BASE_ASSET_URL || ''}${m.gambar}" alt="${(m.nama || '').replace(/"/g, '')}" loading="lazy">`;
  }
  return `<span class="thumb-emoji">${(m && m.emoji) || '🍽️'}</span>`;
}

async function updateHeaderStats() {
  const el = document.getElementById('header-stats');
  if (!el) return;
  try {
    const menus = await BurjoAPI.getMenus();
    const tersedia = menus.filter(m => Number(m.tersedia) === 1).length;
    const nilaiStok = menus.reduce((a, m) => a + Number(m.harga) * Number(m.stok), 0);

    el.innerHTML = `
      <div class="badge-stat"><b>${menus.length}</b>Menu</div>
      <div class="badge-stat"><b>${tersedia}</b>Tersedia</div>
      <div class="badge-stat"><b>${formatRupiah(nilaiStok)}</b>Nilai Stok</div>
    `;
  } catch (e) {
    el.innerHTML = `<div class="badge-stat">Gagal memuat statistik</div>`;
  }
}

document.addEventListener('DOMContentLoaded', updateHeaderStats);
