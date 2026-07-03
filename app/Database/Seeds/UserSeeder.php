<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run()
    {
        $now = date('Y-m-d H:i:s');

        // Jangan seed ulang kalau user admin sudah ada
        $existing = $this->db->table('users')->where('username', 'admin')->get()->getRow();
        if ($existing) {
            return;
        }

        $this->db->table('users')->insert([
            'nama'       => 'Admin Burjo-Ku',
            'username'   => 'admin',
            // Password default: admin123 (WAJIB diganti setelah login pertama kali)
            'password'   => password_hash('admin123', PASSWORD_DEFAULT),
            'role'       => 'admin',
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $this->db->table('users')->insert([
            'nama'       => 'Kasir Burjo-Ku',
            'username'   => 'kasir',
            'password'   => password_hash('kasir123', PASSWORD_DEFAULT),
            'role'       => 'kasir',
            'created_at' => $now,
            'updated_at' => $now,
        ]);
    }
}
