<?php

namespace App\Models;

use CodeIgniter\Model;

class TransaksiItemModel extends Model
{
    protected $table         = 'transaksi_item';
    protected $primaryKey    = 'id';
    protected $returnType    = 'array';
    protected $allowedFields = ['transaksi_id', 'menu_id', 'nama_menu', 'harga_saat_jual', 'qty'];

    protected $useTimestamps = false;
}
