'use client';

import { type ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal, ArrowUpDown } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Product } from '@/lib/types';
import { Checkbox } from '@/components/ui/checkbox';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';

type ProductColumnsProps = {
    onViewDetails: (product: Product) => void;
    onEdit: (product: Product) => void;
    onDelete: (product: Product) => void;
}

const selectColumn: ColumnDef<Product> = {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  };

const actionsColumn = (
    onViewDetails: (product: Product) => void,
    onEdit: (product: Product) => void,
    onDelete: (product: Product) => void,
): ColumnDef<Product> => ({
    id: 'actions',
    cell: ({ row }) => {
      const product = row.original;
      return (
        <div className="text-right">
            <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => onViewDetails(product)}>
                  Lihat Detail
                </DropdownMenuItem>
                <DropdownMenuItem
                onClick={() => navigator.clipboard.writeText(product.productId)}
                >
                Salin ID Produk
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onEdit(product)}>Edit Produk</DropdownMenuItem>
                <DropdownMenuItem 
                    onClick={() => onDelete(product)}
                    className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                >Hapus Produk</DropdownMenuItem>
            </DropdownMenuContent>
            </DropdownMenu>
        </div>
      );
    },
    enableSorting: false,
  });

export const getProductColumns = (
    props: ProductColumnsProps
): ColumnDef<Product>[] => [
  selectColumn,
  {
    accessorKey: 'name',
    header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="p-0 hover:bg-transparent"
          >
            Nama Produk
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
    cell: ({ row }) => {
      const product = row.original;
      return (
        <div className="flex items-center gap-4">
          <Image
            src={product.imageUrl}
            alt={product.name}
            width={40}
            height={40}
            className="rounded-md object-cover"
          />
          <span className="font-medium">{product.name}</span>
        </div>
      );
    },
  },
  {
    accessorKey: 'category',
    header: 'Kategori',
  },
  {
    accessorKey: 'priceSell',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="p-0 hover:bg-transparent"
        >
          Harga Jual
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue('priceSell'));
      const formatted = new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
      }).format(amount);

      return <div className="font-medium">{formatted}</div>;
    },
  },
  {
    accessorKey: 'stock',
    header: ({ column }) => {
        return (
          <div className='text-center'>
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
              className="p-0 hover:bg-transparent"
            >
              Stok
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          </div>
        );
      },
    cell: ({ row }) => {
        const stock = row.getValue('stock') as number;
        return <div className="text-center">
            <Badge variant={stock < 20 ? "destructive" : "secondary"}>
                {stock}
            </Badge>
        </div>
    },
  },
  actionsColumn(props.onViewDetails, props.onEdit, props.onDelete),
];

export const getUnitColumns = (
    props: ProductColumnsProps
): ColumnDef<Product>[] => [
    selectColumn,
    {
      accessorKey: 'name',
      header: 'Nama Unit',
      cell: ({ row }) => {
        const product = row.original;
        return (
          <div className="flex items-center gap-4">
            <Image
              src={product.imageUrl}
              alt={product.name}
              width={60}
              height={60}
              className="rounded-md object-cover"
            />
            <span className="font-medium">{product.name}</span>
          </div>
        );
      },
    },
    {
        accessorKey: 'nomorMesin',
        header: 'Nomor Mesin',
    },
    {
        accessorKey: 'nomorRangka',
        header: 'Nomor Rangka',
    },
    {
        accessorKey: 'tahunProduksi',
        header: 'Tahun',
    },
    actionsColumn(props.onViewDetails, props.onEdit, props.onDelete),
]
