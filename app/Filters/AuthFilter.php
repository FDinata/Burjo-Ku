<?php

namespace App\Filters;

use CodeIgniter\Filters\FilterInterface;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;

/**
 * Melindungi halaman Dashboard/Menu/Kasir/Riwayat agar hanya bisa
 * diakses oleh user yang sudah login (tervalidasi lewat database
 * di AuthController). Daftarkan sebagai filter 'auth' di
 * app/Config/Filters.php lalu terapkan ke route yang perlu dilindungi.
 */
class AuthFilter implements FilterInterface
{
    public function before(RequestInterface $request, $arguments = null)
    {
        if (!session()->get('isLoggedIn')) {
            return redirect()->to('/login')->with('errors', ['Silakan login terlebih dahulu.']);
        }
    }

    public function after(RequestInterface $request, ResponseInterface $response, $arguments = null)
    {
        // tidak digunakan
    }
}
