'use client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Product, Transaction } from '@/lib/types';
import Image from 'next/image';

interface ProductDetailDialogProps {
  product: Product;
  transactions: Transaction[];
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function ProductDetailDialog({
  product,
  transactions,
  isOpen,
  onOpenChange,
}: ProductDetailDialogProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('id-ID', {
      dateStyle: 'long',
      timeStyle: 'short',
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };
  
  const isUnit = product.category === 'Unit';

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">
            Detail Produk
          </DialogTitle>
          <DialogDescription>
            Informasi lengkap untuk produk {product.name}.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="md:col-span-1">
            <Image
              src={product.imageUrl}
              alt={product.name}
              width={250}
              height={250}
              className="w-full rounded-lg object-cover"
            />
          </div>
          <div className="md:col-span-2 space-y-4">
             <div className="space-y-4">
                <div>
                    <p className="font-semibold">{isUnit ? 'Nama Unit' : 'Nama Produk'}</p>
                    <h3 className="font-headline text-xl font-bold">{product.name}</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                    {isUnit ? (
                        <>
                            <div className="space-y-4">
                                <div>
                                    <p className="font-semibold">Nomor Rangka</p>
                                    <p>{product.nomorRangka || '-'}</p>
                                </div>
                                 <div>
                                    <p className="font-semibold">Nomor Mesin</p>
                                    <p>{product.nomorMesin || '-'}</p>
                                </div>
                                <div>
                                    <p className="font-semibold">Tahun Produksi</p>
                                    <p>{product.tahunProduksi || '-'}</p>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <p className="font-semibold">Harga Jual</p>
                                    <p className="font-bold text-primary text-lg">
                                    {formatCurrency(product.priceSell)}
                                    </p>
                                </div>
                                <div>
                                    <p className="font-semibold">Jumlah Stok</p>
                                    <Badge variant={product.stock < 5 ? 'destructive' : 'default'}>
                                    {product.stock.toLocaleString('id-ID')} unit
                                    </Badge>
                                </div>
                            </div>
                        </>
                    ) : (
                         <>
                            <div className="space-y-4">
                                <div>
                                    <p className="font-semibold">SKU/Barcode</p>
                                    <p>{product.barcode}</p>
                                </div>
                                <div>
                                    <p className="font-semibold">Harga Jual</p>
                                    <p className="font-bold text-primary text-lg">
                                    {formatCurrency(product.priceSell)}
                                    </p>
                                </div>
                                <div>
                                    <p className="font-semibold">Harga Beli</p>
                                    <p>
                                    {formatCurrency(product.priceBuy)}
                                    </p>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <p className="font-semibold">Jumlah Stok</p>
                                    <Badge variant={product.stock < 20 ? 'destructive' : 'default'}>
                                    {product.stock.toLocaleString('id-ID')}
                                    </Badge>
                                </div>
                                <div>
                                    <p className="font-semibold">Lokasi Rak</p>
                                    <p>{product.shelfLocation}</p>
                                </div>
                            </div>
                         </>
                    )}
                </div>
                 <div>
                    <p className="font-semibold">Deskripsi</p>
                    <p className="text-muted-foreground text-sm">
                        {product.description}
                    </p>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm pt-4 border-t">
                 <div>
                    <p className="font-semibold">Dibuat Pada</p>
                    <p>{formatDate(product.createdAt)}</p>
                </div>
                <div>
                    {/* Placeholder for "Updated At" if you add it to your data */}
                </div>
            </div>
          </div>
        </div>
        <div>
          <h4 className="mb-2 font-headline text-lg font-semibold">
            Riwayat Transaksi
          </h4>
          <ScrollArea className="h-[200px] rounded-md border">
            {transactions.length === 0 ? (
              <div className="flex h-full items-center justify-center">
                <p className="text-muted-foreground">
                  Belum ada riwayat transaksi untuk produk ini.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>ID Transaksi</TableHead>
                    <TableHead className="text-center">Jml</TableHead>
                    <TableHead>Kasir</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((tx) => {
                    const item = tx.items.find(
                      (i) => i.productId === product.productId
                    );
                    return (
                      <TableRow key={tx.transactionId}>
                        <TableCell>{formatDate(tx.createdAt)}</TableCell>
                        <TableCell className="font-mono text-xs">
                          {tx.transactionId}
                        </TableCell>
                        <TableCell className="text-center">{item?.qty.toLocaleString('id-ID')}</TableCell>
                        <TableCell>{tx.kasirName}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
