<?php

namespace App\Controllers;

use App\Models\TransaksiModel;
use CodeIgniter\Controller;
use CodeIgniter\API\ResponseTrait;

/** Endpoint JSON riwayat transaksi, dipakai halaman Riwayat & Dashboard. */
class TransaksiApiController extends Controller
{
    use ResponseTrait;

    public function index()
    {
        $model = new TransaksiModel();
        return $this->respond($model->getRiwayat(200));
    }
}
