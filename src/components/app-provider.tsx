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
} from '@/lib/data';
import type { Product, Transaction, User } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { ThemeProvider } from 'next-themes';

interface AppState {
  users: User[];
  products: Product[];
  transactions: Transaction[];
  currentUser: User | null;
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
  | { type: 'DELETE_USER'; payload: string };


const initialState: AppState = {
  users: initialUsers,
  products: initialProducts,
  transactions: initialTransactions,
  currentUser: null,
};

const AppContext = createContext<{
  state: AppState;
  dispatch: Dispatch<Action>;
} | null>(null);

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_TRANSACTION':
      return {
        ...state,
        transactions: [action.payload, ...state.transactions],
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
      if (action.payload) {
        localStorage.setItem('currentUser', JSON.stringify(action.payload));
      } else {
        localStorage.removeItem('currentUser');
      }
      return { ...state, currentUser: action.payload };
    case 'LOGOUT':
      localStorage.removeItem('currentUser');
      return { ...state, currentUser: null };
    case 'ADD_PRODUCT':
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
    default:
      return state;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [isInitialized, setIsInitialized] = useState(false);
  const router = useRouter();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('currentUser');
      if (storedUser) {
        const user: User = JSON.parse(storedUser);
        dispatch({ type: 'SET_CURRENT_USER', payload: user });
      }
    } catch (error) {
      console.error('Failed to parse user from localStorage', error);
      localStorage.removeItem('currentUser');
    }
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (isInitialized) {
      if (state.currentUser) {
        const path =
          state.currentUser.role === 'admin'
            ? '/admin/dashboard'
            : '/kasir/dashboard';
        if(window.location.pathname === '/'){
          router.push(path);
        }
      } else {
        if(window.location.pathname !== '/'){
           router.push('/');
        }
      }
    }
  }, [state.currentUser, isInitialized, router]);

  if (!isInitialized) {
    return null; 
  }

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
