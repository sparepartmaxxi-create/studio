import type { User, Product, Category, Transaction } from './types';

export const users: User[] = [
  {
    uid: 'admin001',
    name: 'Admin Toko',
    email: 'admin@tokocepat.com',
    role: 'admin',
    createdAt: '2023-01-01T10:00:00Z',
  },
  {
    uid: 'kasir001',
    name: 'Budi Kasir',
    email: 'budi@tokocepat.com',
    role: 'kasir',
    createdAt: '2023-01-01T10:05:00Z',
  },
  {
    uid: 'kasir002',
    name: 'Siti Kasir',
    email: 'siti@tokocepat.com',
    role: 'kasir',
    createdAt: '2023-01-01T10:06:00Z',
  },
];

export const categories: Category[] = [
  { categoryId: 'cat01', name: 'Minuman' },
  { categoryId: 'cat02', name: 'Makanan Ringan' },
  { categoryId: 'cat03', name: 'Kebutuhan Pokok' },
  { categoryId: 'cat04', name: 'Peralatan Mandi' },
];

export const products: Product[] = [
  {
    productId: 'prod001',
    name: 'Kopi Instan ABC',
    barcode: '8990000111222',
    category: 'Minuman',
    priceBuy: 1000,
    priceSell: 1500,
    stock: 150,
    imageUrl: 'https://picsum.photos/seed/101/400/400',
    createdAt: '2023-01-10T09:00:00Z',
  },
  {
    productId: 'prod002',
    name: 'Teh Celup Sariwangi',
    barcode: '8990000222333',
    category: 'Minuman',
    priceBuy: 4500,
    priceSell: 5500,
    stock: 80,
    imageUrl: 'https://picsum.photos/seed/102/400/400',
    createdAt: '2023-01-10T09:05:00Z',
  },
  {
    productId: 'prod003',
    name: 'Keripik Kentang Lays',
    barcode: '8990000333444',
    category: 'Makanan Ringan',
    priceBuy: 8000,
    priceSell: 10000,
    stock: 120,
    imageUrl: 'https://picsum.photos/seed/103/400/400',
    createdAt: '2023-01-10T09:10:00Z',
  },
  {
    productId: 'prod004',
    name: 'Beras Super 5kg',
    barcode: '8990000444555',
    category: 'Kebutuhan Pokok',
    priceBuy: 60000,
    priceSell: 68000,
    stock: 40,
    imageUrl: 'https://picsum.photos/seed/104/400/400',
    createdAt: '2023-01-10T09:15:00Z',
  },
  {
    productId: 'prod005',
    name: 'Sabun Mandi Lifebuoy',
    barcode: '8990000555666',
    category: 'Peralatan Mandi',
    priceBuy: 3000,
    priceSell: 4000,
    stock: 200,
    imageUrl: 'https://picsum.photos/seed/105/400/400',
    createdAt: '2023-01-10T09:20:00Z',
  },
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
  },
];

export const transactions: Transaction[] = [
  {
    transactionId: 'trx001',
    kasirId: 'kasir001',
    kasirName: 'Budi Kasir',
    items: [
      {
        productId: 'prod001',
        name: 'Kopi Instan ABC',
        qty: 2,
        price: 1500,
        subtotal: 3000,
      },
      {
        productId: 'prod003',
        name: 'Keripik Kentang Lays',
        qty: 1,
        price: 10000,
        subtotal: 10000,
      },
    ],
    total: 13000,
    paymentMethod: 'Tunai',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    transactionId: 'trx002',
    kasirId: 'kasir002',
    kasirName: 'Siti Kasir',
    items: [
      {
        productId: 'prod005',
        name: 'Sabun Mandi Lifebuoy',
        qty: 3,
        price: 4000,
        subtotal: 12000,
      },
    ],
    total: 12000,
    paymentMethod: 'QRIS',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    transactionId: 'trx003',
    kasirId: 'kasir001',
    kasirName: 'Budi Kasir',
    items: [
      {
        productId: 'prod004',
        name: 'Beras Super 5kg',
        qty: 1,
        price: 68000,
        subtotal: 68000,
      },
    ],
    total: 68000,
    paymentMethod: 'Tunai',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
];
