<?= $this->extend('burjo/layout') ?>

<?= $this->section('content') ?>

<div class="toolbar">
  <div class="search-box">
    <span>🔎</span>
    <input type="text" id="search-input" placeholder="Cari menu...">
  </div>

  <select class="filter-sel" id="filter-kategori">
    <option value="semua">Semua Kategori</option>
    <option value="makanan">Makanan</option>
    <option value="minuman">Minuman</option>
    <option value="snack">Snack</option>
  </select>

  <div class="view-toggle">
    <button class="view-btn active" data-view="grid" id="btn-view-grid" title="Tampilan Grid">▦</button>
    <button class="view-btn" data-view="list" id="btn-view-list" title="Tampilan List">☰</button>
  </div>

  <a class="btn-cancel" href="<?= base_url('menu/pdf') ?>" target="_blank">📄 Export PDF</a>
  <button class="btn-primary" id="btn-tambah-menu">+ Tambah Menu</button>
</div>

<div id="menu-container">
  <!-- Diisi otomatis oleh JS: renderMenuGrid() / renderMenuList() -->
</div>

<!-- ============ MODAL TAMBAH / EDIT MENU ============ -->
<div class="modal-overlay" id="modal-menu" style="display:none">
  <div class="modal">
    <div class="modal-title">
      <span id="modal-title-text">Tambah Menu Baru</span>
      <button class="btn-close" id="btn-close-modal">&times;</button>
    </div>

    <form id="form-menu">
      <input type="hidden" id="f-id">

      <div class="form-group">
        <label class="form-label">Nama Menu</label>
        <input type="text" class="form-input" id="f-nama" placeholder="cth. Bubur Kacang Hijau" required>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Kategori</label>
          <select class="form-select" id="f-kategori">
            <option value="makanan">Makanan</option>
            <option value="minuman">Minuman</option>
            <option value="snack">Snack</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Harga (Rp)</label>
          <input type="number" class="form-input" id="f-harga" placeholder="5000" required min="0">
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Stok Tersedia</label>
          <input type="number" class="form-input" id="f-stok" placeholder="50" required min="0">
        </div>
        <div class="form-group">
          <label class="form-label">Satuan</label>
          <select class="form-select" id="f-satuan">
            <option value="porsi">Porsi</option>
            <option value="gelas">Gelas</option>
            <option value="bungkus">Bungkus</option>
            <option value="buah">Buah</option>
            <option value="pcs">Pcs</option>
          </select>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Deskripsi (opsional)</label>
        <input type="text" class="form-input" id="f-deskripsi" placeholder="cth. Manis, hangat, cocok untuk sarapan">
      </div>

      <div class="form-group">
        <label class="form-label">URL Foto (opsional)</label>
        <input type="text" class="form-input" id="f-gambar" placeholder="cth. assets/img/nama-foto.jpg atau link https://...">
      </div>

      <div class="form-group">
        <label class="form-label">Ikon Menu (dipakai jika tanpa foto)</label>
        <div class="emoji-picker" id="emoji-picker"></div>
      </div>

      <div class="form-group form-check">
        <input type="checkbox" id="f-tersedia" checked>
        <label for="f-tersedia">Tersedia untuk dijual</label>
      </div>

      <div class="modal-actions">
        <button type="button" class="btn-cancel" id="btn-batal-modal">Batal</button>
        <button type="submit" class="btn-primary">💾 Simpan</button>
      </div>
    </form>
  </div>
</div>

<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script src="<?= base_url('assets/js/menu-page.js') ?>"></script>
<?= $this->endSection() ?>
