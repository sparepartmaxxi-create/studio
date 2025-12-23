'use client';
import { useApp } from '@/components/app-provider';
import PageHeader from '@/components/admin/page-header';
import { productColumns } from '@/components/admin/products/columns';
import { ProductDataTable } from '@/components/admin/products/data-table';
import { Button } from '@/components/ui/button';
import { PlusCircle, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useState } from 'react';
import type { Product } from '@/lib/types';

export default function ProductsPage() {
  const { state } = useApp();
  const [categoryFilter, setCategoryFilter] = useState('Semua');

  const filteredProducts =
    categoryFilter === 'Semua'
      ? state.products
      : state.products.filter((p) => p.category === categoryFilter);

  return (
    <>
      <PageHeader
        title="Manajemen Produk"
        description="Tambah, edit, dan kelola semua produk Anda di sini."
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              {categoryFilter}
              <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56">
            <DropdownMenuLabel>Filter Kategori</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuRadioGroup
              value={categoryFilter}
              onValueChange={setCategoryFilter}
            >
              <DropdownMenuRadioItem value="Semua">Semua</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="Unit">Unit</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="Sparepart">
                Sparepart
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Tambah Produk
        </Button>
      </PageHeader>
      <div className="rounded-lg border shadow-sm">
        <ProductDataTable columns={productColumns} data={filteredProducts} />
      </div>
    </>
  );
}
