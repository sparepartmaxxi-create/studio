'use client';

import {
  createContext,
  useContext,
  useReducer,
  type Dispatch,
  type ReactNode,
  useEffect,
  useState,
} from 'react';
import {
  users as initialUsers,
  products as initialProducts,
  transactions as initialTransactions,
  customers as initialCustomers,
  tasks as initialTasks,
} from '@/lib/data';
import type { Product, Transaction, User, Customer, Task, Installment } from '@/lib/types';
import { useRouter, usePathname } from 'next/navigation';
import { ThemeProvider } from 'next-themes';

interface AppState {
  users: User[];
  customers: Customer[];
  products: Product[];
  transactions: Transaction[];
  tasks: Task[];
  currentUser: User | null;
  logoUrl: string | null;
}

type Action =
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'UPDATE_PRODUCT_STOCK'; payload: { productId: string; newStock: number } }
  | { type: 'SET_CURRENT_USER'; payload: User | null }
  | { type: 'LOGOUT' }
  | { type: 'ADD_PRODUCT'; payload: Product }
  | { type: 'UPDATE_PRODUCT'; payload: Product }
  | { type: 'DELETE_PRODUCT'; payload: string }
  | { type: 'ADD_USER'; payload: User }
  | { type: 'UPDATE_USER'; payload: User }
  | { type: 'DELETE_USER'; payload: string }
  | { type: 'ADD_CUSTOMER'; payload: Customer }
  | { type: 'UPDATE_CUSTOMER'; payload: Customer }
  | { type: 'DELETE_CUSTOMER'; payload: string }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: Task }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'SET_LOGO'; payload: string }
  | { type: 'ADD_INSTALLMENT'; payload: { transactionId: string; amount: number; notes?: string } }
  | { type: 'EDIT_INSTALLMENT'; payload: { transactionId: string; installment: Installment } }
  | { type: 'DELETE_INSTALLMENT'; payload: { transactionId: string; paymentId: string } };


const adminUser = initialUsers.find(u => u.role === 'admin');

const initialState: AppState = {
  users: initialUsers,
  customers: initialCustomers,
  products: initialProducts,
  transactions: initialTransactions,
  tasks: initialTasks,
  currentUser: adminUser || null,
  logoUrl: null,
};

const AppContext = createContext<{
  state: AppState;
  dispatch: Dispatch<Action>;
} | null>(null);

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_TRANSACTION':
      const transaction = action.payload;
      let updatedCustomers = [...state.customers];

      if (transaction.customerId) {
        updatedCustomers = updatedCustomers.map(customer => {
          if (customer.customerId === transaction.customerId) {
            return {
              ...customer,
              totalTransactions: customer.totalTransactions + 1,
              totalSpent: customer.totalSpent + transaction.total,
            };
          }
          return customer;
        });
      }

      return {
        ...state,
        transactions: [transaction, ...state.transactions],
        customers: updatedCustomers,
      };
    case 'UPDATE_PRODUCT_STOCK':
      return {
        ...state,
        products: state.products.map((p) =>
          p.productId === action.payload.productId
            ? { ...p, stock: action.payload.newStock }
            : p
        ),
      };
    case 'SET_CURRENT_USER':
      return { ...state, currentUser: action.payload };
    case 'LOGOUT':
       return { ...state, currentUser: adminUser || null };
    case 'ADD_PRODUCT':
      // Prevent adding duplicate barcodes for spareparts
      if (action.payload.category === 'Sparepart' && state.products.some(p => p.barcode === action.payload.barcode && p.barcode)) {
        return state;
      }
      return { ...state, products: [action.payload, ...state.products] };
    case 'UPDATE_PRODUCT':
      return {
        ...state,
        products: state.products.map((p) =>
          p.productId === action.payload.productId ? action.payload : p
        ),
      };
    case 'DELETE_PRODUCT':
      return {
        ...state,
        products: state.products.filter((p) => p.productId !== action.payload),
      };
    case 'ADD_USER':
        return { ...state, users: [action.payload, ...state.users] };
    case 'UPDATE_USER':
        return {
          ...state,
          users: state.users.map((u) =>
            u.uid === action.payload.uid ? action.payload : u
          ),
        };
    case 'DELETE_USER':
        return {
          ...state,
          users: state.users.filter((u) => u.uid !== action.payload),
        };
    case 'ADD_CUSTOMER':
      return { ...state, customers: [action.payload, ...state.customers] };
    case 'UPDATE_CUSTOMER':
      return {
        ...state,
        customers: state.customers.map((c) =>
          c.customerId === action.payload.customerId ? action.payload : c
        ),
      };
    case 'DELETE_CUSTOMER':
      return {
        ...state,
        customers: state.customers.filter((c) => c.customerId !== action.payload),
      };
    case 'ADD_TASK':
      return { ...state, tasks: [action.payload, ...state.tasks] };
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.taskId === action.payload.taskId ? action.payload : t
        ),
      };
    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.taskId !== action.payload),
      };
    case 'SET_LOGO':
      return { ...state, logoUrl: action.payload };
    case 'ADD_INSTALLMENT': {
      return {
        ...state,
        transactions: state.transactions.map(tx => {
          if (tx.transactionId === action.payload.transactionId) {
            const newInstallment = {
              paymentId: `pay${Date.now()}`,
              amount: action.payload.amount,
              date: new Date().toISOString(),
              notes: action.payload.notes,
            };
            return {
              ...tx,
              installments: [...tx.installments, newInstallment],
            };
          }
          return tx;
        })
      };
    }
    case 'EDIT_INSTALLMENT': {
      return {
        ...state,
        transactions: state.transactions.map(tx => {
          if (tx.transactionId === action.payload.transactionId) {
            return {
              ...tx,
              installments: tx.installments.map(inst => 
                inst.paymentId === action.payload.installment.paymentId ? action.payload.installment : inst
              ),
            };
          }
          return tx;
        })
      };
    }
    case 'DELETE_INSTALLMENT': {
      return {
        ...state,
        transactions: state.transactions.map(tx => {
          if (tx.transactionId === action.payload.transactionId) {
            return {
              ...tx,
              installments: tx.installments.filter(inst => inst.paymentId !== action.payload.paymentId),
            };
          }
          return tx;
        })
      };
    }
    default:
      return state;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Since we are not logging in, just keep the user as is.
    // If you want to re-implement login, you'd handle routing here.
  }, [state.currentUser, router, pathname]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        {children}
      </ThemeProvider>
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

    