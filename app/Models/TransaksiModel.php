<?php

namespace App\Models;

use CodeIgniter\Model;

class TransaksiModel extends Model
{
    protected $table          = 'transaksi';
    protected $primaryKey     = 'id';
    protected $returnType     = 'array';
    protected $allowedFields  = ['kode', 'user_id', 'total', 'dibayar', 'kembalian'];

    protected $useTimestamps = true;
    protected $createdField  = 'created_at';
    protected $updatedField  = false;

    /** Riwayat transaksi terbaru lebih dulu, lengkap dengan item-nya */
    public function getRiwayat(int $limit = 50)
    {
        $rows = $this->orderBy('created_at', 'DESC')->findAll($limit);
        $itemModel = new TransaksiItemModel();

        $result = [];
        foreach ($rows as $t) {
            $rawItems = $itemModel->where('transaksi_id', $t['id'])->findAll();
            $items = array_map(function ($i) {
                return [
                    'id'    => $i['menu_id'],
                    'nama'  => $i['nama_menu'],
                    'harga' => (int) $i['harga_saat_jual'],
                    'qty'   => (int) $i['qty'],
                ];
            }, $rawItems);

            $result[] = [
                'id'        => $t['id'],
                'kode'      => $t['kode'],
                'items'     => $items,
                'total'     => (int) $t['total'],
                'dibayar'   => (int) $t['dibayar'],
                'kembalian' => (int) $t['kembalian'],
                'waktu'     => $t['created_at'],
            ];
        }

        return $result;
    }

    public function generateKode(): string
    {
        $nextId = $this->db->table($this->table)->countAll() + 1;
        return 'TRX' . str_pad((string) $nextId, 4, '0', STR_PAD_LEFT);
    }
}
