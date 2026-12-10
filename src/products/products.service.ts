import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Product, StoreService } from '../data/store.service';

@Injectable()
export class ProductsService {
  constructor(private readonly store: StoreService) {}

  list(query: Record<string, string | undefined>) {
    let rows = this.store.products.slice();
    if (query.q) {
      const q = query.q.toLowerCase();
      rows = rows.filter((p) => `${p.name} ${p.description}`.toLowerCase().includes(q));
    }
    if (query.category) rows = rows.filter((p) => p.category.toLowerCase() === query.category!.toLowerCase());
    if (query.minPrice !== undefined) rows = rows.filter((p) => p.price >= this.number(query.minPrice, 'minPrice'));
    if (query.maxPrice !== undefined) rows = rows.filter((p) => p.price <= this.number(query.maxPrice, 'maxPrice'));
    if (query.inStock === 'true') rows = rows.filter((p) => p.stock > 0);
    const sorters: Record<string, (a: Product, b: Product) => number> = {
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      'name-asc': (a, b) => a.name.localeCompare(b.name),
      newest: (a, b) => b.id - a.id,
    };
    if (query.sort && sorters[query.sort]) rows.sort(sorters[query.sort]);
    return { data: rows.map((p) => this.withRating(p)), count: rows.length };
  }

  categories() {
    return { data: [...new Set(this.store.products.map((p) => p.category))].sort() };
  }

  get(id: number) {
    const product = this.store.products.find((p) => p.id === id);
    if (!product) throw new NotFoundException('Product not found');
    return this.withRating(product);
  }

  create(input: Partial<Product>) {
    this.validate(input);
    const row: Product = {
      id: this.store.nextProductId++,
      name: input.name!.trim(),
      category: input.category!.trim(),
      description: input.description!.trim(),
      price: Number(input.price),
      stock: Number(input.stock),
      icon: input.icon || 'bi-box',
      badge: input.badge || null,
    };
    this.store.products.push(row);
    return this.withRating(row);
  }

  update(id: number, patch: Partial<Product>) {
    const product = this.store.products.find((p) => p.id === id);
    if (!product) throw new NotFoundException('Product not found');
    const candidate = { ...product, ...patch };
    this.validate(candidate);
    Object.assign(product, candidate, {
      name: candidate.name.trim(),
      category: candidate.category.trim(),
      description: candidate.description.trim(),
      price: Number(candidate.price),
      stock: Number(candidate.stock),
    });
    return this.withRating(product);
  }

  delete(id: number) {
    const index = this.store.products.findIndex((p) => p.id === id);
    if (index < 0) throw new NotFoundException('Product not found');
    this.store.products.splice(index, 1);
    this.store.reviews = this.store.reviews.filter((r) => r.productId !== id);
    this.store.cart = this.store.cart.filter((item) => item.productId !== id);
    return { message: 'Product deleted' };
  }

  private validate(product: Partial<Product>) {
    const errors: string[] = [];
    for (const key of ['name', 'category', 'description'] as const) {
      if (typeof product[key] !== 'string' || !product[key]!.trim()) errors.push(`${key} is required`);
    }
    if (!Number.isFinite(Number(product.price)) || Number(product.price) < 0) errors.push('price must be non-negative');
    if (!Number.isInteger(Number(product.stock)) || Number(product.stock) < 0) errors.push('stock must be a non-negative integer');
    if (errors.length) throw new BadRequestException(errors);
  }

  private number(value: string | undefined, field: string) {
    const number = Number(value);
    if (!Number.isFinite(number) || number < 0) throw new BadRequestException(`${field} must be a non-negative number`);
    return number;
  }

  private withRating(product: Product) {
    const reviews = this.store.reviews.filter((r) => r.productId === product.id);
    const averageRating = reviews.length ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(2)) : 0;
    return { ...product, averageRating, reviewCount: reviews.length };
  }
}
