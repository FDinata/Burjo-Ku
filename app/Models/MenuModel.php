<?php

namespace App\Models;

use CodeIgniter\Model;

class MenuModel extends Model
{
    protected $table          = 'menus';
    protected $primaryKey     = 'id';
    protected $returnType     = 'array';
    protected $useSoftDeletes = false;
    protected $allowedFields  = [
        'nama', 'kategori', 'harga', 'stok', 'satuan',
        'emoji', 'gambar', 'deskripsi', 'tersedia',
    ];

    protected $useTimestamps = true;
    protected $createdField  = 'created_at';
    protected $updatedField  = 'updated_at';

    protected $validationRules = [
        'nama'     => 'required|min_length[2]|max_length[100]',
        'kategori' => 'required|in_list[makanan,minuman,snack]',
        'harga'    => 'required|integer|greater_than[0]',
        'stok'     => 'permit_empty|integer|greater_than_equal_to[0]',
        'satuan'   => 'required|max_length[20]',
    ];

    /** Menu yang tersedia untuk dijual (dipakai di halaman Kasir) */
    public function getTersedia()
    {
        return $this->where('tersedia', 1)->findAll();
    }

    /** Menu dengan stok menipis (<=threshold), dipakai di Dashboard */
    public function getLowStock(int $threshold = 5)
    {
        return $this->where('stok <=', $threshold)->orderBy('stok', 'ASC')->findAll();
    }

    /** Kurangi stok setelah transaksi berhasil */
    public function reduceStok(int $id, int $qty)
    {
        $menu = $this->find($id);
        if (!$menu) {
            return false;
        }
        $newStok = max(0, $menu['stok'] - $qty);
        return $this->update($id, ['stok' => $newStok]);
    }
}
