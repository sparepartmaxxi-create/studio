# **App Name**: Toko Cepat

## Core Features:

- Otentikasi Pengguna: Login pengguna yang aman menggunakan Firebase Authentication dengan kontrol akses berbasis peran (Admin, Kasir).
- Manajemen Produk: Tambah, edit, dan hapus produk dengan detail seperti nama, barcode, kategori, harga, dan stok. Mendukung pemindaian barcode di Android.
- Inventaris Real-time: Pembaruan stok otomatis setelah transaksi berhasil, memastikan tingkat stok akurat di semua platform.
- Sistem Transaksi Kasir: Memfasilitasi transaksi penjualan dengan pencarian produk (nama/barcode), manajemen keranjang, perhitungan otomatis total, diskon, dan pembayaran melalui tunai/QR.
- Pencetakan Struk: Cetak struk transaksi melalui Bluetooth atau buat struk PDF.
- Pelaporan dan Riwayat: Menghasilkan laporan harian, mingguan, dan bulanan, termasuk total penjualan dan produk terlaris; melacak riwayat transaksi per kasir.
- Sinkronisasi Data: Memanfaatkan pendengar real-time Firestore dan persistensi offline untuk menyinkronkan data di semua perangkat, memastikan akses yang konsisten dan meminimalkan latensi.

## Style Guidelines:

- Warna utama: Indigo cerah (#4B0082) untuk membangkitkan rasa percaya dan modernitas dalam transaksi keuangan.
- Warna latar belakang: Abu-abu muda (#F0F0F0), memberikan latar belakang yang bersih dan netral untuk konten aplikasi, mengurangi ketegangan mata.
- Warna aksen: Teal yang diredam (#008080) untuk memberikan kontras visual tanpa membebani antarmuka.
- Font judul: 'Space Grotesk' (sans-serif) untuk tampilan yang modern, jelas, dan teknis.
- Font tubuh: 'Inter' (sans-serif) menawarkan desain yang sangat mudah dibaca dan bersih yang cocok untuk platform web dan seluler.
- Gunakan ikon yang bersih dan minimalis untuk mewakili kategori produk, metode pembayaran, dan elemen navigasi.
- Terapkan animasi halus untuk transisi dan umpan balik, meningkatkan pengalaman pengguna tanpa mengganggu.