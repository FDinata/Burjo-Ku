/**
 * kasir-page.js
 * Logika halaman Kasir: pilih menu, kelola keranjang, hitung total
 * & kembalian, proses transaksi (mengurangi stok & menyimpan riwayat).
 */

(function () {

  let cart = []; // { id, nama, harga, emoji, satuan, qty }
  let filterState = { search: '', kategori: 'semua' };

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function renderMenuGrid() {
    const el = document.getElementById('kasir-menu-grid');
    const q = filterState.search.toLowerCase();
    const menus = BurjoDB.getMenus().filter(m => {
      const qok = !q || m.nama.toLowerCase().includes(q);
      const kok = filterState.kategori === 'semua' || m.kategori === filterState.kategori;
      return qok && kok && m.tersedia;
    });

    if (menus.length === 0) {
      el.innerHTML = `<div class="empty"><span class="empty-icon">🍽️</span>Menu tidak ditemukan atau belum tersedia.</div>`;
      return;
    }

    el.innerHTML = menus.map(m => {
      const habis = m.stok === 0;
      return `
      <div class="menu-card kasir-card-add ${habis ? 'disabled' : ''}" data-id="${m.id}">
        <span class="cat-pill cat-${m.kategori}">${m.kategori}</span>
        <div class="menu-card-img">${menuThumb(m)}</div>
        <div class="menu-card-body">
          <div class="menu-card-name">${escapeHtml(m.nama)}</div>
          <div class="menu-card-price">${BurjoDB.formatRupiah(m.harga)}</div>
          <div class="menu-card-stock ${habis ? 'stock-out' : 'stock-ok'}">${habis ? 'Stok habis' : 'Stok: ' + m.stok + ' ' + m.satuan}</div>
        </div>
      </div>`;
    }).join('');

    el.querySelectorAll('.kasir-card-add:not(.disabled)').forEach(card => {
      card.addEventListener('click', () => addToCart(parseInt(card.dataset.id)));
    });
  }

  function addToCart(id) {
    const m = BurjoDB.getMenus().find(x => x.id === id);
    if (!m || m.stok === 0) return;

    const existing = cart.find(c => c.id === id);
    const currentQty = existing ? existing.qty : 0;

    if (currentQty + 1 > m.stok) {
      showToast(`Stok ${m.nama} tidak cukup!`);
      return;
    }

    if (existing) {
      existing.qty++;
    } else {
      cart.push({ id: m.id, nama: m.nama, harga: m.harga, emoji: m.emoji, gambar: m.gambar, satuan: m.satuan, qty: 1 });
    }
    renderCart();
  }

  function changeQty(id, delta) {
    const item = cart.find(c => c.id === id);
    if (!item) return;
    const m = BurjoDB.getMenus().find(x => x.id === id);

    const newQty = item.qty + delta;
    if (newQty <= 0) {
      cart = cart.filter(c => c.id !== id);
    } else if (m && newQty > m.stok) {
      showToast(`Stok ${m.nama} tidak cukup!`);
      return;
    } else {
      item.qty = newQty;
    }
    renderCart();
  }

  function removeFromCart(id) {
    cart = cart.filter(c => c.id !== id);
    renderCart();
  }

  function clearCart() {
    if (cart.length === 0) return;
    if (!confirm('Kosongkan semua pesanan?')) return;
    cart = [];
    renderCart();
  }

  function getTotal() {
    return cart.reduce((a, c) => a + c.harga * c.qty, 0);
  }

  function renderCart() {
    const elItems = document.getElementById('cart-items');
    const elTotalItem = document.getElementById('cart-total-item');
    const elTotalBayar = document.getElementById('cart-total-bayar');
    const btnBayar = document.getElementById('btn-bayar');

    if (cart.length === 0) {
      elItems.innerHTML = `<div class="empty-cart">Belum ada item dipilih.<br>Klik menu di sebelah kiri untuk menambah.</div>`;
    } else {
      elItems.innerHTML = cart.map(c => `
        <div class="cart-item-row">
          <div class="cart-item-emoji">${menuThumb(c)}</div>
          <div class="cart-item-info">
            <div class="cart-item-name">${escapeHtml(c.nama)}</div>
            <div class="cart-item-price">${BurjoDB.formatRupiah(c.harga)} / ${c.satuan}</div>
          </div>
          <div class="qty-control">
            <button class="qty-btn" data-action="dec" data-id="${c.id}">−</button>
            <span class="qty-val">${c.qty}</span>
            <button class="qty-btn" data-action="inc" data-id="${c.id}">+</button>
          </div>
          <div class="cart-item-subtotal">${BurjoDB.formatRupiah(c.harga * c.qty)}</div>
          <button class="cart-item-remove" data-action="remove" data-id="${c.id}">&times;</button>
        </div>
      `).join('');

      elItems.querySelectorAll('[data-action]').forEach(btn => {
        const id = parseInt(btn.dataset.id);
        const action = btn.dataset.action;
        btn.addEventListener('click', () => {
          if (action === 'inc') changeQty(id, 1);
          else if (action === 'dec') changeQty(id, -1);
          else if (action === 'remove') removeFromCart(id);
        });
      });
    }

    const totalItem = cart.reduce((a, c) => a + c.qty, 0);
    const total = getTotal();
    elTotalItem.textContent = totalItem;
    elTotalBayar.textContent = BurjoDB.formatRupiah(total);
    btnBayar.disabled = cart.length === 0;

    hitungKembalian();
  }

  function hitungKembalian() {
    const total = getTotal();
    const bayarInput = document.getElementById('cart-bayar');
    const dibayar = parseInt(bayarInput.value) || 0;
    const kembalian = dibayar - total;
    document.getElementById('cart-kembalian').textContent = BurjoDB.formatRupiah(Math.max(0, kembalian));

    const kembalianEl = document.getElementById('cart-kembalian');
    kembalianEl.style.color = kembalian < 0 ? 'var(--c-danger)' : 'var(--c-primary)';
  }

  function prosesBayar() {
    if (cart.length === 0) return;
    const total = getTotal();
    const dibayar = parseInt(document.getElementById('cart-bayar').value) || 0;

    if (dibayar < total) {
      showToast('Uang yang dibayarkan kurang dari total belanja!');
      return;
    }

    // Kurangi stok tiap item
    cart.forEach(c => BurjoDB.reduceStok(c.id, c.qty));

    const kembalian = dibayar - total;
    const trx = BurjoDB.addTransaksi(cart.map(c => ({ ...c })), total, dibayar, kembalian);

    tampilkanStruk(trx);

    cart = [];
    renderCart();
    renderMenuGrid();
    updateHeaderStats();
    document.getElementById('cart-bayar').value = '';
  }

  function tampilkanStruk(trx) {
    const el = document.getElementById('struk-content');
    const waktu = new Date(trx.waktu).toLocaleString('id-ID');
    el.innerHTML = `
      <div class="struk-row"><span>Kode</span><b>${trx.kode}</b></div>
      <div class="struk-row"><span>Waktu</span><span>${waktu}</span></div>
      <div class="struk-divider"></div>
      ${trx.items.map(i => `
        <div class="struk-row"><span>${escapeHtml(i.nama)} x${i.qty}</span><span>${BurjoDB.formatRupiah(i.harga * i.qty)}</span></div>
      `).join('')}
      <div class="struk-divider"></div>
      <div class="struk-row"><span><b>Total</b></span><b>${BurjoDB.formatRupiah(trx.total)}</b></div>
      <div class="struk-row"><span>Dibayar</span><span>${BurjoDB.formatRupiah(trx.dibayar)}</span></div>
      <div class="struk-row"><span>Kembalian</span><span>${BurjoDB.formatRupiah(trx.kembalian)}</span></div>
    `;
    document.getElementById('modal-struk').style.display = 'flex';
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderMenuGrid();
    renderCart();

    document.getElementById('kasir-search').addEventListener('input', e => {
      filterState.search = e.target.value;
      renderMenuGrid();
    });

    document.getElementById('kasir-filter-kategori').addEventListener('change', e => {
      filterState.kategori = e.target.value;
      renderMenuGrid();
    });

    document.getElementById('btn-clear-cart').addEventListener('click', clearCart);
    document.getElementById('btn-bayar').addEventListener('click', prosesBayar);
    document.getElementById('cart-bayar').addEventListener('input', hitungKembalian);

    document.getElementById('btn-tutup-struk').addEventListener('click', () => {
      document.getElementById('modal-struk').style.display = 'none';
    });
  });

})();
