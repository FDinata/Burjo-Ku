/**
 * kasir-page.js
 * Logika halaman Kasir: pilih menu (dari MenuModel/DB), kelola keranjang
 * lewat App\Libraries\Cart (session server-side) via BurjoAPI, lalu checkout.
 */

(function () {

  let menus = [];         // daftar menu tersedia, dari /api/menu/tersedia
  let filterState = { search: '', kategori: 'semua' };

  function findMenu(id) {
    return menus.find(m => Number(m.id) === Number(id));
  }

  async function loadMenus() {
    try {
      menus = await BurjoAPI.getMenusTersedia();
    } catch (e) {
      menus = [];
      showToast('Gagal memuat menu dari server.');
    }
    renderMenuGrid();
  }

  function renderMenuGrid() {
    const el = document.getElementById('kasir-menu-grid');
    const q = filterState.search.toLowerCase();
    const filtered = menus.filter(m => {
      const qok = !q || m.nama.toLowerCase().includes(q);
      const kok = filterState.kategori === 'semua' || m.kategori === filterState.kategori;
      return qok && kok;
    });

    if (filtered.length === 0) {
      el.innerHTML = `<div class="empty"><span class="empty-icon">🍽️</span>Menu tidak ditemukan atau belum tersedia.</div>`;
      return;
    }

    el.innerHTML = filtered.map(m => {
      const habis = Number(m.stok) === 0;
      return `
      <div class="menu-card kasir-card-add ${habis ? 'disabled' : ''}" data-id="${m.id}">
        <span class="cat-pill cat-${m.kategori}">${m.kategori}</span>
        <div class="menu-card-img">${menuThumb(m)}</div>
        <div class="menu-card-body">
          <div class="menu-card-name">${escapeHtml(m.nama)}</div>
          <div class="menu-card-price">${formatRupiah(m.harga)}</div>
          <div class="menu-card-stock ${habis ? 'stock-out' : 'stock-ok'}">${habis ? 'Stok habis' : 'Stok: ' + m.stok + ' ' + m.satuan}</div>
        </div>
      </div>`;
    }).join('');

    el.querySelectorAll('.kasir-card-add:not(.disabled)').forEach(card => {
      card.addEventListener('click', () => addToCart(parseInt(card.dataset.id)));
    });
  }

  async function addToCart(id) {
    try {
      const state = await BurjoAPI.cartInsert(id, 1);
      renderCart(state);
    } catch (e) {
      showToast(e.message || 'Gagal menambah ke keranjang.');
    }
  }

  async function changeQty(id, delta) {
    try {
      const current = await BurjoAPI.getCart();
      const item = current.items.find(c => String(c.id) === String(id));
      const newQty = (item ? item.qty : 0) + delta;
      const state = await BurjoAPI.cartUpdate(id, newQty);
      renderCart(state);
    } catch (e) {
      showToast(e.message || 'Gagal mengubah jumlah.');
    }
  }

  async function removeFromCart(id) {
    try {
      const state = await BurjoAPI.cartRemove(id);
      renderCart(state);
    } catch (e) {
      showToast(e.message || 'Gagal menghapus item.');
    }
  }

  async function clearCart() {
    const current = await BurjoAPI.getCart();
    if (current.items.length === 0) return;
    if (!confirm('Kosongkan semua pesanan?')) return;
    try {
      const state = await BurjoAPI.cartDestroy();
      renderCart(state);
    } catch (e) {
      showToast(e.message || 'Gagal mengosongkan keranjang.');
    }
  }

  function renderCart(cartState) {
    const cart = cartState.items;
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
            <div class="cart-item-price">${formatRupiah(c.harga)} / ${c.satuan}</div>
          </div>
          <div class="qty-control">
            <button class="qty-btn" data-action="dec" data-id="${c.id}">−</button>
            <span class="qty-val">${c.qty}</span>
            <button class="qty-btn" data-action="inc" data-id="${c.id}">+</button>
          </div>
          <div class="cart-item-subtotal">${formatRupiah(c.harga * c.qty)}</div>
          <button class="cart-item-remove" data-action="remove" data-id="${c.id}">&times;</button>
        </div>
      `).join('');

      elItems.querySelectorAll('[data-action]').forEach(btn => {
        const id = btn.dataset.id;
        const action = btn.dataset.action;
        btn.addEventListener('click', () => {
          if (action === 'inc') changeQty(id, 1);
          else if (action === 'dec') changeQty(id, -1);
          else if (action === 'remove') removeFromCart(id);
        });
      });
    }

    elTotalItem.textContent = cartState.totalItems;
    elTotalBayar.textContent = formatRupiah(cartState.total);
    btnBayar.disabled = cart.length === 0;

    hitungKembalian(cartState.total);
  }

  function hitungKembalian(total) {
    const bayarInput = document.getElementById('cart-bayar');
    const dibayar = parseInt(bayarInput.value) || 0;
    const kembalian = dibayar - total;
    const kembalianEl = document.getElementById('cart-kembalian');
    kembalianEl.textContent = formatRupiah(Math.max(0, kembalian));
    kembalianEl.style.color = kembalian < 0 ? 'var(--c-danger)' : 'var(--c-primary)';
  }

  async function prosesBayar() {
    const dibayar = parseInt(document.getElementById('cart-bayar').value) || 0;

    try {
      const trx = await BurjoAPI.cartCheckout(dibayar);
      tampilkanStruk(trx);
      await loadMenus();
      renderCart({ items: [], total: 0, totalItems: 0 });
      updateHeaderStats();
      document.getElementById('cart-bayar').value = '';
    } catch (e) {
      showToast(e.message || 'Gagal memproses pembayaran.');
    }
  }

  function tampilkanStruk(trx) {
    const el = document.getElementById('struk-content');
    const waktu = new Date().toLocaleString('id-ID');
    el.innerHTML = `
      <div class="struk-row"><span>Kode</span><b>${trx.kode}</b></div>
      <div class="struk-row"><span>Waktu</span><span>${waktu}</span></div>
      <div class="struk-divider"></div>
      ${trx.items.map(i => `
        <div class="struk-row"><span>${escapeHtml(i.nama)} x${i.qty}</span><span>${formatRupiah(i.harga * i.qty)}</span></div>
      `).join('')}
      <div class="struk-divider"></div>
      <div class="struk-row"><span><b>Total</b></span><b>${formatRupiah(trx.total)}</b></div>
      <div class="struk-row"><span>Dibayar</span><span>${formatRupiah(trx.dibayar)}</span></div>
      <div class="struk-row"><span>Kembalian</span><span>${formatRupiah(trx.kembalian)}</span></div>
    `;
    document.getElementById('modal-struk').style.display = 'flex';
  }

  document.addEventListener('DOMContentLoaded', async () => {
    await loadMenus();
    const initialCart = await BurjoAPI.getCart();
    renderCart(initialCart);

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
    document.getElementById('cart-bayar').addEventListener('input', async () => {
      const state = await BurjoAPI.getCart();
      hitungKembalian(state.total);
    });

    document.getElementById('btn-tutup-struk').addEventListener('click', () => {
      document.getElementById('modal-struk').style.display = 'none';
    });
  });

})();
