<?php

namespace App\Libraries;

/**
 * Library Keranjang Belanja (Cart) sederhana, disimpan di Session
 * server-side. API-nya sengaja meniru pola CI Cart klasik supaya
 * jelas method mana yang dipakai untuk apa:
 *
 *   insert()  -> tambah item baru / tambah qty kalau sudah ada
 *   update()  -> ubah qty item yang sudah ada di cart
 *   total()   -> hitung total harga seluruh isi cart
 *   remove()  -> hapus satu item dari cart (dipanggil manual dari controller)
 *   destroy() -> kosongkan seluruh isi cart
 *
 * Cart disimpan per-session, jadi tiap user/kasir yang login akan
 * punya keranjang belanja masing-masing.
 */
class Cart
{
    protected string $sessionKey = 'burjo_cart';
    protected $session;

    public function __construct()
    {
        $this->session = session();
        if ($this->session->get($this->sessionKey) === null) {
            $this->session->set($this->sessionKey, []);
        }
    }

    /**
     * Tambah item ke cart.
     * $item = ['id' => ..., 'nama' => ..., 'harga' => ..., 'qty' => ..., 'satuan' => ..., 'gambar' => ...]
     * Kalau item dengan id yang sama sudah ada, qty-nya ditambahkan (bukan ditumpuk sebagai baris baru).
     */
    public function insert(array $item): bool
    {
        if (empty($item['id']) || empty($item['nama']) || !isset($item['harga'])) {
            return false;
        }

        $qty  = max(1, (int) ($item['qty'] ?? 1));
        $cart = $this->contents();

        if (isset($cart[$item['id']])) {
            $cart[$item['id']]['qty'] += $qty;
        } else {
            $cart[$item['id']] = [
                'id'     => $item['id'],
                'nama'   => $item['nama'],
                'harga'  => (int) $item['harga'],
                'qty'    => $qty,
                'satuan' => $item['satuan'] ?? '',
                'emoji'  => $item['emoji'] ?? '🍽️',
                'gambar' => $item['gambar'] ?? null,
            ];
        }

        $this->session->set($this->sessionKey, $cart);
        return true;
    }

    /**
     * Ubah qty sebuah item di cart.
     * Jika qty baru <= 0, item otomatis dihapus dari cart.
     */
    public function update(string $id, int $qty): bool
    {
        $cart = $this->contents();

        if (!isset($cart[$id])) {
            return false;
        }

        if ($qty <= 0) {
            unset($cart[$id]);
        } else {
            $cart[$id]['qty'] = $qty;
        }

        $this->session->set($this->sessionKey, $cart);
        return true;
    }

    /** Hapus satu item tertentu dari cart */
    public function remove(string $id): bool
    {
        $cart = $this->contents();

        if (!isset($cart[$id])) {
            return false;
        }

        unset($cart[$id]);
        $this->session->set($this->sessionKey, $cart);
        return true;
    }

    /** Kosongkan seluruh isi cart */
    public function destroy(): void
    {
        $this->session->set($this->sessionKey, []);
    }

    /** Ambil seluruh isi cart (array asosiatif per id) */
    public function contents(): array
    {
        return $this->session->get($this->sessionKey) ?? [];
    }

    /** Total harga seluruh isi cart (harga x qty, dijumlah) */
    public function total(): int
    {
        $total = 0;
        foreach ($this->contents() as $item) {
            $total += $item['harga'] * $item['qty'];
        }
        return $total;
    }

    /** Total jumlah item (qty dijumlah, bukan jumlah baris) */
    public function totalItems(): int
    {
        $total = 0;
        foreach ($this->contents() as $item) {
            $total += $item['qty'];
        }
        return $total;
    }
}
