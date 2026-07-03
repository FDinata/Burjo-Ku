-- =========================================================
-- Skema Database Burjo-Ku
-- Gunakan file ini NANTI saat sudah siap menghubungkan
-- aplikasi ke MySQL (lihat README.md bagian "Upgrade ke Database").
-- =========================================================

CREATE DATABASE IF NOT EXISTS burjo_db;
USE burjo_db;

CREATE TABLE menu (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  kategori ENUM('makanan','minuman','snack') NOT NULL DEFAULT 'makanan',
  harga INT UNSIGNED NOT NULL,
  stok INT UNSIGNED NOT NULL DEFAULT 0,
  satuan VARCHAR(20) NOT NULL DEFAULT 'porsi',
  emoji VARCHAR(10) DEFAULT '🍽️',
  gambar VARCHAR(255) DEFAULT NULL,
  deskripsi VARCHAR(255) DEFAULT NULL,
  tersedia TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE transaksi (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kode VARCHAR(20) NOT NULL UNIQUE,
  total INT UNSIGNED NOT NULL,
  dibayar INT UNSIGNED NOT NULL,
  kembalian INT UNSIGNED NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE transaksi_item (
  id INT AUTO_INCREMENT PRIMARY KEY,
  transaksi_id INT NOT NULL,
  menu_id INT NOT NULL,
  nama_menu VARCHAR(100) NOT NULL, -- disimpan terpisah agar nama tidak berubah walau menu di-edit/dihapus
  harga_saat_jual INT UNSIGNED NOT NULL,
  qty INT UNSIGNED NOT NULL,
  FOREIGN KEY (transaksi_id) REFERENCES transaksi(id) ON DELETE CASCADE,
  FOREIGN KEY (menu_id) REFERENCES menu(id) ON DELETE SET NULL
);

-- Data contoh
INSERT INTO menu (nama, kategori, harga, stok, satuan, emoji, gambar, deskripsi, tersedia) VALUES
('Bubur Kacang Hijau', 'makanan', 5000, 40, 'porsi', '🥣', 'assets/img/bubur-kacang-hijau.jpg', 'Manis & hangat, cocok untuk sarapan', 1),
('Indomie Goreng', 'makanan', 7000, 35, 'porsi', '🍜', 'assets/img/indomie-goreng.jpg', 'Indomie goreng telur favorit', 1),
('Teh Manis Hangat', 'minuman', 3000, 60, 'gelas', '🍵', 'assets/img/teh-manis-hangat.jpg', 'Teh manis hangat segar', 1),
('Kopi Hitam', 'minuman', 4000, 45, 'gelas', '☕', 'assets/img/kopi-hitam.jpg', 'Kopi robusta pilihan', 1),
('Es Jeruk', 'minuman', 5000, 3, 'gelas', '🥤', 'assets/img/es-jeruk.jpg', 'Jeruk peras segar', 1),
('Gorengan', 'snack', 2000, 25, 'pcs', '🧆', 'assets/img/gorengan.jpg', 'Tempe, tahu, bakwan', 1);
