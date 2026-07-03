/**
 * data.js
 * -----------------------------------------------------------
 * Layer "database sementara" untuk aplikasi Burjo-Ku.
 * Karena belum terhubung ke MySQL, semua data disimpan di
 * localStorage browser supaya tidak hilang saat halaman di-refresh
 * atau saat pindah dari satu halaman CI4 ke halaman lain.
 *
 * Saat nanti sudah pakai database + CI4 Model/Controller API,
 * cukup ganti isi fungsi-fungsi BurjoDB di bawah ini agar
 * memanggil fetch() ke endpoint API, tanpa perlu mengubah
 * banyak kode di file *-page.js lainnya.
 * -----------------------------------------------------------
 */

const BurjoDB = (function () {

  const KEY_MENU = 'burjo_menus';
  const KEY_TRX  = 'burjo_transaksi';
  const KEY_NEXT_MENU_ID = 'burjo_next_menu_id';
  const KEY_NEXT_TRX_ID  = 'burjo_next_trx_id';
  const KEY_DATA_VERSION = 'burjo_data_version';

  // Naikkan angka ini setiap kali struktur/isi defaultMenus() berubah
  // (mis. menambah field baru seperti 'gambar') supaya data yang sudah
  // tersimpan di localStorage browser pengguna otomatis di-migrasi,
  // tanpa perlu mereka clear cache manual.
  const DATA_VERSION = 2;

  const EMOJIS = {
    makanan: ['🍚','🥣','🍜','🍝','🍛','🫕','🥗','🍖','🍗','🥩','🥚','🧆','🥞','🍱','🍣'],
    minuman: ['🥤','🧃','🍵','☕','🧋','🍹','🥛','🫖','🍺','🧉','🥂','🍶','🍷','🌊','🥜'],
    snack:   ['🍿','🥜','🍪','🍩','🍰','🧁','🍫','🍬','🍭','🥐','🧇','🫓','🍞','🥖','🎂']
  };

  function defaultMenus() {
    return [
      {id:1, nama:'Bubur Kacang Hijau', kategori:'makanan', harga:5000, stok:40, satuan:'porsi', emoji:'🥣', gambar:'assets/img/bubur-kacang-hijau.jpg', deskripsi:'Manis & hangat, cocok untuk sarapan', tersedia:true},
      {id:2, nama:'Indomie Goreng',     kategori:'makanan', harga:7000, stok:35, satuan:'porsi', emoji:'🍜', gambar:'assets/img/indomie-goreng.jpg', deskripsi:'Indomie goreng telur favorit', tersedia:true},
      {id:3, nama:'Nasi Telur Ceplok',  kategori:'makanan', harga:8000, stok:25, satuan:'porsi', emoji:'🍚', gambar:'assets/img/nasi-telur-ceplok.jpg', deskripsi:'Nasi hangat + telur ceplok + kecap', tersedia:true},
      {id:4, nama:'Teh Manis Hangat',   kategori:'minuman', harga:3000, stok:60, satuan:'gelas', emoji:'🍵', gambar:'assets/img/teh-manis-hangat.jpg', deskripsi:'Teh manis hangat segar', tersedia:true},
      {id:5, nama:'Kopi Hitam',         kategori:'minuman', harga:4000, stok:45, satuan:'gelas', emoji:'☕', gambar:'assets/img/kopi-hitam.jpg', deskripsi:'Kopi robusta pilihan', tersedia:true},
      {id:6, nama:'Es Jeruk',           kategori:'minuman', harga:5000, stok:3,  satuan:'gelas', emoji:'🥤', gambar:'assets/img/es-jeruk.jpg', deskripsi:'Jeruk peras segar', tersedia:true},
      {id:7, nama:'Susu Cokelat',       kategori:'minuman', harga:6000, stok:20, satuan:'gelas', emoji:'🥛', gambar:'assets/img/susu-cokelat.jpg', deskripsi:'Susu UHT cokelat dingin', tersedia:true},
      {id:8, nama:'Roti Bakar',         kategori:'snack',   harga:8000, stok:0,  satuan:'buah',  emoji:'🍞', gambar:'assets/img/roti-bakar.jpg', deskripsi:'Roti bakar cokelat/kacang/strawberry', tersedia:false},
      {id:9, nama:'Gorengan',           kategori:'snack',   harga:2000, stok:25, satuan:'pcs',   emoji:'🧆', gambar:'assets/img/gorengan.jpg', deskripsi:'Tempe, tahu, bakwan', tersedia:true},
    ];
  }

  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function migrate() {
    const storedVersion = parseInt(localStorage.getItem(KEY_DATA_VERSION) || '1', 10);
    if (storedVersion >= DATA_VERSION) return;

    const menus = load(KEY_MENU, null);
    if (menus) {
      const defaults = defaultMenus();
      menus.forEach(m => {
        if (!m.gambar) {
          const match = defaults.find(d => d.nama === m.nama);
          if (match) m.gambar = match.gambar;
        }
      });
      save(KEY_MENU, menus);
    }
    localStorage.setItem(KEY_DATA_VERSION, DATA_VERSION);
  }

  function init() {
    if (localStorage.getItem(KEY_MENU) === null) {
      save(KEY_MENU, defaultMenus());
      save(KEY_NEXT_MENU_ID, 10);
      localStorage.setItem(KEY_DATA_VERSION, DATA_VERSION);
    } else {
      migrate();
    }
    if (localStorage.getItem(KEY_TRX) === null) {
      save(KEY_TRX, []);
      save(KEY_NEXT_TRX_ID, 1);
    }
  }
  init();

  return {
    EMOJIS,

    // ============ MENU ============
    getMenus() {
      return load(KEY_MENU, []);
    },

    saveMenus(menus) {
      save(KEY_MENU, menus);
    },

    addMenu(data) {
      const menus = this.getMenus();
      let nextId = load(KEY_NEXT_MENU_ID, 1);
      const newMenu = { id: nextId, ...data };
      menus.push(newMenu);
      this.saveMenus(menus);
      save(KEY_NEXT_MENU_ID, nextId + 1);
      return newMenu;
    },

    updateMenu(id, data) {
      const menus = this.getMenus();
      const idx = menus.findIndex(m => m.id === id);
      if (idx === -1) return null;
      menus[idx] = { ...menus[idx], ...data };
      this.saveMenus(menus);
      return menus[idx];
    },

    deleteMenu(id) {
      let menus = this.getMenus();
      menus = menus.filter(m => m.id !== id);
      this.saveMenus(menus);
    },

    reduceStok(id, qty) {
      const menus = this.getMenus();
      const idx = menus.findIndex(m => m.id === id);
      if (idx === -1) return;
      menus[idx].stok = Math.max(0, menus[idx].stok - qty);
      this.saveMenus(menus);
    },

    // ============ TRANSAKSI ============
    getTransaksi() {
      return load(KEY_TRX, []);
    },

    addTransaksi(items, totalBayar, uangDibayar, kembalian) {
      const trx = this.getTransaksi();
      let nextId = load(KEY_NEXT_TRX_ID, 1);
      const kode = 'TRX' + String(nextId).padStart(4, '0');
      const data = {
        id: nextId,
        kode,
        items,
        total: totalBayar,
        dibayar: uangDibayar,
        kembalian,
        waktu: new Date().toISOString()
      };
      trx.unshift(data);
      save(KEY_TRX, trx);
      save(KEY_NEXT_TRX_ID, nextId + 1);
      return data;
    },

    // ============ UTIL ============
    formatRupiah(n) {
      return 'Rp' + Number(n || 0).toLocaleString('id-ID');
    },

    resetAll() {
      save(KEY_MENU, defaultMenus());
      save(KEY_NEXT_MENU_ID, 10);
      save(KEY_TRX, []);
      save(KEY_NEXT_TRX_ID, 1);
      localStorage.setItem(KEY_DATA_VERSION, DATA_VERSION);
    }
  };

})();
