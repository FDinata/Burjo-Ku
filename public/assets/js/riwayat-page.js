/**
 * riwayat-page.js
 * Logika halaman Riwayat Transaksi: tampilkan daftar transaksi dari
 * database (TransaksiModel), filter tanggal, ringkasan total penjualan.
 */

(function () {

  let state = { search: '', tanggal: 'semua', all: [] };

  function isToday(dateStr) {
    const d = new Date(dateStr);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  }

  function isThisWeek(dateStr) {
    const d = new Date(dateStr);
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - now.getDay());
    start.setHours(0, 0, 0, 0);
    return d >= start;
  }

  function getFiltered() {
    const q = state.search.toLowerCase();
    return state.all.filter(t => {
      const qok = !q || t.kode.toLowerCase().includes(q) ||
        t.items.some(i => i.nama.toLowerCase().includes(q));
      let tok = true;
      if (state.tanggal === 'hari-ini') tok = isToday(t.waktu);
      if (state.tanggal === 'minggu-ini') tok = isThisWeek(t.waktu);
      return qok && tok;
    });
  }

  function renderSummary(data) {
    const el = document.getElementById('riwayat-summary');
    const totalOmzet = data.reduce((a, t) => a + t.total, 0);
    const totalTrx = data.length;
    const totalItem = data.reduce((a, t) => a + t.items.reduce((b, i) => b + i.qty, 0), 0);
    const rataRata = totalTrx ? Math.round(totalOmzet / totalTrx) : 0;

    el.innerHTML = `
      <div class="sum-card"><div class="sum-label">Total Transaksi</div><div class="sum-val">${totalTrx}</div></div>
      <div class="sum-card"><div class="sum-label">Total Omzet</div><div class="sum-val" style="font-size:18px">${formatRupiah(totalOmzet)}</div></div>
      <div class="sum-card"><div class="sum-label">Item Terjual</div><div class="sum-val">${totalItem}</div></div>
      <div class="sum-card"><div class="sum-label">Rata-rata / Transaksi</div><div class="sum-val" style="font-size:18px">${formatRupiah(rataRata)}</div></div>
    `;
  }

  function render() {
    const data = getFiltered();
    renderSummary(data);

    const el = document.getElementById('riwayat-list');

    if (data.length === 0) {
      el.innerHTML = `<div class="empty"><span class="empty-icon">🧾</span>Belum ada transaksi.</div>`;
      return;
    }

    el.innerHTML = `<div class="list-view">` + data.map(t => {
      const waktu = new Date(t.waktu).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
      const itemSummary = t.items.map(i => `${i.nama} x${i.qty}`).join(', ');
      return `
      <div class="list-row" style="align-items:flex-start">
        <div class="list-emoji">🧾</div>
        <div class="list-info">
          <div class="list-name">${t.kode} <span style="font-weight:400;color:var(--c-text-secondary);font-size:12px">&bull; ${waktu}</span></div>
          <div class="list-meta">${escapeHtml(itemSummary)}</div>
        </div>
        <div class="list-price">${formatRupiah(t.total)}</div>
      </div>`;
    }).join('') + `</div>`;
  }

  document.addEventListener('DOMContentLoaded', async () => {
    try {
      state.all = await BurjoAPI.getTransaksi();
    } catch (e) {
      state.all = [];
      showToast('Gagal memuat riwayat transaksi.');
    }
    render();

    document.getElementById('riwayat-search').addEventListener('input', e => {
      state.search = e.target.value;
      render();
    });

    document.getElementById('riwayat-filter-tanggal').addEventListener('change', e => {
      state.tanggal = e.target.value;
      render();
    });
  });

})();
