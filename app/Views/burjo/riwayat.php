<?= $this->extend('burjo/layout') ?>

<?= $this->section('content') ?>

<div class="toolbar">
  <div class="search-box">
    <span>🔎</span>
    <input type="text" id="riwayat-search" placeholder="Cari kode transaksi atau menu...">
  </div>
  <select class="filter-sel" id="riwayat-filter-tanggal">
    <option value="semua">Semua Tanggal</option>
    <option value="hari-ini">Hari Ini</option>
    <option value="minggu-ini">Minggu Ini</option>
  </select>
</div>

<div class="summary-grid" id="riwayat-summary">
  <!-- Diisi otomatis oleh JS -->
</div>

<div id="riwayat-list">
  <!-- Diisi otomatis oleh JS -->
</div>

<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script src="<?= base_url('assets/js/riwayat-page.js') ?>"></script>
<?= $this->endSection() ?>
