import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Review, StoreService } from '../data/store.service';

@Injectable()
export class ReviewsService {
  constructor(private readonly store: StoreService) {}

  list(productId: number) {
    this.ensureProduct(productId);
    return { data: this.store.reviews.filter((review) => review.productId === productId).slice().reverse() };
  }

  create(productId: number, input: Partial<Review>) {
    this.ensureProduct(productId);
    const rating = Number(input.rating);
    const text = typeof input.text === 'string' ? input.text.trim() : '';
    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || text.length < 3) {
      throw new BadRequestException('rating must be 1-5 and text must contain at least 3 characters');
    }
    const review: Review = {
      id: this.store.nextReviewId++,
      productId,
      customer: typeof input.customer === 'string' && input.customer.trim() ? input.customer.trim() : 'Guest',
      rating,
      text,
      createdAt: new Date().toISOString(),
    };
    this.store.reviews.push(review);
    return review;
  }

  private ensureProduct(id: number) {
    if (!this.store.products.some((p) => p.id === id)) throw new NotFoundException('Product not found');
  }
}
