'use client';

import PageHeader from '@/components/admin/page-header';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { useApp } from '@/components/app-provider';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { Product, Transaction } from '@/lib/types';
import { useMemo } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
  });
};

const TransactionHistoryTable = ({
  transactions,
}: {
  transactions: Transaction[];
}) => {
  if (transactions.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30">
        <p className="text-muted-foreground">Tidak ada riwayat transaksi.</p>
      </div>
    );
  }
  return (
    <ScrollArea className="h-[calc(100vh-20rem)]">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Tanggal</TableHead>
            <TableHead>ID Transaksi</TableHead>
            <TableHead>Item</TableHead>
            <TableHead>Kasir</TableHead>
            <TableHead className="text-right">Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.map((tx) => (
            <TableRow key={tx.transactionId}>
              <TableCell>{formatDate(tx.createdAt)}</TableCell>
              <TableCell className="font-mono text-xs">
                {tx.transactionId}
              </TableCell>
              <TableCell>
                {tx.items.map((item) => (
                  <div key={item.productId}>
                    {item.name} (x{item.qty})
                  </div>
                ))}
              </TableCell>
              <TableCell>{tx.kasirName}</TableCell>
              <TableCell className="text-right font-medium">
                {formatCurrency(tx.total)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ScrollArea>
  );
};

const IncomingGoodsTable = ({ products }: { products: Product[] }) => {
  const sortedProducts = useMemo(() => {
    return [...products].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [products]);

  return (
    <ScrollArea className="h-[calc(100vh-20rem)]">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Tanggal Ditambahkan</TableHead>
            <TableHead>Nama Produk</TableHead>
            <TableHead>Kategori</TableHead>
            <TableHead className="text-center">Stok Awal</TableHead>
            <TableHead className="text-right">Harga Beli</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedProducts.map((product) => (
            <TableRow key={product.productId}>
              <TableCell>{formatDate(product.createdAt)}</TableCell>
              <TableCell className="font-medium">{product.name}</TableCell>
              <TableCell>{product.category}</TableCell>
              <TableCell className="text-center">{product.stock}</TableCell>
              <TableCell className="text-right">{formatCurrency(product.priceBuy)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ScrollArea>
  );
};


export default function ReportsPage() {
  const { state } = useApp();

  const sparepartTransactions = useMemo(() => {
    return state.transactions.filter(tx => 
        tx.items.some(item => {
            const product = state.products.find(p => p.productId === item.productId);
            return product?.category === 'Sparepart';
        })
    ).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [state.transactions, state.products]);

  const unitTransactions = useMemo(() => {
    return state.transactions.filter(tx => 
        tx.items.some(item => {
            const product = state.products.find(p => p.productId === item.productId);
            return product?.category === 'Unit';
        })
    ).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [state.transactions, state.products]);

  return (
    <>
      <PageHeader
        title="Laporan"
        description="Analisis dan tinjau data penjualan dan inventaris Anda."
      />
      <Tabs defaultValue="sparepart">
        <TabsList>
          <TabsTrigger value="sparepart">Transaksi Sparepart</TabsTrigger>
          <TabsTrigger value="unit">Transaksi Unit</TabsTrigger>
          <TabsTrigger value="incoming">Barang Masuk</TabsTrigger>
        </TabsList>
        <div className="rounded-lg border shadow-sm mt-4">
            <TabsContent value="sparepart" className="m-0">
                <TransactionHistoryTable transactions={sparepartTransactions} />
            </TabsContent>
            <TabsContent value="unit" className="m-0">
                <TransactionHistoryTable transactions={unitTransactions} />
            </TabsContent>
            <TabsContent value="incoming" className="m-0">
                <IncomingGoodsTable products={state.products} />
            </TabsContent>
        </div>
      </Tabs>
    </>
  );
}
