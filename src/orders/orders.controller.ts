import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { CheckoutDto } from '../common/dto';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  list() { return this.orders.list(); }

  @Get(':id')
  get(@Param('id', ParseIntPipe) id: number) { return { data: this.orders.get(id) }; }

  @Post()
  checkout(@Body() body: CheckoutDto) { return { data: this.orders.checkout(body) }; }

  @Post(':id/cancel')
  cancel(@Param('id', ParseIntPipe) id: number) { return { data: this.orders.cancel(id) }; }
}
