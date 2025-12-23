'use client';
import { useState, useMemo } from 'react';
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
  XCircle,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { useApp } from '../app-provider';
import type { Product, CartItem } from '@/lib/types';
import Image from 'next/image';
import { Separator } from '../ui/separator';
import { ScrollArea } from '../ui/scroll-area';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Label } from '../ui/label';
import { ReceiptDialog } from './receipt-dialog';
import type { Transaction } from '@/lib/types';

export default function PosSystem() {
  const { state, dispatch } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'Tunai' | 'QRIS'>('Tunai');
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    return state.products.filter(
      (product) =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.barcode.includes(searchTerm)
    );
  }, [state.products, searchTerm]);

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
  };

  const cartTotal = useMemo(() => {
    return cart.reduce(
      (total, item) => total + item.product.priceSell * item.qty,
      0
    );
  }, [cart]);

  const handlePayment = () => {
    if (cart.length === 0) return;
    
    // In a real app, this would be a server-side operation
    const newTransaction: Transaction = {
      transactionId: `trx${Date.now()}`,
      kasirId: state.currentUser?.uid || 'unknown',
      kasirName: state.currentUser?.name || 'Unknown',
      items: cart.map(item => ({
        productId: item.product.productId,
        name: item.product.name,
        qty: item.qty,
        price: item.product.priceSell,
        subtotal: item.product.priceSell * item.qty,
      })),
      total: cartTotal,
      paymentMethod,
      createdAt: new Date().toISOString(),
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

  return (
    <div className="grid flex-1 items-start gap-4 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
      <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
        <Card>
          <CardHeader className="p-4">
            <div className="relative">
              <Search className="absolute left-2.5 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari produk berdasarkan nama atau barcode..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[calc(100vh-20rem)]">
              <div className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {filteredProducts.map((product) => (
                  <Card
                    key={product.productId}
                    className="overflow-hidden transition-all hover:shadow-md"
                  >
                    <button
                      onClick={() => addToCart(product)}
                      className="block w-full text-left"
                      disabled={product.stock === 0}
                    >
                      <div className="relative">
                        <Image
                          src={product.imageUrl}
                          alt={product.name}
                          width={200}
                          height={200}
                          className="aspect-square w-full object-cover"
                        />
                        {product.stock === 0 && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                <p className="text-white font-bold">Stok Habis</p>
                            </div>
                        )}
                      </div>
                      <div className="p-2">
                        <h3 className="truncate text-sm font-medium">
                          {product.name}
                        </h3>
                        <p className="text-sm font-bold text-primary">
                          {new Intl.NumberFormat('id-ID', {
                            style: 'currency',
                            currency: 'IDR',
                            minimumFractionDigits: 0,
                          }).format(product.priceSell)}
                        </p>
                      </div>
                    </button>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      <div>
        <Card className="sticky top-20">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Keranjang
              <ShoppingCart className="h-5 w-5" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[calc(100vh-32rem)]">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground">
                  <ShoppingCart className="h-12 w-12" />
                  <p className="mt-2">Keranjang Anda kosong</p>
                  <p className="text-xs">Pilih produk untuk memulai</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => (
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
                          <span className="w-4 text-center text-sm">{item.qty}</span>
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
                        {new Intl.NumberFormat('id-ID', {
                          style: 'currency',
                          currency: 'IDR',
                          minimumFractionDigits: 0,
                        }).format(item.product.priceSell * item.qty)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
          {cart.length > 0 && (
            <>
              <Separator />
              <CardContent className="p-4 space-y-4">
                <RadioGroup defaultValue="Tunai" onValueChange={(value: 'Tunai' | 'QRIS') => setPaymentMethod(value)}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Tunai" id="r-cash" />
                    <Label htmlFor="r-cash">Tunai</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="QRIS" id="r-qris" />
                    <Label htmlFor="r-qris">QRIS</Label>
                  </div>
                </RadioGroup>
                <Separator />
                <div className="flex justify-between font-bold text-lg font-headline">
                  <span>Total</span>
                  <span>
                    {new Intl.NumberFormat('id-ID', {
                      style: 'currency',
                      currency: 'IDR',
                      minimumFractionDigits: 0,
                    }).format(cartTotal)}
                  </span>
                </div>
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
  );
}
