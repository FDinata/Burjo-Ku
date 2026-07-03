<?= $this->extend('burjo/layout') ?>

<?= $this->section('content') ?>

<div class="section-title">Ringkasan Hari Ini</div>
<div class="summary-grid" id="dash-summary-today">
  <!-- Diisi otomatis oleh JS -->
</div>

<div class="dash-grid-2">
  <div>
    <div class="section-title">Komposisi Kategori Menu</div>
    <div id="dash-kategori" class="list-view"></div>
  </div>
  <div>
    <div class="section-title">Menu Terlaris</div>
    <div id="dash-terlaris" class="list-view"></div>
  </div>
</div>

<div class="section-title" id="dash-lowstock-title">⚠️ Perhatian — Stok Menipis</div>
<div id="dash-lowstock" class="list-view"></div>

<?= $this->endSection() ?>

<?= $this->section('scripts') ?>
<script src="<?= base_url('assets/js/dashboard-page.js') ?>"></script>
<?= $this->endSection() ?>
