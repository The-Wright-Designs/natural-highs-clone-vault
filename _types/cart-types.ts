export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface CartContextType {
  items: CartItem[];
  addToCart: (item: Omit<CartItem, 'quantity'>, quantity: number) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  updatePrices: (prices: Record<string, number>) => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  showEmailSubmitted: boolean;
  setShowEmailSubmitted: (value: boolean) => void;
}