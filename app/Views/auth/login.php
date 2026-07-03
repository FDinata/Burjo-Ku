<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title><?= esc($title ?? 'Login - Burjo-Ku') ?></title>
<link rel="stylesheet" href="<?= base_url('assets/css/burjo.css') ?>">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
  body{background:var(--c-primary-dark);min-height:100vh;display:flex;align-items:center;justify-content:center}
  .login-box{background:#fff;border-radius:var(--radius-lg);padding:32px;width:100%;max-width:360px;box-shadow:0 10px 30px rgba(0,0,0,.25)}
  .login-logo{width:56px;height:56px;border-radius:50%;overflow:hidden;margin:0 auto 12px;display:block}
  .login-logo img{width:100%;height:100%;object-fit:cover}
  .login-title{text-align:center;font-size:19px;font-weight:700;color:var(--c-primary-dark);margin-bottom:2px}
  .login-sub{text-align:center;font-size:13px;color:var(--c-text-secondary);margin-bottom:22px}
  .alert{padding:10px 14px;border-radius:var(--radius-md);font-size:13px;margin-bottom:16px}
  .alert-danger{background:var(--c-danger-bg);color:var(--c-danger)}
  .alert-success{background:var(--c-success-bg);color:var(--c-success)}
  .login-hint{margin-top:18px;font-size:12px;color:var(--c-text-secondary);text-align:center;line-height:1.6}
</style>
</head>
<body>

<div class="login-box">
  <span class="login-logo"><img src="<?= base_url('assets/img/logo.png') ?>" alt="Burjo-Ku"></span>
  <div class="login-title">Burjo-Ku</div>
  <div class="login-sub">Masuk untuk mengelola menu &amp; kasir</div>

  <?php if (session()->getFlashdata('success')): ?>
    <div class="alert alert-success"><?= esc(session()->getFlashdata('success')) ?></div>
  <?php endif; ?>

  <?php $errors = session()->getFlashdata('errors'); ?>
  <?php if (!empty($errors)): ?>
    <div class="alert alert-danger">
      <?= esc(is_array($errors) ? implode(' ', $errors) : $errors) ?>
    </div>
  <?php endif; ?>

  <form action="<?= base_url('login') ?>" method="post">
    <?= csrf_field() ?>

    <div class="form-group">
      <label class="form-label">Username</label>
      <input type="text" name="username" class="form-input" placeholder="admin" value="<?= esc(old('username')) ?>" required autofocus>
    </div>

    <div class="form-group">
      <label class="form-label">Password</label>
      <input type="password" name="password" class="form-input" placeholder="********" required>
    </div>

    <button type="submit" class="btn-primary" style="width:100%;margin-top:6px">Masuk</button>
  </form>

  <div class="login-hint">
    Akun demo hasil seeding:<br>
    <b>admin</b> / admin123 &bull; <b>kasir</b> / kasir123
  </div>
</div>

</body>
</html>
