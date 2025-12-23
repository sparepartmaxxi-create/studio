
'use client';

import PageHeader from '@/components/admin/page-header';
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
import { useMemo, useState } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { ArrowLeft, FileDown, FileText, Package, Wrench } from 'lucide-react';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import * as XLSX from 'xlsx';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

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
  productCategory
}: {
  transactions: Transaction[];
  productCategory: 'unit' | 'sparepart';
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
      <div className="rounded-lg border shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tanggal</TableHead>
              <TableHead>ID Transaksi</TableHead>
              <TableHead>Pelanggan</TableHead>
              <TableHead>Item</TableHead>
              {productCategory === 'unit' && <TableHead>Status</TableHead>}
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
                <TableCell>{tx.customerName || '-'}</TableCell>
                <TableCell>
                  {tx.items.map((item) => (
                    <div key={item.productId}>
                      {item.name} (x{item.qty})
                    </div>
                  ))}
                </TableCell>
                {productCategory === 'unit' && 
                  <TableCell>
                    <Badge variant={
                      tx.transactionStatus === 'Kredit' ? 'destructive' : 
                      tx.transactionStatus === 'Tempo' ? 'accent' : 'secondary'
                    }
                    className={cn(tx.transactionStatus === 'Kredit' && 'bg-amber-600 hover:bg-amber-600/80')}
                    >
                      {tx.transactionStatus}
                    </Badge>
                  </TableCell>
                }
                <TableCell>{tx.kasirName}</TableCell>
                <TableCell className="text-right font-medium">
                  {formatCurrency(tx.total)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </ScrollArea>
  );
};

const IncomingGoodsTable = ({ products }: { products: Product[] }) => {
  const sortedProducts = useMemo(() => {
    return [...products].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [products]);

  if (sortedProducts.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30">
        <p className="text-muted-foreground">Tidak ada riwayat barang masuk.</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[calc(100vh-20rem)]">
       <div className="rounded-lg border shadow-sm">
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
       </div>
    </ScrollArea>
  );
};


export default function ReportsPage() {
  const { state } = useApp();
  const [view, setView] = useState<'selection' | 'sparepart' | 'unit' | 'incoming'>('selection');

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

  const handleExport = () => {
    let data;
    let filename: string;
    let sheetName: string;

    switch(view) {
        case 'sparepart':
            data = sparepartTransactions.flatMap(tx => tx.items.map(item => ({
                'ID Transaksi': tx.transactionId,
                'Tanggal': formatDate(tx.createdAt),
                'Kasir': tx.kasirName,
                'Pelanggan': tx.customerName || '-',
                'Nama Produk': item.name,
                'Jumlah': item.qty,
                'Harga Satuan': item.price,
                'Subtotal': item.subtotal
            })));
            filename = `laporan_transaksi_sparepart_${new Date().toISOString().slice(0,10)}.xlsx`;
            sheetName = 'Transaksi Sparepart';
            break;
        case 'unit':
            data = unitTransactions.flatMap(tx => tx.items.map(item => ({
                'ID Transaksi': tx.transactionId,
                'Tanggal': formatDate(tx.createdAt),
                'Kasir': tx.kasirName,
                'Pelanggan': tx.customerName || '-',
                'Status': tx.transactionStatus,
                'Nama Produk': item.name,
                'Jumlah': item.qty,
                'Harga Satuan': item.price,
                'Subtotal': item.subtotal
            })));
            filename = `laporan_transaksi_unit_${new Date().toISOString().slice(0,10)}.xlsx`;
            sheetName = 'Transaksi Unit';
            break;
        case 'incoming':
            data = state.products
                .sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map(p => ({
                    'Tanggal Masuk': formatDate(p.createdAt),
                    'Nama Produk': p.name,
                    'Kategori': p.category,
                    'Stok Awal': p.stock,
                    'Harga Beli': p.priceBuy,
                    'Lokasi': p.shelfLocation
                }));
            filename = `laporan_barang_masuk_${new Date().toISOString().slice(0,10)}.xlsx`;
            sheetName = 'Barang Masuk';
            break;
        default:
            return;
    }

    if (data && data.length > 0) {
      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
      XLSX.writeFile(workbook, filename);
    }
  };

  const getTitle = () => {
    switch (view) {
        case 'sparepart': return 'Laporan Transaksi Sparepart';
        case 'unit': return 'Laporan Transaksi Unit';
        case 'incoming': return 'Laporan Barang Masuk';
        default: return 'Laporan';
    }
  }

  const getDescription = () => {
    switch (view) {
        case 'sparepart': return 'Analisis dan tinjau data transaksi sparepart.';
        case 'unit': return 'Analisis dan tinjau data transaksi unit.';
        case 'incoming': return 'Tinjau riwayat semua barang yang masuk ke inventaris.';
        default: return 'Pilih jenis laporan untuk dianalisis dan ditinjau.';
    }
  }

  if (view === 'selection') {
    return (
        <>
            <PageHeader
              title={getTitle()}
              description={getDescription()}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setView('sparepart')}>
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                        <Wrench className="h-12 w-12 text-accent" />
                        <div>
                            <CardTitle className="text-2xl font-headline">Transaksi Sparepart</CardTitle>
                            <CardDescription>Lihat riwayat penjualan suku cadang.</CardDescription>
                        </div>
                    </CardHeader>
                </Card>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setView('unit')}>
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                        <Package className="h-12 w-12 text-primary" />
                        <div>
                            <CardTitle className="text-2xl font-headline">Transaksi Unit</CardTitle>
                            <CardDescription>Lihat riwayat penjualan unit kendaraan.</CardDescription>
                        </div>
                    </CardHeader>
                </Card>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setView('incoming')}>
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                        <FileText className="h-12 w-12 text-muted-foreground" />
                         <div>
                            <CardTitle className="text-2xl font-headline">Barang Masuk</CardTitle>
                            <CardDescription>Lihat riwayat semua produk yang masuk.</CardDescription>
                        </div>
                    </CardHeader>
                </Card>
            </div>
        </>
    )
  }

  return (
    <>
      <PageHeader
        title={getTitle()}
        description={getDescription()}
      >
        <Button variant="outline" onClick={() => setView('selection')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Kembali ke Laporan
        </Button>
        <Button onClick={handleExport}>
            <FileDown className="mr-2 h-4 w-4" />
            Unduh Laporan
        </Button>
      </PageHeader>
      
      <div className="mt-4">
        {view === 'sparepart' && <TransactionHistoryTable transactions={sparepartTransactions} productCategory='sparepart'/>}
        {view === 'unit' && <TransactionHistoryTable transactions={unitTransactions} productCategory='unit'/>}
        {view === 'incoming' && <IncomingGoodsTable products={state.products} />}
      </div>
    </>
  );
}
