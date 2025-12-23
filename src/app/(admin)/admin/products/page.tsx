'use client';
import { useApp } from '@/components/app-provider';
import PageHeader from '@/components/admin/page-header';
import { productColumns } from '@/components/admin/products/columns';
import { ProductDataTable } from '@/components/admin/products/data-table';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';

export default function ProductsPage() {
  const { state } = useApp();

  return (
    <>
      <PageHeader
        title="Manajemen Produk"
        description="Tambah, edit, dan kelola semua produk Anda di sini."
      >
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Tambah Produk
        </Button>
      </PageHeader>
      <div className="rounded-lg border shadow-sm">
        <ProductDataTable columns={productColumns} data={state.products} />
      </div>
    </>
  );
}
