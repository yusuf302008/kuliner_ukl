export type Role = 'ADMIN' | 'CUSTOMER';
export type OrderStatus = 'PENDING' | 'PROCESSING' | 'DONE' | 'CANCELLED';
export type PaymentStatus = 'UNPAID' | 'PAID';
export type PaymentMethod = 'CASH' | 'TRANSFER';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  createdAt: string;
}

export interface Menu {
  id: number;
  categoryId: number;
  name: string;
  description?: string;
  price: number;
  image?: string;
  stock: number;
  isAvailable: boolean;
  createdAt: string;
  category: Category;
}

export interface OrderItem {
  id: number;
  orderId: number;
  menuId: number;
  quantity: number;
  price: number;
  subtotal: number;
  menu: Menu;
}

export interface Order {
  id: number;
  userId: number;
  totalPrice: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  user?: User;
  orderItems: OrderItem[];
  payment?: Payment;
}

export interface Payment {
  id: number;
  orderId: number;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  paidAt?: string;
}

export interface CartItem {
  menu: Menu;
  quantity: number;
}

export interface CreateOrderPayload {
  items: { menuId: number; quantity: number }[];
}

export interface CreatePaymentPayload {
  method: PaymentMethod;
}

export interface CreateMenuPayload {
  categoryId: number;
  name: string;
  description?: string;
  price: number;
  image?: string;
  stock: number;
}

export interface CreateCategoryPayload {
  name: string;
  description?: string;
}
