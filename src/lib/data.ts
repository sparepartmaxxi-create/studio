import type { User, Product, Category, Transaction, Customer, Task } from './types';

export const users: User[] = [
  {
    uid: 'admin001',
    name: 'Admin Toko',
    email: 'admin@tokocepat.com',
    password: 'password',
    role: 'admin',
    createdAt: '2023-01-01T10:00:00Z',
  },
  {
    uid: 'kasir001',
    name: 'Budi Kasir',
    email: 'budi@tokocepat.com',
    password: 'password',
    role: 'kasir',
    createdAt: '2023-01-01T10:05:00Z',
  },
  {
    uid: 'kasir002',
    name: 'Siti Kasir',
    email: 'siti@tokocepat.com',
    password: 'password',
    role: 'kasir',
    createdAt: '2023-01-01T10:06:00Z',
  },
];

export const customers: Customer[] = [
  {
    customerId: 'cust001',
    name: 'Andi Pelanggan',
    email: 'andi.p@example.com',
    phone: '081234567890',
    address: 'Jl. Merdeka No. 1, Jakarta',
    createdAt: '2023-02-15T14:30:00Z',
    totalTransactions: 5,
    totalSpent: 520000,
  },
  {
    customerId: 'cust002',
    name: 'Rina Setiawati',
    email: 'rina.s@example.com',
    phone: '082345678901',
    address: 'Jl. Pahlawan No. 12, Surabaya',
    createdAt: '2023-03-10T11:00:00Z',
    totalTransactions: 12,
    totalSpent: 1250000,
  },
  {
    customerId: 'cust003',
    name: 'Joko Widodo',
    email: 'joko.w@example.com',
    phone: '083456789012',
    address: 'Jl. Sudirman No. 101, Bandung',
    createdAt: '2023-05-20T18:00:00Z',
    totalTransactions: 2,
    totalSpent: 89000,
  },
];

export const categories: Category[] = [
  { categoryId: 'cat01', name: 'Minuman' },
  { categoryId: 'cat02', name: 'Makanan Ringan' },
  { categoryId: 'cat03', name: 'Kebutuhan Pokok' },
  { categoryId: 'cat04', name: 'Peralatan Mandi' },
  { categoryId: 'cat05', name: 'Unit' },
  { categoryId: 'cat06', name: 'Sparepart' },
];

export const products: Product[] = [
  {
    productId: 'prod006',
    name: 'Mie Instan Indomie',
    barcode: '8990000666777',
    category: 'Kebutuhan Pokok',
    priceBuy: 2500,
    priceSell: 3000,
    stock: 300,
    imageUrl: 'https://picsum.photos/seed/106/400/400',
    createdAt: '2023-01-11T11:00:00Z',
    shelfLocation: 'C1',
    description: 'Mi instan goreng rasa original.',
  },
  {
    productId: 'prod007',
    name: 'Honda Beat',
    category: 'Unit',
    priceBuy: 17000000,
    priceSell: 18500000,
    stock: 15,
    imageUrl: 'https://picsum.photos/seed/201/400/400',
    createdAt: '2023-01-15T10:00:00Z',
    shelfLocation: 'Showroom',
    description: 'Motor matic Honda Beat CBS-ISS.',
    nomorRangka: 'MH1JFZ11XPK123456',
    nomorMesin: 'JFZ1E-1123456',
    tahunProduksi: '2023',
  },
  {
    productId: 'prod008',
    name: 'Ban Luar IRC',
    barcode: '222333444555',
    category: 'Sparepart',
    priceBuy: 150000,
    priceSell: 200000,
    stock: 50,
    imageUrl: 'https://picsum.photos/seed/202/400/400',
    createdAt: '2023-01-15T10:05:00Z',
    shelfLocation: 'Rak-A2',
    description: 'Ban luar tubeless untuk motor matic.',
  },
  {
    productId: 'prod009',
    name: 'Oli Mesin MPX',
    barcode: '333444555666',
    category: 'Sparepart',
    priceBuy: 45000,
    priceSell: 60000,
    stock: 100,
    imageUrl: 'https://picsum.photos/seed/203/400/400',
    createdAt: '2023-01-15T10:10:00Z',
    shelfLocation: 'Rak-B1',
    description: 'Oli mesin AHM MPX 2 0.8L.',
  },
  {
    productId: 'prod010',
    name: 'Yamaha R15',
    category: 'Unit',
    priceBuy: 38000000,
    priceSell: 41000000,
    stock: 8,
    imageUrl: 'https://picsum.photos/seed/204/400/400',
    createdAt: '2023-01-15T10:15:00Z',
    shelfLocation: 'Showroom',
    description: 'Motor sport Yamaha R15 Connected.',
    nomorRangka: 'MH1XYZ11XPK654321',
    nomorMesin: 'XYZ1E-1654321',
    tahunProduksi: '2023',
  }
];

export const transactions: Transaction[] = [
  {
    transactionId: 'trx002',
    kasirId: 'kasir002',
    kasirName: 'Siti Kasir',
    items: [
      {
        productId: 'prod008',
        name: 'Ban Luar IRC',
        qty: 1,
        price: 200000,
        subtotal: 200000,
      },
    ],
    subtotal: 200000,
    total: 200000,
    paymentMethod: 'QRIS',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    transactionId: 'trx003',
    kasirId: 'kasir001',
    kasirName: 'Budi Kasir',
    items: [
      {
        productId: 'prod007',
        name: 'Honda Beat',
        qty: 1,
        price: 18500000,
        subtotal: 18500000,
      },
    ],
    subtotal: 18500000,
    total: 18500000,
    paymentMethod: 'Tunai',
    transactionStatus: 'Cash',
    customerId: 'cust001',
    customerName: 'Andi Pelanggan',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    transactionId: 'trx004',
    kasirId: 'kasir001',
    kasirName: 'Budi Kasir',
    items: [
      {
        productId: 'prod009',
        name: 'Oli Mesin MPX',
        qty: 2,
        price: 60000,
        subtotal: 120000,
      },
    ],
    subtotal: 120000,
    total: 120000,
    paymentMethod: 'QRIS',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

export const tasks: Task[] = [
  {
    taskId: 'task001',
    title: 'Stok Opname Gudang',
    description: 'Lakukan perhitungan stok fisik untuk semua item di gudang bagian A.',
    assignedTo: 'kasir001', // Budi Kasir
    status: 'Selesai',
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    taskId: 'task002',
    title: 'Bersihkan Area Kasir',
    description: 'Pastikan area kasir bersih dan rapi sebelum shift berakhir.',
    assignedTo: 'kasir002', // Siti Kasir
    status: 'Dikerjakan',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    taskId: 'task003',
    title: 'Cek Tanggal Kadaluarsa Produk',
    description: 'Periksa tanggal kadaluarsa untuk semua produk di kategori Makanan Ringan.',
    assignedTo: 'kasir001', // Budi Kasir
    status: 'Tertunda',
    createdAt: new Date().toISOString(),
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
];
