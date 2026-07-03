<?php

namespace App\Controllers;

use App\Models\MenuModel;
use CodeIgniter\Controller;
use CodeIgniter\API\ResponseTrait;

/**
 * Endpoint JSON untuk CRUD menu, dipakai oleh halaman Kelola Menu & Kasir.
 * Semua operasi lewat MenuModel (SOAL 02) yang membaca/menulis ke DB asli.
 */
class MenuApiController extends Controller
{
    use ResponseTrait;

    protected MenuModel $menuModel;

    public function __construct()
    {
        $this->menuModel = new MenuModel();
    }

    /** GET /api/menu -> semua menu (dipakai Kelola Menu & Dashboard) */
    public function index()
    {
        return $this->respond($this->menuModel->orderBy('id', 'ASC')->findAll());
    }

    /** GET /api/menu/tersedia -> hanya yang tersedia (dipakai Kasir) */
    public function tersedia()
    {
        return $this->respond($this->menuModel->getTersedia());
    }

    /** POST /api/menu -> tambah menu baru */
    public function store()
    {
        $data = $this->request->getJSON(true) ?? $this->request->getPost();

        $payload = [
            'nama'      => trim($data['nama'] ?? ''),
            'kategori'  => $data['kategori'] ?? 'makanan',
            'harga'     => (int) ($data['harga'] ?? 0),
            'stok'      => (int) ($data['stok'] ?? 0),
            'satuan'    => $data['satuan'] ?? 'porsi',
            'emoji'     => $data['emoji'] ?? '🍽️',
            'gambar'    => $data['gambar'] ?? null,
            'deskripsi' => $data['deskripsi'] ?? '',
            'tersedia'  => !empty($data['tersedia']) ? 1 : 0,
        ];

        if (!$this->menuModel->validate($payload)) {
            return $this->fail($this->menuModel->errors(), 422);
        }

        $id = $this->menuModel->insert($payload, true);
        return $this->respondCreated($this->menuModel->find($id));
    }

    /** POST /api/menu/(:num) -> update menu (pakai POST supaya kompatibel form biasa) */
    public function update($id = null)
    {
        $menu = $this->menuModel->find($id);
        if (!$menu) {
            return $this->failNotFound('Menu tidak ditemukan.');
        }

        $data = $this->request->getJSON(true) ?? $this->request->getPost();

        $payload = [
            'nama'      => trim($data['nama'] ?? $menu['nama']),
            'kategori'  => $data['kategori'] ?? $menu['kategori'],
            'harga'     => (int) ($data['harga'] ?? $menu['harga']),
            'stok'      => (int) ($data['stok'] ?? $menu['stok']),
            'satuan'    => $data['satuan'] ?? $menu['satuan'],
            'emoji'     => $data['emoji'] ?? $menu['emoji'],
            'gambar'    => array_key_exists('gambar', $data) ? $data['gambar'] : $menu['gambar'],
            'deskripsi' => $data['deskripsi'] ?? $menu['deskripsi'],
            'tersedia'  => array_key_exists('tersedia', $data) ? (!empty($data['tersedia']) ? 1 : 0) : $menu['tersedia'],
        ];

        if (!$this->menuModel->validate($payload)) {
            return $this->fail($this->menuModel->errors(), 422);
        }

        $this->menuModel->update($id, $payload);
        return $this->respond($this->menuModel->find($id));
    }

    /** POST /api/menu/(:num)/toggle -> aktif/nonaktifkan menu */
    public function toggle($id = null)
    {
        $menu = $this->menuModel->find($id);
        if (!$menu) {
            return $this->failNotFound('Menu tidak ditemukan.');
        }

        $this->menuModel->update($id, ['tersedia' => $menu['tersedia'] ? 0 : 1]);
        return $this->respond($this->menuModel->find($id));
    }

    /** POST /api/menu/(:num)/delete -> hapus menu */
    public function delete($id = null)
    {
        $menu = $this->menuModel->find($id);
        if (!$menu) {
            return $this->failNotFound('Menu tidak ditemukan.');
        }

        $this->menuModel->delete($id);
        return $this->respondDeleted(['id' => $id]);
    }
}
