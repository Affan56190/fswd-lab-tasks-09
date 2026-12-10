import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common';
import { AddCartItemDto, UpdateCartItemDto } from '../common/dto';
import { CartService } from './cart.service';

@Controller('cart')
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Get()
  get(@Query() query: Record<string, string | undefined>) { return { data: this.cart.get(query) }; }

  @Post()
  add(@Body() body: AddCartItemDto) { return { data: this.cart.add(body) }; }

  @Put(':productId')
  set(@Param('productId', ParseIntPipe) productId: number, @Body() body: UpdateCartItemDto) {
    return { data: this.cart.setQuantity(productId, Number(body.qty)) };
  }

  @Delete(':productId')
  remove(@Param('productId', ParseIntPipe) productId: number) { return { data: this.cart.remove(productId) }; }

  @Delete()
  clear() { return { data: this.cart.clear() }; }
}
