<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;

class MenuSeeder extends Seeder
{
    public function run()
    {
        $now = date('Y-m-d H:i:s');

        $menus = [
            ['nama' => 'Bubur Kacang Hijau', 'kategori' => 'makanan', 'harga' => 5000, 'stok' => 40, 'satuan' => 'porsi', 'emoji' => '🥣', 'gambar' => 'assets/img/bubur-kacang-hijau.jpg', 'deskripsi' => 'Manis & hangat, cocok untuk sarapan', 'tersedia' => 1],
            ['nama' => 'Indomie Goreng',     'kategori' => 'makanan', 'harga' => 7000, 'stok' => 35, 'satuan' => 'porsi', 'emoji' => '🍜', 'gambar' => 'assets/img/indomie-goreng.jpg', 'deskripsi' => 'Indomie goreng telur favorit', 'tersedia' => 1],
            ['nama' => 'Nasi Telur Ceplok',  'kategori' => 'makanan', 'harga' => 8000, 'stok' => 25, 'satuan' => 'porsi', 'emoji' => '🍚', 'gambar' => 'assets/img/nasi-telur-ceplok.jpg', 'deskripsi' => 'Nasi hangat + telur ceplok + kecap', 'tersedia' => 1],
            ['nama' => 'Teh Manis Hangat',   'kategori' => 'minuman', 'harga' => 3000, 'stok' => 60, 'satuan' => 'gelas', 'emoji' => '🍵', 'gambar' => 'assets/img/teh-manis-hangat.jpg', 'deskripsi' => 'Teh manis hangat segar', 'tersedia' => 1],
            ['nama' => 'Kopi Hitam',         'kategori' => 'minuman', 'harga' => 4000, 'stok' => 45, 'satuan' => 'gelas', 'emoji' => '☕', 'gambar' => 'assets/img/kopi-hitam.jpg', 'deskripsi' => 'Kopi robusta pilihan', 'tersedia' => 1],
            ['nama' => 'Es Jeruk',           'kategori' => 'minuman', 'harga' => 5000, 'stok' => 3,  'satuan' => 'gelas', 'emoji' => '🥤', 'gambar' => 'assets/img/es-jeruk.jpg', 'deskripsi' => 'Jeruk peras segar', 'tersedia' => 1],
            ['nama' => 'Susu Cokelat',       'kategori' => 'minuman', 'harga' => 6000, 'stok' => 20, 'satuan' => 'gelas', 'emoji' => '🥛', 'gambar' => 'assets/img/susu-cokelat.jpg', 'deskripsi' => 'Susu UHT cokelat dingin', 'tersedia' => 1],
            ['nama' => 'Roti Bakar',         'kategori' => 'snack',   'harga' => 8000, 'stok' => 0,  'satuan' => 'buah',  'emoji' => '🍞', 'gambar' => 'assets/img/roti-bakar.jpg', 'deskripsi' => 'Roti bakar cokelat/kacang/strawberry', 'tersedia' => 0],
            ['nama' => 'Gorengan',           'kategori' => 'snack',   'harga' => 2000, 'stok' => 25, 'satuan' => 'pcs',   'emoji' => '🧆', 'gambar' => 'assets/img/gorengan.jpg', 'deskripsi' => 'Tempe, tahu, bakwan', 'tersedia' => 1],
        ];

        foreach ($menus as &$m) {
            $m['created_at'] = $now;
            $m['updated_at'] = $now;
        }
        unset($m);

        // Kosongkan dulu supaya seeder aman dijalankan berkali-kali saat development
	$this->db->disableForeignKeyChecks();
        $this->db->table('menus')->truncate();
        $this->db->table('menus')->insertBatch($menus);
	$this->db->enableForeignKeyChecks();
    }
}
