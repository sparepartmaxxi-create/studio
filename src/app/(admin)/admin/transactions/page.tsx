'use client';
import { useState } from 'react';
import PageHeader from '@/components/admin/page-header';
import PosSystem from '@/components/kasir/pos-system';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Car, Wrench, ArrowLeft } from 'lucide-react';
import type { Product } from '@/lib/types';

export default function AdminTransactionsPage() {
  const [view, setView] = useState<'selection' | 'unit' | 'sparepart'>('selection');

  const pageTitle = view === 'unit' ? "Transaksi Unit" : view === 'sparepart' ? "Transaksi Sparepart" : "Pilih Kategori Transaksi";
  const pageDescription = view === 'unit' ? "Buat transaksi baru untuk produk unit." : view === 'sparepart' ? "Buat transaksi baru untuk produk sparepart." : "Pilih kategori produk untuk memulai transaksi.";

  if (view === 'selection') {
    return (
        <>
            <PageHeader
              title={pageTitle}
              description={pageDescription}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setView('unit')}>
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                        <Car className="h-12 w-12 text-primary" />
                        <div>
                            <CardTitle className="text-2xl font-headline">Transaksi Unit</CardTitle>
                            <CardDescription>Mulai sesi kasir untuk penjualan unit kendaraan.</CardDescription>
                        </div>
                    </CardHeader>
                </Card>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setView('sparepart')}>
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                        <Wrench className="h-12 w-12 text-accent" />
                         <div>
                            <CardTitle className="text-2xl font-headline">Transaksi Sparepart</CardTitle>
                            <CardDescription>Mulai sesi kasir untuk penjualan suku cadang.</CardDescription>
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
            title={pageTitle}
            description={pageDescription}
        >
             <Button variant="outline" onClick={() => setView('selection')}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Kembali
            </Button>
        </PageHeader>
        <PosSystem productCategory={view} />
    </>
  );
}
