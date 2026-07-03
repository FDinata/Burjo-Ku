<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  body{font-family: Helvetica, Arial, sans-serif; color:#1F2937; font-size:12px;}
  .header{border-bottom:3px solid #2D6A4F; padding-bottom:10px; margin-bottom:16px;}
  .header h1{color:#2D6A4F; font-size:20px; margin:0 0 2px 0;}
  .header p{margin:0; color:#6B7280; font-size:11px;}
  table{width:100%; border-collapse:collapse; margin-top:8px;}
  th{background:#F0FFF4; color:#1B4332; text-align:left; padding:8px; font-size:11px; border-bottom:2px solid #2D6A4F;}
  td{padding:8px; border-bottom:1px solid #E5E7EB; vertical-align:middle;}
  .foto{width:42px; height:42px; border-radius:6px;}
  .kategori{display:inline-block; padding:2px 8px; border-radius:10px; font-size:9px; font-weight:bold;}
  .kat-makanan{background:#D1FAE5; color:#065F46;}
  .kat-minuman{background:#DBEAFE; color:#1E40AF;}
  .kat-snack{background:#FEF3C7; color:#92400E;}
  .harga{font-weight:bold; color:#2D6A4F;}
  .habis{color:#DC2626; font-size:10px;}
  .tersedia{color:#065F46; font-size:10px;}
  .footer{margin-top:20px; font-size:10px; color:#9CA3AF; text-align:center;}
</style>
</head>
<body>

<div class="header">
  <h1>Daftar Produk - Burjo-Ku</h1>
  <p>Dicetak pada <?= esc($tanggal) ?> &bull; Total <?= count($menus) ?> item</p>
</div>

<table>
  <thead>
    <tr>
      <th>Foto</th>
      <th>Nama Menu</th>
      <th>Kategori</th>
      <th>Harga</th>
      <th>Stok</th>
      <th>Status</th>
    </tr>
  </thead>
  <tbody>
    <?php foreach ($menus as $m): ?>
      <tr>
        <td>
          <?php if (!empty($m['gambar'])): ?>
            <img class="foto" src="<?= $imgPath . $m['gambar'] ?>" alt="">
          <?php else: ?>
            &mdash;
          <?php endif; ?>
        </td>
        <td>
          <b><?= esc($m['nama']) ?></b><br>
          <span style="color:#6B7280;font-size:10px;"><?= esc($m['deskripsi'] ?? '') ?></span>
        </td>
        <td><span class="kategori kat-<?= esc($m['kategori']) ?>"><?= esc($m['kategori']) ?></span></td>
        <td class="harga">Rp<?= number_format($m['harga'], 0, ',', '.') ?></td>
        <td><?= (int) $m['stok'] ?> <?= esc($m['satuan']) ?></td>
        <td>
          <?php if ($m['tersedia'] && $m['stok'] > 0): ?>
            <span class="tersedia">&#9679; Tersedia</span>
          <?php else: ?>
            <span class="habis">&#9679; Tidak tersedia</span>
          <?php endif; ?>
        </td>
      </tr>
    <?php endforeach; ?>
  </tbody>
</table>

<div class="footer">Burjo-Ku &mdash; Sistem Manajemen Menu &amp; Kasir</div>

</body>
</html>
