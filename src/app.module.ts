import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { StoreModule } from './data/store.module';
import { ProductsModule } from './products/products.module';
import { ReviewsModule } from './reviews/reviews.module';
import { CartModule } from './cart/cart.module';
import { OrdersModule } from './orders/orders.module';
import { FlowMiddleware } from './common/flow.middleware';
import { TimingInterceptor } from './common/timing.interceptor';
import { RequestValidationPipe } from './common/request-validation.pipe';
import { AllExceptionsFilter } from './common/all-exceptions.filter';

@Module({
  imports: [StoreModule, ProductsModule, ReviewsModule, CartModule, OrdersModule],
  providers: [
    { provide: APP_INTERCEPTOR, useClass: TimingInterceptor },
    { provide: APP_PIPE, useClass: RequestValidationPipe },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(FlowMiddleware).forRoutes('*');
  }
}
