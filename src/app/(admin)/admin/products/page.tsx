'use client';
import { useApp } from '@/components/app-provider';
import PageHeader from '@/components/admin/page-header';
import { productColumns } from '@/components/admin/products/columns';
import { ProductDataTable } from '@/components/admin/products/data-table';
import { Button } from '@/components/ui/button';
import {
  PlusCircle,
  ChevronDown,
  Upload,
  FileCog,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useState, useRef } from 'react';
import type { Product } from '@/lib/types';
import { ProductDetailDialog } from '@/components/admin/products/product-detail-dialog';
import * as XLSX from 'xlsx';
import { useToast } from '@/hooks/use-toast';

export default function ProductsPage() {
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const [categoryFilter, setCategoryFilter] = useState('Semua');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [rowSelection, setRowSelection] = useState({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredProducts =
    categoryFilter === 'Semua'
      ? state.products
      : state.products.filter((p) => p.category === categoryFilter);

  const handleViewDetails = (product: Product) => {
    setSelectedProduct(product);
    setIsDetailOpen(true);
  };

  const productTransactions = state.transactions.filter(
    (tx) => tx.items.some((item) => item.productId === selectedProduct?.productId)
  );

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target?.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const json: any[] = XLSX.utils.sheet_to_json(worksheet);

      let importedCount = 0;
      json.forEach((row) => {
        const newProduct: Product = {
          productId: `prod${Date.now()}${Math.floor(Math.random() * 1000)}`,
          name: row['Nama Produk'],
          barcode: String(row['Barcode']),
          category: row['Kategori'],
          priceBuy: Number(row['Harga Beli']),
          priceSell: Number(row['Harga Jual']),
          stock: Number(row['Stok']),
          shelfLocation: row['Lokasi Rak'],
          description: row['Deskripsi'],
          imageUrl: row['URL Gambar'] || `https://picsum.photos/seed/${Math.random()}/400/400`,
          createdAt: new Date().toISOString(),
        };

        if (newProduct.name && newProduct.category && newProduct.priceSell) {
          dispatch({ type: 'ADD_PRODUCT', payload: newProduct });
          importedCount++;
        }
      });

      if (importedCount > 0) {
        toast({
          title: 'Impor Berhasil',
          description: `${importedCount} produk berhasil diimpor.`,
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Impor Gagal',
          description:
            'Tidak ada produk yang diimpor. Pastikan file Excel memiliki kolom yang benar: Nama Produk, Kategori, Harga Jual, dll.',
        });
      }
    };
    reader.readAsArrayBuffer(file);
    // Reset file input
    if(event.target) event.target.value = '';
  };
  
  const handleBulkDelete = () => {
    const selectedIds = Object.keys(rowSelection);
    selectedIds.forEach(id => {
        // The id from tanstack-table is the index of the row
        const productToDelete = filteredProducts[parseInt(id)];
        if (productToDelete) {
            dispatch({ type: 'DELETE_PRODUCT', payload: productToDelete.productId });
        }
    });
    toast({
        title: 'Aksi Massal Berhasil',
        description: `${selectedIds.length} produk telah dihapus.`
    });
    setRowSelection({});
  };

  const selectedRowsCount = Object.keys(rowSelection).length;

  return (
    <>
      <PageHeader
        title="Manajemen Produk"
        description="Tambah, edit, dan kelola semua produk Anda di sini."
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileImport}
          className="hidden"
          accept=".xlsx, .xls, .csv"
        />
        <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
          <Upload className="mr-2 h-4 w-4" />
          Impor
        </Button>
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

        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" disabled={selectedRowsCount === 0}>
                    <FileCog className="mr-2 h-4 w-4" />
                    Aksi Massal ({selectedRowsCount})
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuLabel>Aksi untuk item terpilih</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleBulkDelete} className="text-destructive focus:text-destructive">
                    Hapus Produk Terpilih
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>

        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Tambah Produk
        </Button>
      </PageHeader>
      <div className="rounded-lg border shadow-sm">
        <ProductDataTable
          columns={productColumns(handleViewDetails)}
          data={filteredProducts}
          rowSelection={rowSelection}
          setRowSelection={setRowSelection}
        />
      </div>
      {selectedProduct && (
        <ProductDetailDialog
          product={selectedProduct}
          transactions={productTransactions}
          isOpen={isDetailOpen}
          onOpenChange={setIsDetailOpen}
        />
      )}
    </>
  );
}
