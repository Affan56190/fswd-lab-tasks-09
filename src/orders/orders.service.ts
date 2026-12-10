import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { StoreOrder, StoreService } from '../data/store.service';

@Injectable()
export class OrdersService {
  constructor(private readonly store: StoreService) {}

  checkout(input: Partial<StoreOrder>) {
    const required = ['customer', 'address'] as const;
    if (required.some((key) => typeof input[key] !== 'string' || !input[key]!.trim())) {
      throw new BadRequestException('customer and address are required');
    }
    const shippingMethod = input.shippingMethod || 'standard';
    const paymentMethod = input.paymentMethod || 'cod';
    if (!['standard', 'express'].includes(shippingMethod) || !['cod', 'card'].includes(paymentMethod)) {
      throw new BadRequestException('unsupported shipping or payment method');
    }
    if (!this.store.cart.length) throw new ConflictException('Cart is empty');
    const items = this.store.cart.map((entry) => {
      const product = this.store.products.find((p) => p.id === entry.productId);
      if (!product || entry.qty > product.stock) throw new ConflictException('Cart contains an item with insufficient stock');
      return { productId: product.id, name: product.name, unitPrice: product.price, qty: entry.qty };
    });
    const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    const discount = input.promoCode?.toUpperCase() === 'FSWD10' ? Number((subtotal * 0.1).toFixed(2)) : 0;
    const shipping = shippingMethod === 'express' ? 350 : 150;
    const order: StoreOrder = {
      id: this.store.nextOrderId++,
      customer: input.customer!.trim(),
      address: input.address!.trim(),
      shippingMethod,
      paymentMethod,
      subtotal,
      discount,
      shipping,
      total: subtotal - discount + shipping,
      status: 'pending',
      items,
      createdAt: new Date().toISOString(),
    };
    for (const item of items) {
      const product = this.store.products.find((p) => p.id === item.productId)!;
      product.stock -= item.qty;
    }
    this.store.orders.push(order);
    this.store.cart = [];
    return order;
  }

  list() { return { data: this.store.orders.slice().reverse() }; }

  get(id: number) {
    const order = this.store.orders.find((entry) => entry.id === id);
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  cancel(id: number) {
    const order = this.get(id);
    if (order.status !== 'pending') throw new ConflictException('Only pending orders can be cancelled');
    for (const item of order.items) {
      const product = this.store.products.find((p) => p.id === item.productId);
      if (product) product.stock += item.qty;
    }
    order.status = 'cancelled';
    return order;
  }
}
