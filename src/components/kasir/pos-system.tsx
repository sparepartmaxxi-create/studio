'use client';
import { useState, useMemo, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Search,
  PlusCircle,
  MinusCircle,
  ShoppingCart,
  Trash2,
  Percent,
  User,
  Eye,
  Plus,
} from 'lucide-react';
import { useApp } from '../app-provider';
import type { Product, CartItem, Transaction } from '@/lib/types';
import Image from 'next/image';
import { Separator } from '../ui/separator';
import { ScrollArea } from '../ui/scroll-area';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Label } from '../ui/label';
import { ReceiptDialog } from './receipt-dialog';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ProductDetailDialog } from '@/components/admin/products/product-detail-dialog';
import { type ColumnDef } from '@tanstack/react-table';
import { ProductDataTable } from '@/components/admin/products/data-table';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableRow } from '../ui/table';
import { useToast } from '@/hooks/use-toast';

interface PosSystemProps {
  productCategory?: 'unit' | 'sparepart';
}

export default function PosSystem({ productCategory }: PosSystemProps) {
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [bonusSearchTerm, setBonusSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'Tunai' | 'QRIS'>('Tunai');
  const [transactionStatus, setTransactionStatus] = useState<'Cash' | 'Kredit' | 'Tempo'>('Cash');
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [discountType, setDiscountType] = useState<'percentage' | 'amount'>('amount');
  const [discountValue, setDiscountValue] = useState(0);
  const [dpAmount, setDpAmount] = useState(0);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | undefined>(undefined);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [rowSelection, setRowSelection] = useState({});

  useEffect(() => {
    if (transactionStatus !== 'Kredit') {
      setDpAmount(0);
    }
  }, [transactionStatus]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const unitProducts = useMemo(() => {
    let products = state.products.filter(p => p.category === 'Unit');
    if (!searchTerm) {
      return products;
    }
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.barcode?.includes(searchTerm)
    );
  }, [state.products, searchTerm]);

  const sparepartProducts = useMemo(() => {
    let products = state.products.filter(p => p.category === 'Sparepart');
    if (productCategory === 'unit') { // For bonus section
        if (!bonusSearchTerm) return products;
        return products.filter(
            (product) =>
              product.name.toLowerCase().includes(bonusSearchTerm.toLowerCase()) ||
              product.barcode?.includes(bonusSearchTerm)
        );
    }
    // For regular sparepart transaction
    if (!searchTerm) return products;
    return products.filter(
        (product) =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.barcode?.includes(searchTerm)
      );

  }, [state.products, searchTerm, bonusSearchTerm, productCategory]);

  const filteredProducts = productCategory === 'unit' ? unitProducts : sparepartProducts;


  const addToCart = (product: Product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find(
        (item) => item.product.productId === product.productId
      );
      if (existingItem) {
        if (existingItem.qty < product.stock) {
          return prevCart.map((item) =>
            item.product.productId === product.productId
              ? { ...item, qty: item.qty + 1 }
              : item
          );
        }
        return prevCart;
      }
      return [...prevCart, { product, qty: 1 }];
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.product.productId === productId) {
            const newQty = Math.max(0, Math.min(item.product.stock, quantity));
            return newQty > 0 ? { ...item, qty: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const clearCart = () => {
    setCart([]);
    setDiscountValue(0);
    setDpAmount(0);
    setSelectedCustomerId(undefined);
  };

  const { subtotal, discountAmount, total } = useMemo(() => {
    const currentSubtotal = cart.reduce((total, item) => {
        // If it's a Unit transaction, only add price for 'Unit' category items
        if (productCategory === 'unit' && item.product.category === 'Sparepart') {
          return total; // Add 0 for bonus spareparts
        }
        return total + item.product.priceSell * item.qty;
      }, 0);

    let currentDiscountAmount = 0;
    if (discountValue > 0) {
      if (discountType === 'percentage') {
        currentDiscountAmount = (currentSubtotal * discountValue) / 100;
      } else {
        currentDiscountAmount = discountValue;
      }
    }
    
    currentDiscountAmount = Math.min(currentSubtotal, currentDiscountAmount);

    const currentTotal = currentSubtotal - currentDiscountAmount;

    return { subtotal: currentSubtotal, discountAmount: currentDiscountAmount, total: currentTotal };
  }, [cart, discountType, discountValue, productCategory]);


  const handlePayment = () => {
    if (cart.length === 0) return;

    const cartHasUnit = cart.some(item => item.product.category === 'Unit');

    if (cartHasUnit && (!selectedCustomerId || selectedCustomerId === 'none')) {
      toast({
        variant: 'destructive',
        title: 'Pelanggan Diperlukan',
        description: 'Pelanggan harus dipilih untuk transaksi unit.',
      });
      return;
    }
    
    const selectedCustomer = state.customers.find(c => c.customerId === selectedCustomerId);

    const newTransaction: Transaction = {
      transactionId: `trx${Date.now()}`,
      kasirId: state.currentUser?.uid || 'unknown',
      kasirName: state.currentUser?.name || 'Unknown',
      customerId: selectedCustomer?.customerId,
      customerName: selectedCustomer?.name,
      items: cart.map(item => {
        const isBonus = productCategory === 'unit' && item.product.category === 'Sparepart';
        return {
            productId: item.product.productId,
            name: item.product.name,
            qty: item.qty,
            price: isBonus ? 0 : item.product.priceSell,
            subtotal: isBonus ? 0 : item.product.priceSell * item.qty,
            nomorRangka: item.product.nomorRangka,
            nomorMesin: item.product.nomorMesin,
        }
      }),
      subtotal,
      discountType: discountValue > 0 ? discountType : undefined,
      discountValue: discountValue > 0 ? discountValue : undefined,
      discountAmount: discountValue > 0 ? discountAmount : undefined,
      total,
      paymentMethod: cartHasUnit ? 'Tunai' : paymentMethod, // Payment method for Unit is always 'Tunai' in this logic, status defines credit/cash
      transactionStatus: cartHasUnit ? transactionStatus : 'Cash',
      dpAmount: cartHasUnit && transactionStatus === 'Kredit' && dpAmount > 0 ? dpAmount : undefined,
      createdAt: new Date().toISOString(),
      installments: [],
    };

    setLastTransaction(newTransaction);
    setIsReceiptOpen(true);
    
    dispatch({ type: 'ADD_TRANSACTION', payload: newTransaction });
    cart.forEach(item => {
      dispatch({
        type: 'UPDATE_PRODUCT_STOCK',
        payload: {
          productId: item.product.productId,
          newStock: item.product.stock - item.qty,
        },
      });
    });
    
    clearCart();
  };

  const handleViewDetails = (product: Product) => {
    setSelectedProduct(product);
    setIsDetailOpen(true);
  };
  
  const productTransactions = state.transactions.filter(
    (tx) => tx.items.some((item) => item.productId === selectedProduct?.productId)
  );

  const transactionTableColumns: ColumnDef<Product>[] = useMemo(() => {
    const isUnitTx = productCategory === 'unit';
    const baseColumns: ColumnDef<Product>[] = [
      {
        accessorKey: 'name',
        header: isUnitTx ? 'Nama Unit' : 'Nama Produk',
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
    ];

    if (isUnitTx) {
        baseColumns.push(
            { accessorKey: 'nomorRangka', header: 'Nomor Rangka' },
            { accessorKey: 'nomorMesin', header: 'Nomor Mesin' },
            { 
              accessorKey: 'stock',
              header: 'Stok',
              cell: ({ row }) => <Badge variant={row.original.stock < 5 ? 'destructive' : 'secondary'}>{row.original.stock}</Badge>
            }
        );
    } else { // Sparepart
         baseColumns.push(
            { accessorKey: 'barcode', header: 'SKU' },
            { 
              accessorKey: 'stock',
              header: 'Stok',
              cell: ({ row }) => <Badge variant={row.original.stock < 20 ? 'destructive' : 'secondary'}>{row.original.stock.toLocaleString('id-ID')}</Badge>
            },
            {
              accessorKey: 'priceSell',
              header: 'Harga',
              cell: ({ row }) => <div className="font-medium">{formatCurrency(row.original.priceSell)}</div>,
            },
            { accessorKey: 'shelfLocation', header: 'Rak' }
         );
    }
  
    baseColumns.push({
      id: 'actions',
      header: 'Aksi',
      cell: ({ row }) => {
        const product = row.original;
        return (
          <Button size="sm" onClick={() => addToCart(product)} disabled={product.stock === 0}>
            <Plus className="mr-2 h-4 w-4" />
            Tambah
          </Button>
        );
      },
    });

    return baseColumns;

  }, [productCategory]);
  

  const creditDetails = useMemo(() => {
    if (transactionStatus !== 'Kredit' || total <= 0) return null;

    const sisaPokokPinjaman = total - dpAmount;
    const tenor = 12; // months, for simulation
    const bunga = 0.01; // 1% per month simulation
    const angsuranPokok = sisaPokokPinjaman / tenor;
    const angsuranBunga = sisaPokokPinjaman * bunga;
    const angsuranPerBulan = angsuranPokok + angsuranBunga;

    return {
      hargaUnit: total,
      dp: dpAmount,
      sisaPokok: sisaPokokPinjaman,
      angsuranPerBulan: angsuranPerBulan
    }
  }, [total, dpAmount, transactionStatus]);

  const cartHasUnit = cart.some(item => item.product.category === 'Unit');

  return (
    <>
    <div className="grid flex-1 items-start gap-4 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
      <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
        <Card>
          <CardHeader className="p-4">
            <div className="relative">
              <Search className="absolute left-2.5 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={productCategory === 'unit' ? "Cari unit kendaraan..." : "Cari sparepart..."}
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ProductDataTable
                columns={transactionTableColumns}
                data={filteredProducts}
                rowSelection={rowSelection}
                setRowSelection={setRowSelection}
             />
          </CardContent>
        </Card>

        {productCategory === 'unit' && (
          <Card>
            <CardHeader className="p-4">
              <CardTitle>Bonus Sparepart</CardTitle>
              <div className="relative">
                <Search className="absolute left-2.5 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cari sparepart bonus (helm, jaket, oli, dll)..."
                  className="pl-8"
                  value={bonusSearchTerm}
                  onChange={(e) => setBonusSearchTerm(e.target.value)}
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
               <ProductDataTable
                    columns={transactionTableColumns.filter(c => c.header !== 'Nomor Rangka' && c.header !== 'Nomor Mesin')}
                    data={sparepartProducts}
                    rowSelection={rowSelection}
                    setRowSelection={setRowSelection}
                />
            </CardContent>
          </Card>
        )}

      </div>

      <div>
        <Card className="sticky top-20">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Keranjang
              <ShoppingCart className="h-5 w-5" />
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-4">
            <ScrollArea className="h-[calc(100vh-48rem)]">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground">
                  <ShoppingCart className="h-12 w-12" />
                  <p className="mt-2">Keranjang Anda kosong</p>
                  <p className="text-xs">Pilih produk untuk memulai</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => {
                    const isBonus = productCategory === 'unit' && item.product.category === 'Sparepart';
                    return (
                        <div key={item.product.productId} className="flex items-center gap-4">
                        <Image
                            src={item.product.imageUrl}
                            alt={item.product.name}
                            width={48}
                            height={48}
                            className="rounded-md object-cover"
                        />
                        <div className="flex-1">
                            <p className="truncate text-sm font-medium">{item.product.name}</p>
                            <div className="flex items-center gap-2">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => updateQuantity(item.product.productId, item.qty - 1)}
                            >
                                <MinusCircle className="h-4 w-4" />
                            </Button>
                            <span className="w-4 text-center text-sm">{item.qty.toLocaleString('id-ID')}</span>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => addToCart(item.product)}
                            >
                                <PlusCircle className="h-4 w-4" />
                            </Button>
                            </div>
                        </div>
                        <p className="text-sm font-semibold">
                            {isBonus ? 'BONUS' : formatCurrency(item.product.priceSell * item.qty)}
                        </p>
                        </div>
                    )
                  })}
                </div>
              )}
            </ScrollArea>
          </CardContent>
          {cart.length > 0 && (
            <>
              <Separator />
               <CardContent className="p-4 space-y-4">
                <Select value={selectedCustomerId} onValueChange={setSelectedCustomerId}>
                    <SelectTrigger>
                        <User className="mr-2 h-4 w-4 text-muted-foreground" />
                        <SelectValue placeholder="Pilih Pelanggan (Opsional)" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="none">Tanpa Pelanggan</SelectItem>
                        {state.customers.map((customer) => (
                        <SelectItem key={customer.customerId} value={customer.customerId}>
                            {customer.name}
                        </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      placeholder="Nilai Diskon"
                      className="h-9"
                      value={discountValue || ''}
                      onChange={(e) => setDiscountValue(parseFloat(e.target.value) || 0)}
                    />
                    <ToggleGroup 
                      type="single" 
                      variant="outline"
                      value={discountType}
                      onValueChange={(value: 'percentage' | 'amount') => {
                        if (value) setDiscountType(value);
                      }}
                    >
                      <ToggleGroupItem value="amount" aria-label="Diskon nominal" className="h-9">
                        IDR
                      </ToggleGroupItem>
                      <ToggleGroupItem value="percentage" aria-label="Diskon persen" className="h-9">
                        <Percent className="h-4 w-4" />
                      </ToggleGroupItem>
                    </ToggleGroup>
                </div>
                {cartHasUnit ? (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Status Pembayaran</Label>
                      <RadioGroup defaultValue="Cash" value={transactionStatus} onValueChange={(value: 'Cash' | 'Kredit' | 'Tempo') => setTransactionStatus(value)} className="flex gap-4">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="Cash" id="s-cash" />
                          <Label htmlFor="s-cash">Cash</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="Kredit" id="s-kredit" />
                          <Label htmlFor="s-kredit">Kredit</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="Tempo" id="s-tempo" />
                          <Label htmlFor="s-tempo">Tempo</Label>
                        </div>
                      </RadioGroup>
                    </div>
                    {transactionStatus === 'Kredit' && (
                      <div className="space-y-2">
                        <Label htmlFor="dp-amount">Jumlah DP</Label>
                        <Input
                          id="dp-amount"
                          type="number"
                          placeholder="cth. 5000000"
                          value={dpAmount || ''}
                          onChange={(e) => setDpAmount(parseFloat(e.target.value) || 0)}
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <RadioGroup defaultValue="Tunai" value={paymentMethod} onValueChange={(value: 'Tunai' | 'QRIS') => setPaymentMethod(value)} className="flex gap-4">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Tunai" id="r-cash" />
                      <Label htmlFor="r-cash">Tunai</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="QRIS" id="r-qris" />
                      <Label htmlFor="r-qris">QRIS</Label>
                    </div>
                  </RadioGroup>
                )}
                <Separator />
                <div className="space-y-1 text-sm">
                   <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>
                            {formatCurrency(subtotal)}
                        </span>
                    </div>
                    {discountAmount > 0 && (
                        <div className="flex justify-between text-destructive">
                            <span>Diskon</span>
                            <span>
                                - {formatCurrency(discountAmount)}
                            </span>
                        </div>
                    )}
                </div>
                 <Separator />
                <div className="flex justify-between font-bold text-lg font-headline">
                  <span>Total</span>
                  <span>
                    {formatCurrency(total)}
                  </span>
                </div>
                {creditDetails && (
                  <>
                  <Separator />
                  <div className="space-y-2 text-sm pt-2">
                    <h4 className="font-medium text-center">Simulasi Kredit</h4>
                    <Table>
                      <TableBody>
                        <TableRow>
                          <TableCell className="text-muted-foreground">Harga Unit</TableCell>
                          <TableCell className="text-right font-medium">{formatCurrency(creditDetails.hargaUnit)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="text-muted-foreground">Uang Muka (DP)</TableCell>
                          <TableCell className="text-right font-medium text-destructive">- {formatCurrency(creditDetails.dp)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="text-muted-foreground">Sisa Pokok</TableCell>
                          <TableCell className="text-right font-bold">{formatCurrency(creditDetails.sisaPokok)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="text-muted-foreground">Angsuran / bln</TableCell>
                          <TableCell className="text-right font-bold text-primary">{formatCurrency(creditDetails.angsuranPerBulan)}
                            <p className="text-xs text-muted-foreground font-normal">(12x)</p>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                  </>
                )}
              </CardContent>
              <CardFooter className="flex-col gap-2 p-4">
                <Button className="w-full" onClick={handlePayment}>Proses Pembayaran</Button>
                <Button variant="outline" className="w-full" onClick={clearCart}>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Kosongkan Keranjang
                </Button>
              </CardFooter>
            </>
          )}
        </Card>
      </div>
      {lastTransaction && 
        <ReceiptDialog 
          transaction={lastTransaction}
          isOpen={isReceiptOpen}
          onOpenChange={setIsReceiptOpen}
        />
      }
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
