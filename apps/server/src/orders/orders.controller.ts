import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import {
  CreateOrderDto,
  ListOrderQueryDto,
  UpdateOrderStatusDto,
} from './dto/order.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import {
  AuthUser,
  CurrentUser,
} from '../auth/decorators/current-user.decorator';

/** 顾客端订单 */
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private svc: OrdersService) {}

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateOrderDto) {
    return this.svc.create(user.userId, dto);
  }

  @Get()
  list(@CurrentUser() user: AuthUser, @Query() q: ListOrderQueryDto) {
    return this.svc.listForUser(user.userId, q);
  }

  @Get(':id')
  get(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.svc.getForUser(user.userId, id);
  }

  /** MVP 模拟支付 */
  @Post(':id/pay')
  pay(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.svc.mockPay(user.userId, id);
  }

  @Post(':id/cancel')
  cancel(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.svc.cancel(user.userId, id);
  }
}

/** 商家端订单 */
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('admin/orders')
export class AdminOrdersController {
  constructor(private svc: OrdersService) {}

  @Get()
  list(@Query() q: ListOrderQueryDto) {
    return this.svc.listAll(q);
  }

  @Get('stats')
  stats(@Query('range') range: 'day' | 'week' | 'month' = 'day') {
    return this.svc.stats(range);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.svc.getAny(id);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.svc.updateStatus(id, dto.status);
  }
}
