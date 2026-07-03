<?php

namespace App\Controllers;

/**
 * Controller utama aplikasi Burjo-Ku.
 *
 * Controller ini HANYA bertugas merender shell halaman (layout + view).
 * Semua data (menu, stok, transaksi, cart) diambil/disimpan lewat AJAX
 * dari sisi browser (public/assets/js/*.js) ke endpoint JSON yang
 * disediakan oleh MenuApiController, TransaksiApiController, dan
 * CartController -- yang semuanya memakai Model (MenuModel,
 * TransaksiModel, TransaksiItemModel) untuk baca/tulis ke database asli.
 *
 * Sebelum dijalankan:
 *   1. php spark migrate
 *   2. php spark db:seed DatabaseSeeder
 *   3. composer require dompdf/dompdf   (untuk fitur export PDF)
 */
class Burjo extends BaseController
{
    /** Halaman Kelola Menu */
    public function index()
    {
        return view('burjo/menu', [
            'title'      => 'Kelola Menu - Burjo-Ku',
            'activeMenu' => 'menu',
        ]);
    }

    /** Halaman Kasir / Transaksi Penjualan */
    public function kasir()
    {
        return view('burjo/kasir', [
            'title'      => 'Kasir - Burjo-Ku',
            'activeMenu' => 'kasir',
        ]);
    }

    /** Halaman Riwayat Transaksi */
    public function riwayat()
    {
        return view('burjo/riwayat', [
            'title'      => 'Riwayat Transaksi - Burjo-Ku',
            'activeMenu' => 'riwayat',
        ]);
    }

    /** Halaman Dashboard / Ringkasan */
    public function dashboard()
    {
        return view('burjo/dashboard', [
            'title'      => 'Dashboard - Burjo-Ku',
            'activeMenu' => 'dashboard',
        ]);
    }
}
