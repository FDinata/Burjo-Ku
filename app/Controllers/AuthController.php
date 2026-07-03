<?php

namespace App\Controllers;

use App\Models\UserModel;
use CodeIgniter\Controller;

class AuthController extends Controller
{
    protected UserModel $userModel;

    public function __construct()
    {
        $this->userModel = new UserModel();
    }

    /** Tampilkan form login */
    public function login()
    {
        // Sudah login? langsung ke dashboard
        if (session()->get('isLoggedIn')) {
            return redirect()->to('/dashboard');
        }

        return view('auth/login', ['title' => 'Login - Burjo-Ku']);
    }

    /**
     * Proses login. Validasi dilakukan terhadap DATA DI DATABASE
     * (via UserModel::attemptLogin), bukan data statis/hard-coded.
     */
    public function attemptLogin()
    {
        $rules = [
            'username' => 'required|min_length[3]|max_length[50]',
            'password' => 'required|min_length[3]',
        ];

        if (!$this->validate($rules)) {
            return redirect()->back()
                ->withInput()
                ->with('errors', $this->validator->getErrors());
        }

        $username = $this->request->getPost('username');
        $password = $this->request->getPost('password');

        // Cek username terlebih dulu supaya pesan error bisa spesifik
        $user = $this->userModel->findByUsername($username);

        if (!$user) {
            return redirect()->back()
                ->withInput()
                ->with('errors', ['username' => 'Username tidak terdaftar di database.']);
        }

        if (!password_verify($password, $user['password'])) {
            return redirect()->back()
                ->withInput()
                ->with('errors', ['password' => 'Password yang Anda masukkan salah.']);
        }

        // Login berhasil, simpan data user (dari DB) ke session
        session()->set([
            'isLoggedIn' => true,
            'user_id'    => $user['id'],
            'user_nama'  => $user['nama'],
            'user_role'  => $user['role'],
        ]);

        return redirect()->to('/dashboard')->with('success', 'Selamat datang, ' . $user['nama'] . '!');
    }

    public function logout()
    {
        session()->destroy();
        return redirect()->to('/login')->with('success', 'Anda berhasil logout.');
    }
}
