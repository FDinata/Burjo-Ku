/**
 * dashboard-page.js
 * Logika halaman Dashboard: ringkasan transaksi hari ini, komposisi
 * kategori menu, menu terlaris, dan peringatan stok menipis --
 * semua diambil dari database asli lewat BurjoAPI.
 */

(function () {

  function isToday(dateStr) {
    const d = new Date(dateStr);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  }

  function renderSummaryToday(menus, trxAll) {
    const trx = trxAll.filter(t => isToday(t.waktu));
    const omzet = trx.reduce((a, t) => a + t.total, 0);
    const totalTrx = trx.length;
    const totalItem = trx.reduce((a, t) => a + t.items.reduce((b, i) => b + i.qty, 0), 0);
    const habis = menus.filter(m => Number(m.stok) === 0).length;

    document.getElementById('dash-summary-today').innerHTML = `
      <div class="sum-card"><div class="sum-label">Omzet Hari Ini</div><div class="sum-val" style="font-size:18px">${formatRupiah(omzet)}</div></div>
      <div class="sum-card"><div class="sum-label">Transaksi Hari Ini</div><div class="sum-val">${totalTrx}</div></div>
      <div class="sum-card"><div class="sum-label">Item Terjual Hari Ini</div><div class="sum-val">${totalItem}</div></div>
      <div class="sum-card"><div class="sum-label">Menu Stok Habis</div><div class="sum-val" style="color:${habis > 0 ? 'var(--c-danger)' : 'inherit'}">${habis}</div></div>
    `;
  }

  function renderKategori(menus) {
    const total = menus.length || 1;
    const groups = [
      { key: 'makanan', label: 'Makanan', emoji: '🍚', color: '#2D6A4F' },
      { key: 'minuman', label: 'Minuman', emoji: '🥤', color: '#1D4ED8' },
      { key: 'snack', label: 'Snack', emoji: '🍿', color: '#D97706' }
    ];

    document.getElementById('dash-kategori').innerHTML = groups.map(g => {
      const count = menus.filter(m => m.kategori === g.key).length;
      const pct = Math.round((count / total) * 100);
      return `
        <div class="list-row">
          <span style="font-size:22px">${g.emoji}</span>
          <div class="list-info"><div class="list-name">${g.label}</div></div>
          <div style="display:flex;align-items:center;gap:8px">
            <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${g.color}"></div></div>
            <span style="font-size:14px;font-weight:600;min-width:24px;text-align:right">${count}</span>
          </div>
        </div>`;
    }).join('');
  }

  function renderTerlaris(menus, trxAll) {
    const tally = {};
    trxAll.forEach(t => {
      t.items.forEach(i => {
        if (!tally[i.id]) {
          const menu = menus.find(m => Number(m.id) === Number(i.id));
          tally[i.id] = { nama: i.nama, emoji: menu ? menu.emoji : '🍽️', gambar: menu ? menu.gambar : null, qty: 0 };
        }
        tally[i.id].qty += i.qty;
      });
    });

    const sorted = Object.values(tally).sort((a, b) => b.qty - a.qty).slice(0, 5);
    const el = document.getElementById('dash-terlaris');

    if (sorted.length === 0) {
      el.innerHTML = `<div class="empty" style="padding:30px 10px"><span class="empty-icon">📈</span>Belum ada data penjualan.</div>`;
      return;
    }

    el.innerHTML = sorted.map((s, i) => `
      <div class="list-row">
        <span style="font-size:13px;color:var(--c-text-secondary);min-width:18px">${i + 1}</span>
        <div class="list-emoji">${menuThumb(s)}</div>
        <div class="list-info"><div class="list-name" style="font-size:13px">${escapeHtml(s.nama)}</div></div>
        <div style="font-size:13px;font-weight:600;color:var(--c-primary)">${s.qty} terjual</div>
      </div>`).join('');
  }

  function renderLowStock(menus) {
    const low = menus.filter(m => Number(m.stok) <= 5).sort((a, b) => a.stok - b.stok);
    const el = document.getElementById('dash-lowstock');
    const title = document.getElementById('dash-lowstock-title');

    if (low.length === 0) {
      title.textContent = '✅ Status Stok';
      el.innerHTML = `<div class="list-row" style="background:var(--c-success-bg);border-color:#A7F3D0;color:var(--c-success)">✅ Semua stok dalam kondisi baik!</div>`;
      return;
    }

    title.textContent = '⚠️ Perhatian — Stok Menipis';
    el.innerHTML = low.map(m => `
      <div class="list-row" style="border-left:3px solid ${Number(m.stok) === 0 ? 'var(--c-danger)' : 'var(--c-warning)'}">
        <div class="list-emoji">${menuThumb(m)}</div>
        <div class="list-info">
          <div class="list-name">${escapeHtml(m.nama)}</div>
          <div class="list-meta" style="color:${Number(m.stok) === 0 ? 'var(--c-danger)' : 'var(--c-warning)'}">
            ${Number(m.stok) === 0 ? 'Stok habis' : 'Stok tersisa ' + m.stok + ' ' + m.satuan}
          </div>
        </div>
        <a href="${window.BASE_API_URL || ''}/menu" class="btn-primary" style="font-size:12px;padding:6px 12px">Isi Stok</a>
      </div>`).join('');
  }

  document.addEventListener('DOMContentLoaded', async () => {
    try {
      const [menus, trxAll] = await Promise.all([BurjoAPI.getMenus(), BurjoAPI.getTransaksi()]);
      renderSummaryToday(menus, trxAll);
      renderKategori(menus);
      renderTerlaris(menus, trxAll);
      renderLowStock(menus);
    } catch (e) {
      showToast('Gagal memuat data dashboard.');
    }
  });

})();
