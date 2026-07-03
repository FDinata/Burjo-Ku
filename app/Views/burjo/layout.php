<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title><?= esc($title ?? 'Burjo-Ku') ?></title>
<link rel="stylesheet" href="<?= base_url('assets/css/burjo.css') ?>">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
</head>
<body>

<div class="app-shell">

  <!-- ============ HEADER ============ -->
  <header class="header">
    <div class="header-left">
      <div class="header-logo"><img src="<?= base_url('assets/img/logo.png') ?>" alt="Burjo-Ku"></div>
      <div>
        <div class="header-title">Burjo-Ku</div>
        <div class="header-sub">Sistem Manajemen Menu &amp; Kasir</div>
      </div>
    </div>
    <div class="header-right" id="header-stats">
      <!-- Diisi otomatis oleh JS (burjo.js) dari data menu -->
    </div>
    <div style="display:flex;align-items:center;gap:10px;margin-left:10px">
      <span style="color:#D1FAE5;font-size:13px">👤 <?= esc(session()->get('user_nama') ?? '') ?></span>
      <a href="<?= base_url('logout') ?>" class="badge-stat" style="cursor:pointer">Logout</a>
    </div>
  </header>

  <!-- ============ NAVIGASI ============ -->
  <nav class="nav">
    <a href="<?= base_url('dashboard') ?>" class="nav-btn <?= ($activeMenu ?? '') === 'dashboard' ? 'active' : '' ?>">
      <span>📊</span> Dashboard
    </a>
    <a href="<?= base_url('menu') ?>" class="nav-btn <?= ($activeMenu ?? '') === 'menu' ? 'active' : '' ?>">
      <span>🍲</span> Kelola Menu
    </a>
    <a href="<?= base_url('kasir') ?>" class="nav-btn <?= ($activeMenu ?? '') === 'kasir' ? 'active' : '' ?>">
      <span>🧾</span> Kasir
    </a>
    <a href="<?= base_url('riwayat') ?>" class="nav-btn <?= ($activeMenu ?? '') === 'riwayat' ? 'active' : '' ?>">
      <span>🕒</span> Riwayat
    </a>
  </nav>

  <!-- ============ KONTEN HALAMAN ============ -->
  <main class="content">
    <?= $this->renderSection('content') ?>
  </main>

</div>

<div class="toast" id="toast"></div>

<script>window.BASE_ASSET_URL = '<?= base_url('') ?>';</script>
<script>window.BASE_API_URL = '<?= base_url('') ?>';</script>
<script src="<?= base_url('assets/js/burjo.js') ?>"></script>
<?= $this->renderSection('scripts') ?>

</body>
</html>
