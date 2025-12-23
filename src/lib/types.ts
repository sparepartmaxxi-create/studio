export type User = {
  uid: string;
  name: string;
  email: string;
  password?: string;
  role: 'admin' | 'kasir';
  createdAt: string;
};

export type Customer = {
  customerId: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  createdAt: string;
  totalTransactions: number;
  totalSpent: number;
};

export type Product = {
  productId: string;
  name: string;
  barcode?: string;
  nomorRangka?: string;
  nomorMesin?: string;
  tahunProduksi?: string;
  category: 'Unit' | 'Sparepart' | 'Minuman' | 'Makanan Ringan' | 'Kebutuhan Pokok' | 'Peralatan Mandi';
  priceBuy: number;
  priceSell: number;
  stock: number;
  imageUrl: string;
  createdAt: string;
  shelfLocation: string;
  description: string;
};

export type Category = {
  categoryId: string;
  name: string;
};

export type TransactionItem = {
  productId: string;
  name: string;
  qty: number;
  price: number;
  subtotal: number;
  nomorRangka?: string;
  nomorMesin?: string;
};

export type Installment = {
    paymentId: string;
    amount: number;
    date: string;
    notes?: string;
}

export type Transaction = {
  transactionId: string;
  kasirId: string;
  kasirName:string;
  customerId?: string;
  customerName?: string;
  items: TransactionItem[];
  subtotal: number;
  discountValue?: number;
  discountType?: 'percentage' | 'amount';
  discountAmount?: number;
  total: number;
  paymentMethod: 'Tunai' | 'QRIS';
  transactionStatus: 'Kredit' | 'Cash' | 'Tempo'; // For Unit transactions
  dpAmount?: number;
  installments: Installment[];
  createdAt: string;
};

export type CartItem = {
  product: Product;
  qty: number;
};

export type Task = {
  taskId: string;
  title: string;
  description: string;
  assignedTo: string; // User ID
  status: 'Tertunda' | 'Dikerjakan' | 'Selesai';
  createdAt: string;
  dueDate?: string;
}
