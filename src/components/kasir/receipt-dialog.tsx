'use client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { Transaction, TransactionItem } from '@/lib/types';
import { useApp } from '../app-provider';
import { useRef } from 'react';
import { Download, Printer } from 'lucide-react';
import * as XLSX from 'xlsx';

interface ReceiptDialogProps {
  transaction: Transaction;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function ReceiptDialog({ transaction, isOpen, onOpenChange }: ReceiptDialogProps) {
  const { state } = useApp();
  const receiptRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const printContent = receiptRef.current;
    if (printContent) {
      const originalContents = document.body.innerHTML;
      const printContents = printContent.innerHTML;
      document.body.innerHTML = printContents;
      window.print();
      document.body.innerHTML = originalContents;
      window.location.reload(); // To restore the original state
    }
  };

  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();

    // --- Invoice Data ---
    const invoiceHeader = [
        ["FAKTUR"],
        ["maxxi pemalang"],
        ["Jl. Jend. Sudirman Timur No.123"],
        ["Pemalang, Jawa Tengah"],
        [], // Empty row
        ["No Transaksi:", transaction.transactionId],
        ["Tanggal:", new Date(transaction.createdAt).toLocaleString('id-ID')],
        ["Kasir:", transaction.kasirName],
        ["Pelanggan:", transaction.customerName || "-"],
    ];
    
    const itemsHeader = ["Nama Produk", "Qty", "Harga", "Subtotal", "Nomor Rangka", "Nomor Mesin"];
    const itemsData = transaction.items.map(item => [
        item.name,
        item.qty,
        item.price,
        item.subtotal,
        item.nomorRangka || '',
        item.nomorMesin || '',
    ]);

    const summaryData = [
        [], // Empty row
        ["", "", "Subtotal", transaction.subtotal],
        ...(transaction.discountAmount && transaction.discountAmount > 0 
            ? [["", "", "Diskon", -transaction.discountAmount]]
            : []),
        ["", "", "Total", transaction.total],
        ["", "", "Metode Bayar", transaction.paymentMethod],
    ];

    const invoiceData = [
        ...invoiceHeader,
        [],
        itemsHeader,
        ...itemsData,
        ...summaryData
    ];

    const ws = XLSX.utils.aoa_to_sheet(invoiceData);

    // --- Styling ---
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 3 } }, // Merge for "FAKTUR" title
    ];

    ws['A1'].s = { font: { bold: true, sz: 16 }, alignment: { horizontal: 'center' } };
    ws['A2'].s = { font: { bold: true }, alignment: { horizontal: 'left' } };
    
    const colWidths = [
      { wch: 30 }, // Column A (Nama Produk)
      { wch: 10 }, // Column B (Qty)
      { wch: 15 }, // Column C (Harga/Labels)
      { wch: 15 }, // Column D (Subtotal/Values)
      { wch: 25 }, // Column E (Nomor Rangka)
      { wch: 25 }, // Column F (Nomor Mesin)
    ];
    ws['!cols'] = colWidths;

    // Right-align currency columns
    const currencyFormat = "#,##0";
    itemsData.forEach((_, rowIndex) => {
        const dataRow = invoiceHeader.length + 2 + rowIndex;
        const cellC = ws[XLSX.utils.encode_cell({c: 2, r: dataRow})];
        const cellD = ws[XLSX.utils.encode_cell({c: 3, r: dataRow})];
        if(cellC) cellC.z = currencyFormat;
        if(cellD) cellD.z = currencyFormat;
    });

    summaryData.slice(1).forEach((_, rowIndex) => {
        const dataRow = invoiceHeader.length + 2 + itemsData.length + rowIndex + 1;
        const cell = ws[XLSX.utils.encode_cell({c: 3, r: dataRow})];
        if (cell && typeof cell.v === 'number') {
            cell.z = currencyFormat;
        }
    });
    
    XLSX.utils.book_append_sheet(wb, ws, "Faktur");
    XLSX.writeFile(wb, `faktur_${transaction.transactionId}.xlsx`);
  };
  
  // A "Print" button that doesn't rely on react-to-print
  const PrintButton = () => (
    <Button type="button" onClick={handlePrint}>
      <Printer className="mr-2 h-4 w-4" />
      Cetak Struk
    </Button>
  );

  const ExcelButton = () => (
    <Button type="button" variant="outline" onClick={handleExportExcel}>
        <Download className="mr-2 h-4 w-4" />
        Unduh Excel
    </Button>
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {}).format(amount);
  }
  
  const renderItemDetails = (item: TransactionItem) => {
    if (item.nomorRangka || item.nomorMesin) {
      return (
        <div className="text-xs text-gray-500 pl-2">
          {item.nomorRangka && <p>No. Rangka: {item.nomorRangka}</p>}
          {item.nomorMesin && <p>No. Mesin: {item.nomorMesin}</p>}
        </div>
      );
    }
    return null;
  }


  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <div ref={receiptRef} className="p-4 print:p-0">
          {/* This is the printable area */}
          <div className="printable-receipt">
            <style type="text/css" media="print">
            {`
              @page { size: 80mm auto; margin: 0; }
              body { margin: 10px; font-family: monospace; font-size: 10pt; }
              .print-only { display: block; }
              .no-print { display: none; }
              h1, h2, h3, p { margin: 0; }
              .text-center { text-align: center; }
              .flex { display: flex; }
              .justify-between { justify-content: space-between; }
              .font-bold { font-weight: bold; }
              .my-4 { margin-top: 1rem; margin-bottom: 1rem; border-bottom: 1px dashed #000; }
              .space-y-2 > * + * { margin-top: 0.5rem; }
            `}
            </style>
            <div className="text-center">
                <h2 className="text-lg font-bold">maxxi pemalang</h2>
                <p className="text-xs">Jl. Jend. Sudirman Timur No.123</p>
                <p className="text-xs">Pemalang, Jawa Tengah</p>
            </div>
            <div className="my-4"></div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span>No:</span>
                <span>{transaction.transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span>Kasir:</span>
                <span>{state.currentUser?.name}</span>
              </div>
              <div className="flex justify-between">
                <span>Tgl:</span>
                <span>
                  {new Date(transaction.createdAt).toLocaleString('id-ID')}
                </span>
              </div>
              {transaction.customerName && (
                <div className="flex justify-between">
                    <span>Pelanggan:</span>
                    <span>{transaction.customerName}</span>
                </div>
              )}
            </div>
            <div className="my-4"></div>
            <div className="space-y-2">
              {transaction.items.map((item) => (
                <div key={item.productId} className="text-xs">
                  <p>{item.name}</p>
                   {renderItemDetails(item)}
                  <div className="flex justify-between">
                    <p>
                      {item.qty.toLocaleString('id-ID')} x{' '}
                      {formatCurrency(item.price)}
                    </p>
                    <p>
                      {formatCurrency(item.subtotal)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="my-4"></div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>Rp {formatCurrency(transaction.subtotal)}</span>
              </div>
              {transaction.discountAmount && transaction.discountAmount > 0 ? (
                <div className="flex justify-between">
                    <span>Diskon:</span>
                    <span>-Rp {formatCurrency(transaction.discountAmount)}</span>
                </div>
              ) : null}
              <div className="flex justify-between font-bold">
                <span>Total:</span>
                <span>
                  Rp {formatCurrency(transaction.total)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Bayar:</span>
                <span>{transaction.paymentMethod}</span>
              </div>
            </div>
            <div className="my-4"></div>
            <p className="text-center text-xs">
              Terima kasih!
            </p>
          </div>
        </div>
        
        {/* The Dialog Header and Footer are part of the non-printable UI */}
        <DialogHeader className="text-center print:hidden -mt-6">
            <DialogTitle className="font-headline text-lg print:text-base">
              Struk Belanja
            </DialogTitle>
            <DialogDescription className="print:hidden">
                Transaksi berhasil.
            </DialogDescription>
        </DialogHeader>

        <DialogFooter className="print:hidden flex-row justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Tutup
          </Button>
          <ExcelButton />
          <PrintButton />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
