"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import type { Product } from "../../data/products";

const CART_KEY = "AK CARDS_cart_v2";

export interface CartLine {
  product: Product;
  qty: number;
  lineTotal: number;
}

interface StoredLine {
  product: Product;
  qty: number;
}

interface CartContextValue {
  lines: CartLine[];
  itemCount: number;
  subtotal: number;
  ready: boolean;
  addToCart: (id: number, qty?: number, product?: Product) => void;
  removeFromCart: (id: number) => void;
  updateQty: (id: number, qty: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function readCart(): StoredLine[] {
  try {
    return JSON.parse(
      window.localStorage.getItem(CART_KEY) ?? "[]"
    ) as StoredLine[];
  } catch {
    return [];
  }
}

function getCustomPrice(product: Product, quantity: number) {
  if (!product.custom_prices?.length) {
    return product.price;
  }

  const tiers = [...product.custom_prices].sort(
    (a, b) => a.qty - b.qty
  );

  const tier = tiers.find((item) => quantity <= item.qty);

  return tier?.price ?? tiers[tiers.length - 1].price;
}

function getLineTotal(product: Product, qty: number) {
  if (product.pricing_type === "customized") {
    return getCustomPrice(product, qty);
  }

  return product.price * qty;
}

function normalizeQty(product: Product, qty: number) {
  const minimum = Math.max(100, product.minQty);
  const normalized = Math.floor(qty / 100) * 100;

  return Math.max(minimum, normalized);
}

export function CartProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [cart, setCart] = useState<StoredLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setCart(readCart());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      window.localStorage.setItem(
        CART_KEY,
        JSON.stringify(cart)
      );
    }
  }, [cart, ready]);

  const addToCart = useCallback(
    (id: number, qty = 100, product?: Product) => {
      setCart((current) => {
        const existing = current.find(
          (line) => line.product.id === id
        );

        if (existing) {
          const newQty = normalizeQty(
            existing.product,
            existing.qty + qty
          );

          return current.map((line) =>
            line.product.id === id
              ? {
                  ...line,
                  qty: newQty,
                }
              : line
          );
        }

        if (!product) {
          console.error(
            "Cannot add product to cart: product data is missing."
          );
          return current;
        }

        const normalizedQty = normalizeQty(product, qty);

        return [
          ...current,
          {
            product,
            qty: normalizedQty,
          },
        ];
      });
    },
    []
  );

  const removeFromCart = useCallback((id: number) => {
    setCart((current) =>
      current.filter((line) => line.product.id !== id)
    );
  }, []);

  const updateQty = useCallback(
    (id: number, qty: number) => {
      setCart((current) =>
        current.map((line) => {
          if (line.product.id !== id) {
            return line;
          }

          return {
            ...line,
            qty: normalizeQty(line.product, qty),
          };
        })
      );
    },
    []
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const value = useMemo(() => {
    const lines: CartLine[] = cart.map((line) => ({
      product: line.product,
      qty: line.qty,
      lineTotal: getLineTotal(line.product, line.qty),
    }));

    return {
      lines,
      itemCount: lines.length,
      subtotal: lines.reduce(
        (sum, line) => sum + line.lineTotal,
        0
      ),
      ready,
      addToCart,
      removeFromCart,
      updateQty,
      clearCart,
    };
  }, [
    cart,
    ready,
    addToCart,
    removeFromCart,
    updateQty,
    clearCart,
  ]);

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const value = useContext(CartContext);

  if (!value) {
    throw new Error(
      "useCart must be used within CartProvider"
    );
  }

  return value;
}