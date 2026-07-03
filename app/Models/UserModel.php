<?php

namespace App\Models;

use CodeIgniter\Model;

class UserModel extends Model
{
    protected $table         = 'users';
    protected $primaryKey    = 'id';
    protected $returnType    = 'array';
    protected $allowedFields = ['nama', 'username', 'password', 'role'];

    protected $useTimestamps = true;
    protected $createdField  = 'created_at';
    protected $updatedField  = 'updated_at';

    /**
     * Ambil user berdasarkan username. Dipakai oleh AuthController
     * untuk validasi login terhadap data DATABASE (bukan data statis).
     */
    public function findByUsername(string $username)
    {
        return $this->where('username', $username)->first();
    }

    /**
     * Cocokkan username + password mentah terhadap hash di database.
     * Return data user (tanpa password) jika cocok, null jika tidak.
     */
    public function attemptLogin(string $username, string $password)
    {
        $user = $this->findByUsername($username);

        if (!$user || !password_verify($password, $user['password'])) {
            return null;
        }

        unset($user['password']);
        return $user;
    }
}
