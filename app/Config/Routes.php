<?php
/**
 * Routes Burjo-Ku
 * Letakkan isi file ini di app/Config/Routes.php (gabungkan dengan default
 * yang sudah ada dari `php spark` / hapus default get('/') bila perlu).
 */

use CodeIgniter\Router\RouteCollection;

/**
 * @var RouteCollection $routes
 */

// ============ AUTH (SOAL 03) ============
$routes->get('/login', 'AuthController::login');
$routes->post('/login', 'AuthController::attemptLogin');
$routes->get('/logout', 'AuthController::logout');

// ============ HALAMAN UTAMA (dilindungi filter 'auth') ============
$routes->group('', ['filter' => 'auth'], function ($routes) {
    $routes->get('/', 'Burjo::dashboard');
    $routes->get('/dashboard', 'Burjo::dashboard');
    $routes->get('/menu', 'Burjo::index');
    $routes->get('/kasir', 'Burjo::kasir');
    $routes->get('/riwayat', 'Burjo::riwayat');

    // Export PDF produk (SOAL 04)
    $routes->get('/menu/pdf', 'PdfController::menu');

    // ============ API MENU (SOAL 02, dipakai Kelola Menu & Kasir) ============
    $routes->group('api', function ($routes) {
        $routes->get('menu', 'MenuApiController::index');
        $routes->get('menu/tersedia', 'MenuApiController::tersedia');
        $routes->post('menu', 'MenuApiController::store');
        $routes->post('menu/(:num)', 'MenuApiController::update/$1');
        $routes->post('menu/(:num)/toggle', 'MenuApiController::toggle/$1');
        $routes->post('menu/(:num)/delete', 'MenuApiController::delete/$1');

        $routes->get('transaksi', 'TransaksiApiController::index');
    });

    // ============ CART (SOAL 05, dipakai halaman Kasir) ============
    $routes->group('cart', function ($routes) {
        $routes->get('/', 'CartController::index');
        $routes->post('insert', 'CartController::insert');
        $routes->post('update', 'CartController::update');
        $routes->post('remove', 'CartController::remove');
        $routes->post('destroy', 'CartController::destroy');
        $routes->post('checkout', 'CartController::checkout');
    });
});
