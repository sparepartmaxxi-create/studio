'use client';
import { useApp } from '@/components/app-provider';
import PageHeader from '@/components/admin/page-header';
import { getProductColumns, getUnitColumns } from '@/components/admin/products/columns';
import { ProductDataTable } from '@/components/admin/products/data-table';
import { Button } from '@/components/ui/button';
import {
  PlusCircle,
  Upload,
  FileCog,
  ArrowLeft,
  Wrench,
  Car,
  Download,
  FileDown,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useState, useRef, useMemo } from 'react';
import type { Product } from '@/lib/types';
import { ProductDetailDialog } from '@/components/admin/products/product-detail-dialog';
import { ProductFormDialog } from '@/components/admin/products/product-form-dialog';
import * as XLSX from 'xlsx';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { ColumnDef } from '@tanstack/react-table';

export default function ProductsPage() {
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const [view, setView] = useState<'selection' | 'unit' | 'sparepart'>('selection');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [rowSelection, setRowSelection] = useState({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [globalFilter, setGlobalFilter] = useState('');

  const filteredProducts = useMemo(() => {
    if (view === 'selection') return [];
    const category = view === 'unit' ? 'Unit' : 'Sparepart';
    return state.products.filter((p) => p.category === category);
  }, [state.products, view]);
  
  const handleViewDetails = (product: Product) => {
    setSelectedProduct(product);
    setIsDetailOpen(true);
  };
  
  const handleOpenForm = (product: Product | null = null) => {
    setSelectedProduct(product);
    setIsFormOpen(true);
  };

  const handleOpenDeleteAlert = (product: Product) => {
    setSelectedProduct(product);
    setIsDeleteAlertOpen(true);
  };

  const handleCloseDeleteAlert = () => {
    setSelectedProduct(null);
    setIsDeleteAlertOpen(false);
  }

  const handleDeleteProduct = () => {
    if (selectedProduct) {
      dispatch({ type: 'DELETE_PRODUCT', payload: selectedProduct.productId });
      toast({
        title: 'Produk Dihapus',
        description: `Produk ${selectedProduct.name} telah dihapus.`,
      });
      handleCloseDeleteAlert();
    }
  };

  const productTransactions = state.transactions.filter(
    (tx) => tx.items.some((item) => item.productId === selectedProduct?.productId)
  );

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json: any[] = XLSX.utils.sheet_to_json(worksheet);

        let importedCount = 0;
        let skippedCount = 0;
        json.forEach((row) => {
          if (row['Nama Produk'] && row['Kategori'] && row['Harga Jual'] != null) {
              const newProduct: Omit<Product, 'productId' | 'createdAt'> = {
                name: row['Nama Produk'],
                barcode: String(row['Barcode'] || ''),
                category: row['Kategori'],
                priceBuy: Number(row['Harga Beli'] || 0),
                priceSell: Number(row['Harga Jual']),
                stock: Number(row['Stok'] || 0),
                shelfLocation: row['Lokasi Rak'] || '-',
                description: row['Deskripsi'] || '',
                imageUrl: row['URL Gambar'] || `https://picsum.photos/seed/${Math.random()}/400/400`,
                nomorRangka: row['Nomor Rangka'] || undefined,
                nomorMesin: row['Nomor Mesin'] || undefined,
                tahunProduksi: row['Tahun Produksi'] || undefined,
              };
              dispatch({ 
                type: 'ADD_PRODUCT', 
                payload: {
                    ...newProduct,
                    productId: `prod${Date.now()}${Math.floor(Math.random() * 1000)}`,
                    createdAt: new Date().toISOString(),
                } as Product
            });
              importedCount++;
          } else {
            skippedCount++;
          }
        });

        if (importedCount > 0) {
          toast({
            title: 'Impor Berhasil',
            description: `${importedCount} produk berhasil diimpor. ${skippedCount > 0 ? `${skippedCount} baris dilewati.` : ''}`,
          });
        } else {
          throw new Error('Tidak ada produk valid yang ditemukan dalam file.')
        }
      } catch (error) {
         toast({
            variant: 'destructive',
            title: 'Impor Gagal',
            description: 'Format file tidak sesuai atau tidak ada produk yang dapat diimpor. Pastikan file Excel memiliki kolom yang benar: Nama Produk, Kategori, Harga Jual, dll.',
          });
      } finally {
        if(event.target) event.target.value = '';
      }
    };
    reader.readAsArrayBuffer(file);
  };
  
  const handleBulkDelete = () => {
    const selectedIds = Object.keys(rowSelection);
    if (selectedIds.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Tidak ada produk terpilih',
        description: 'Pilih setidaknya satu produk untuk dihapus.'
      });
      return;
    }
    
    const productsToDelete = selectedIds.map(index => filteredProducts[parseInt(index, 10)]);

    productsToDelete.forEach(product => {
        if (product) {
            dispatch({ type: 'DELETE_PRODUCT', payload: product.productId });
        }
    });

    toast({
        title: 'Aksi Massal Berhasil',
        description: `${selectedIds.length} produk telah dihapus.`
    });
    setRowSelection({});
  };

  const handleDownloadTemplate = () => {
    const headers = [
        ['Nama Produk', 'Kategori', 'Harga Jual', 'Stok', 'Harga Beli', 'Barcode', 'Nomor Rangka', 'Nomor Mesin', 'Tahun Produksi', 'Lokasi Rak', 'Deskripsi', 'URL Gambar']
    ];
    const exampleSparepart = [
      'Busi NGK', 'Sparepart', 50000, 50, 35000, '123456789012', '', '', '', 'Rak-C4', 'Busi original untuk motor matic', 'https://picsum.photos/seed/example/400/400'
    ]
    const exampleUnit = [
      'Honda Beat', 'Unit', 18500000, 5, 17000000, '', 'MH1ABC...', 'ABC1E...', '2023', 'Showroom', 'Honda Beat CBS ISS', 'https://picsum.photos/seed/honda/400/400'
    ]

    const worksheet = XLSX.utils.aoa_to_sheet([...headers, exampleSparepart, exampleUnit]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Produk');
    
    worksheet['!cols'] = [
        { wch: 30 }, { wch: 15 }, { wch: 15 }, { wch: 10 }, { wch: 15 },
        { wch: 15 }, { wch: 20 }, { wch: 20 }, { wch: 15 }, { wch: 15 }, 
        { wch: 40 }, { wch: 40 },
    ];

    XLSX.writeFile(workbook, 'template_produk.xlsx');
  };

  const handleExportData = () => {
    if (filteredProducts.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Tidak ada data untuk diekspor',
        description: 'Pilih kategori produk dan pastikan ada data untuk diekspor.',
      });
      return;
    }
    const dataToExport = filteredProducts.map(p => ({
      'ID Produk': p.productId,
      'Nama Produk': p.name,
      'Kategori': p.category,
      'Harga Beli': p.priceBuy,
      'Harga Jual': p.priceSell,
      'Stok': p.stock,
      'Barcode': p.barcode,
      'Nomor Rangka': p.nomorRangka,
      'Nomor Mesin': p.nomorMesin,
      'Tahun Produksi': p.tahunProduksi,
      'Lokasi Rak': p.shelfLocation,
      'URL Gambar': p.imageUrl,
      'Tanggal Dibuat': new Date(p.createdAt).toLocaleString('id-ID'),
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, `Daftar Produk ${view}`);
    XLSX.writeFile(workbook, `produk_${view}_${new Date().toISOString().slice(0,10)}.xlsx`);
  };
  
  const handleSaveProduct = (productData: Omit<Product, 'productId' | 'createdAt'>) => {
    if (selectedProduct) {
      // Update
      const updatedProduct: Product = { ...selectedProduct, ...productData };
      dispatch({ type: 'UPDATE_PRODUCT', payload: updatedProduct });
      toast({ title: 'Produk Diperbarui', description: `Data untuk ${productData.name} telah disimpan.` });
    } else {
      // Create
      const newProduct: Product = {
        ...productData,
        productId: `prod${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      dispatch({ type: 'ADD_PRODUCT', payload: newProduct });
      toast({ title: 'Produk Ditambahkan', description: `${productData.name} telah ditambahkan ke daftar.` });
    }
    setIsFormOpen(false);
    setSelectedProduct(null);
  };

  const selectedRowsCount = Object.keys(rowSelection).length;
  
  const pageTitle = view === 'unit' ? "Manajemen Unit" : view === 'sparepart' ? "Manajemen Sparepart" : "Manajemen Produk";
  const pageDescription = view === 'unit' ? "Kelola semua produk unit Anda." : view === 'sparepart' ? "Kelola semua produk sparepart Anda." : "Pilih kategori produk untuk dilihat.";

  const columns: ColumnDef<Product>[] = useMemo(() => {
    const commonActions = {
      onViewDetails: handleViewDetails,
      onEdit: handleOpenForm,
      onDelete: handleOpenDeleteAlert,
    }
    if (view === 'unit') {
      return getUnitColumns(commonActions);
    }
    return getProductColumns(commonActions);
  }, [view]);

  if (view === 'selection') {
    return (
        <>
            <PageHeader title={pageTitle} description={pageDescription} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setView('unit')}>
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                        <Car className="h-12 w-12 text-primary" />
                        <div>
                            <CardTitle className="text-2xl font-headline">Unit</CardTitle>
                            <CardDescription>Lihat dan kelola semua produk unit kendaraan.</CardDescription>
                        </div>
                    </CardHeader>
                </Card>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setView('sparepart')}>
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                        <Wrench className="h-12 w-12 text-accent" />
                         <div>
                            <CardTitle className="text-2xl font-headline">Sparepart</CardTitle>
                            <CardDescription>Lihat dan kelola semua produk suku cadang.</CardDescription>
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
        <Button onClick={() => handleOpenForm()}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Tambah Produk
        </Button>
      </PageHeader>
       <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2 flex-wrap">
            <Input
              placeholder="Cari berdasarkan semua keterangan..."
              value={globalFilter}
              onChange={(event) => setGlobalFilter(event.target.value)}
              className="max-w-sm"
            />
             <div className="ml-auto flex items-center gap-2">
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileImport}
                    className="hidden"
                    accept=".xlsx, .xls, .csv"
                />
                 <Button variant="outline" onClick={handleDownloadTemplate}>
                    <Download className="mr-2 h-4 w-4" />
                    Unduh Template
                </Button>
                <Button variant="outline" onClick={handleExportData}>
                    <FileDown className="mr-2 h-4 w-4" />
                    Ekspor
                </Button>
                <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                    <Upload className="mr-2 h-4 w-4" />
                    Impor
                </Button>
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
            </div>
        </div>
        <div className="rounded-lg border shadow-sm">
            <ProductDataTable
            columns={columns}
            data={filteredProducts}
            rowSelection={rowSelection}
            setRowSelection={setRowSelection}
            globalFilter={globalFilter}
            setGlobalFilter={setGlobalFilter}
            />
        </div>
      </div>
      {selectedProduct && (
        <ProductDetailDialog
          product={selectedProduct}
          transactions={productTransactions}
          isOpen={isDetailOpen}
          onOpenChange={setIsDetailOpen}
        />
      )}
      <ProductFormDialog
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSave={handleSaveProduct}
        product={selectedProduct}
        defaultCategory={view === 'unit' ? 'Unit' : 'Sparepart'}
      />
       <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak dapat dibatalkan. Ini akan menghapus produk
              bernama <span className="font-bold">{selectedProduct?.name}</span> secara permanen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCloseDeleteAlert}>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteProduct} className="bg-destructive hover:bg-destructive/90">
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
