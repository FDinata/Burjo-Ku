<?php

namespace App\Controllers;

use App\Libraries\Cart;
use App\Models\MenuModel;
use App\Models\TransaksiModel;
use App\Models\TransaksiItemModel;
use CodeIgniter\Controller;

/**
 * Endpoint JSON untuk fitur keranjang belanja di halaman Kasir.
 * Semua aksi cart didelegasikan ke App\Libraries\Cart (SOAL 05).
 */
class CartController extends Controller
{
    protected Cart $cart;
    protected MenuModel $menuModel;

    public function __construct()
    {
        $this->cart = new Cart();
        $this->menuModel = new MenuModel();
    }

    protected function state(): array
    {
        return [
            'items'      => array_values($this->cart->contents()),
            'total'      => $this->cart->total(),
            'totalItems' => $this->cart->totalItems(),
        ];
    }

    /** GET /cart -> isi cart saat ini */
    public function index()
    {
        return $this->response->setJSON($this->state());
    }

    /** POST /cart/insert -> tambah menu ke cart (insert()) */
    public function insert()
    {
        $id  = $this->request->getPost('id');
        $qty = (int) ($this->request->getPost('qty') ?? 1);

        $menu = $this->menuModel->find($id);
        if (!$menu || !$menu['tersedia']) {
            return $this->response->setStatusCode(422)->setJSON(['message' => 'Menu tidak ditemukan / tidak tersedia.']);
        }

        $existingQty = $this->cart->contents()[$id]['qty'] ?? 0;
        if ($existingQty + $qty > $menu['stok']) {
            return $this->response->setStatusCode(422)->setJSON(['message' => "Stok {$menu['nama']} tidak cukup."]);
        }

        $this->cart->insert([
            'id'     => (string) $menu['id'],
            'nama'   => $menu['nama'],
            'harga'  => $menu['harga'],
            'qty'    => $qty,
            'satuan' => $menu['satuan'],
            'emoji'  => $menu['emoji'],
            'gambar' => $menu['gambar'],
        ]);

        return $this->response->setJSON($this->state());
    }

    /** POST /cart/update -> ubah qty item (update()) */
    public function update()
    {
        $id  = $this->request->getPost('id');
        $qty = (int) $this->request->getPost('qty');

        if ($qty > 0) {
            $menu = $this->menuModel->find($id);
            if ($menu && $qty > $menu['stok']) {
                return $this->response->setStatusCode(422)->setJSON(['message' => "Stok {$menu['nama']} tidak cukup."]);
            }
        }

        $this->cart->update($id, $qty);
        return $this->response->setJSON($this->state());
    }

    /** POST /cart/remove -> hapus satu item (remove()) */
    public function remove()
    {
        $id = $this->request->getPost('id');
        $this->cart->remove($id);
        return $this->response->setJSON($this->state());
    }

    /** POST /cart/destroy -> kosongkan cart (destroy()) */
    public function destroy()
    {
        $this->cart->destroy();
        return $this->response->setJSON($this->state());
    }

    /**
     * POST /cart/checkout -> proses pembayaran:
     * simpan transaksi + item ke DB, kurangi stok, lalu destroy() cart.
     */
    public function checkout()
    {
        $items = $this->cart->contents();
        if (empty($items)) {
            return $this->response->setStatusCode(422)->setJSON(['message' => 'Keranjang masih kosong.']);
        }

        $total   = $this->cart->total();
        $dibayar = (int) $this->request->getPost('dibayar');

        if ($dibayar < $total) {
            return $this->response->setStatusCode(422)->setJSON(['message' => 'Uang dibayarkan kurang dari total belanja.']);
        }

        $transaksiModel = new TransaksiModel();
        $itemModel      = new TransaksiItemModel();

        $kode = $transaksiModel->generateKode();
        $transaksiId = $transaksiModel->insert([
            'kode'      => $kode,
            'user_id'   => session()->get('user_id'),
            'total'     => $total,
            'dibayar'   => $dibayar,
            'kembalian' => $dibayar - $total,
        ]);

        foreach ($items as $item) {
            $itemModel->insert([
                'transaksi_id'    => $transaksiId,
                'menu_id'         => $item['id'],
                'nama_menu'       => $item['nama'],
                'harga_saat_jual' => $item['harga'],
                'qty'             => $item['qty'],
            ]);
            $this->menuModel->reduceStok((int) $item['id'], (int) $item['qty']);
        }

        $this->cart->destroy();

        return $this->response->setJSON([
            'message'   => 'Transaksi berhasil.',
            'kode'      => $kode,
            'total'     => $total,
            'dibayar'   => $dibayar,
            'kembalian' => $dibayar - $total,
            'items'     => array_values($items),
        ]);
    }
}
