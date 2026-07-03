/**
 * burjo.js
 * Fungsi umum yang dipakai di semua halaman: update statistik header,
 * tampilkan toast notifikasi, dan helper status stok.
 */

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => t.classList.remove('show'), 2500);
}

/**
 * Menghasilkan markup thumbnail menu: pakai foto asli (m.gambar) jika ada,
 * kalau tidak fallback ke emoji supaya menu baru tanpa foto tetap tampil rapi.
 */
function menuThumb(m) {
  if (m && m.gambar) {
    return `<img src="${window.BASE_ASSET_URL || ''}${m.gambar}" alt="${(m.nama || '').replace(/"/g, '')}" loading="lazy">`;
  }
  return `<span class="thumb-emoji">${(m && m.emoji) || '🍽️'}</span>`;
}

function stockInfo(stok) {
  if (stok === 0) return { cls: 'stock-out', label: 'Habis' };
  if (stok <= 5) return { cls: 'stock-low', label: 'Hampir habis' };
  return { cls: 'stock-ok', label: 'Tersedia' };
}

function updateHeaderStats() {
  const el = document.getElementById('header-stats');
  if (!el) return;
  const menus = BurjoDB.getMenus();
  const tersedia = menus.filter(m => m.tersedia).length;
  const nilaiStok = menus.reduce((a, m) => a + m.harga * m.stok, 0);

  el.innerHTML = `
    <div class="badge-stat"><b>${menus.length}</b>Menu</div>
    <div class="badge-stat"><b>${tersedia}</b>Tersedia</div>
    <div class="badge-stat"><b>${BurjoDB.formatRupiah(nilaiStok)}</b>Nilai Stok</div>
  `;
}

document.addEventListener('DOMContentLoaded', updateHeaderStats);
