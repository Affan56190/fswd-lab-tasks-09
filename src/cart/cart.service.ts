import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CartItem, StoreService } from '../data/store.service';

@Injectable()
export class CartService {
  constructor(private readonly store: StoreService) {}

  get(query: Record<string, string | undefined> = {}) {
    const items = this.store.cart.map((entry) => {
      const product = this.store.products.find((p) => p.id === entry.productId);
      return product ? { productId: product.id, name: product.name, price: product.price, stock: product.stock, qty: entry.qty } : undefined;
    }).filter((item): item is NonNullable<typeof item> => Boolean(item));
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const discount = query.promo?.toUpperCase() === 'FSWD10' ? Number((subtotal * 0.1).toFixed(2)) : 0;
    const shipping = items.length ? (query.shipping === 'express' ? 350 : 150) : 0;
    return { items, subtotal, discount, shipping, total: subtotal - discount + shipping };
  }

  add(input: { productId?: number; qty?: number }) {
    const productId = Number(input.productId);
    const qty = input.qty === undefined ? 1 : Number(input.qty);
    const product = this.store.products.find((p) => p.id === productId);
    if (!product) throw new NotFoundException('Product not found');
    if (!Number.isInteger(qty) || qty < 1) throw new BadRequestException('qty must be a positive integer');
    const existing = this.store.cart.find((item) => item.productId === productId);
    if ((existing?.qty || 0) + qty > product.stock) throw new ConflictException('Requested quantity exceeds available stock');
    if (existing) existing.qty += qty;
    else this.store.cart.push({ productId, qty });
    return this.get();
  }

  setQuantity(productId: number, qty: number) {
    const item = this.store.cart.find((entry) => entry.productId === productId);
    if (!item) throw new NotFoundException('Cart item not found');
    const product = this.store.products.find((p) => p.id === productId);
    if (!Number.isInteger(qty) || qty < 1) throw new BadRequestException('qty must be a positive integer');
    if (!product || qty > product.stock) throw new ConflictException('Requested quantity exceeds available stock');
    item.qty = qty;
    return this.get();
  }

  remove(productId: number) {
    const before = this.store.cart.length;
    this.store.cart = this.store.cart.filter((item) => item.productId !== productId);
    if (before === this.store.cart.length) throw new NotFoundException('Cart item not found');
    return this.get();
  }

  clear() {
    this.store.cart = [];
    return this.get();
  }
}
