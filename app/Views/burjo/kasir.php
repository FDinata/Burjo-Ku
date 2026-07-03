<?= $this->extend('burjo/layout') ?>

<?= $this->section('content') ?>

<div class="kasir-layout">

  <!-- ============ PANEL KIRI: DAFTAR MENU ============ -->
  <div class="kasir-menu-panel">
    <div class="toolbar">
      <div class="search-box">
        <span>🔎</span>
        <input type="text" id="kasir-search" placeholder="Cari menu...">
      </div>
      <select class="filter-sel" id="kasir-filter-kategori">
        <option value="semua">Semua</option>
        <option value="makanan">Makanan</option>
        <option value="minuman">Minuman</option>
        <option value="snack">Snack</option>
      </select>
    </div>
    <div id="kasir-menu-grid" class="card-grid">
      <!-- Diisi otomatis oleh JS -->
    </div>
  </div>

  <!-- ============ PANEL KANAN: KERANJANG / STRUK ============ -->
  <div class="kasir-cart-panel">
    <div class="cart-header">
      <span>🧾 Pesanan</span>
      <button class="btn-link" id="btn-clear-cart">Kosongkan</button>
    </div>

    <div class="cart-items" id="cart-items">
      <div class="empty-cart">Belum ada item dipilih.<br>Klik menu di sebelah kiri untuk menambah.</div>
    </div>

    <div class="cart-summary">
      <div class="cart-row">
        <span>Total Item</span>
        <span id="cart-total-item">0</span>
      </div>
      <div class="cart-row cart-total">
        <span>Total Bayar</span>
        <span id="cart-total-bayar">Rp0</span>
      </div>

      <div class="form-group">
        <label class="form-label">Uang Dibayar (Rp)</label>
        <input type="number" class="form-input" id="cart-bayar" placeholder="Masukkan nominal uang">
      </div>

      <div class="cart-row cart-kembalian">
        <span>Kembalian</span>
        <span id="cart-kembalian">Rp0</span>
      </div>

      <button class="btn-primary btn-bayar" id="btn-bayar">✅ Proses Bayar</button>
    </div>
  </div>

</div>

<!-- ============ MODAL STRUK SUKSES ============ -->
<div class="modal-overlay" id="modal-struk" style="display:none">
  <div class="modal modal-struk">
    <div class="struk-success">✅</div>
    <div class="modal-title" style="justify-content:center">Transaksi Berhasil!</div>
    <div id="struk-content" class="struk-box"></div>
    <div class="modal-actions" style="justify-content:center">
      <button class="btn-primary" id="btn-tutup-struk">Transaksi Baru</button>
    </div>
  </div>
</div>

<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script src="<?= base_url('assets/js/kasir-page.js') ?>"></script>
<?= $this->endSection() ?>
