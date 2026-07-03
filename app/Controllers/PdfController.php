<?php

namespace App\Controllers;

use App\Models\MenuModel;
use CodeIgniter\Controller;
use Dompdf\Dompdf;
use Dompdf\Options;

/**
 * Export halaman produk (menu Burjo-Ku) ke PDF memakai library Dompdf.
 * Pastikan sudah composer require dompdf/dompdf (lihat SETUP.md).
 */
class PdfController extends Controller
{
    protected MenuModel $menuModel;

    public function __construct()
    {
        $this->menuModel = new MenuModel();
    }

    /** GET /menu/pdf -> unduh daftar produk sebagai PDF */
    public function menu()
    {
        $data = [
            'title' => 'Daftar Produk - Burjo-Ku',
            'menus' => $this->menuModel->orderBy('kategori', 'ASC')->orderBy('nama', 'ASC')->findAll(),
            'tanggal' => date('d F Y H:i'),
            'imgPath' => FCPATH, // path filesystem ke folder public/, dipakai Dompdf memuat foto lokal
        ];

        // Render view khusus PDF (HTML sederhana, tanpa JS/CSS eksternal)
        $html = view('burjo/menu_pdf', $data);

        $options = new Options();
        $options->set('isRemoteEnabled', true); // supaya <img> foto menu bisa ikut dimuat
        $options->set('defaultFont', 'Helvetica');

        $dompdf = new Dompdf($options);
        $dompdf->loadHtml($html);
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();

        $filename = 'daftar-produk-burjoku-' . date('Ymd-His') . '.pdf';

        // stream(): tampil di browser / bisa langsung disimpan (attachment => true = auto-download)
        $dompdf->stream($filename, ['Attachment' => true]);
        exit;
    }
}
