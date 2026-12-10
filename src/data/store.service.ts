import { Injectable } from '@nestjs/common';

export interface Product {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  stock: number;
  icon: string;
  badge: string | null;
}

export interface Review {
  id: number;
  productId: number;
  customer: string;
  rating: number;
  text: string;
  createdAt: string;
}

export interface CartItem {
  productId: number;
  qty: number;
}

export interface OrderItem {
  productId: number;
  name: string;
  unitPrice: number;
  qty: number;
}

export interface StoreOrder {
  id: number;
  customer: string;
  address: string;
  shippingMethod: 'standard' | 'express';
  paymentMethod: 'cod' | 'card';
  promoCode?: string | null;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  items: OrderItem[];
  createdAt: string;
}

@Injectable()
export class StoreService {
  products: Product[] = [
    { id: 1, name: 'KeyPro Mechanical Keyboard', category: 'Accessories', description: 'Compact mechanical keyboard with tactile switches.', price: 12499, stock: 18, icon: 'bi-keyboard', badge: 'Popular' },
    { id: 2, name: 'ClearSound Studio Headphones', category: 'Audio', description: 'Closed-back headphones for focused listening.', price: 8999, stock: 24, icon: 'bi-headphones', badge: null },
    { id: 3, name: 'Pulse Wireless Mouse', category: 'Accessories', description: 'Rechargeable mouse with adjustable sensitivity.', price: 4599, stock: 30, icon: 'bi-mouse', badge: 'New' },
    { id: 4, name: 'Echo Bluetooth Speaker', category: 'Audio', description: 'Portable speaker with balanced stereo sound.', price: 6999, stock: 12, icon: 'bi-speaker', badge: null },
    { id: 5, name: 'ViewPoint QHD Monitor', category: 'Displays', description: '27-inch display with a height-adjustable stand.', price: 58999, stock: 8, icon: 'bi-display', badge: 'Sale' },
    { id: 6, name: 'Focus HD Webcam', category: 'Cameras', description: 'Full HD webcam with dual microphones.', price: 7499, stock: 14, icon: 'bi-camera-video', badge: null },
    { id: 7, name: 'Swift USB-C Charger', category: 'Accessories', description: 'Compact 65W charger with two USB-C ports.', price: 5299, stock: 20, icon: 'bi-lightning-charge', badge: null },
    { id: 8, name: 'SoundFlow Wireless Earbuds', category: 'Audio', description: 'Wireless earbuds with a pocket charging case.', price: 9999, stock: 16, icon: 'bi-earbuds', badge: 'Popular' },
  ];
  reviews: Review[] = [];
  cart: CartItem[] = [];
  orders: StoreOrder[] = [];
  nextProductId = 9;
  nextReviewId = 1;
  nextOrderId = 1;
  reset() {
    this.reviews = [];
    this.cart = [];
    this.orders = [];
    this.nextReviewId = 1;
    this.nextOrderId = 1;
  }
}
