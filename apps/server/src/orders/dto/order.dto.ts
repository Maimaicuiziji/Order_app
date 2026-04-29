import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class OrderItemInputDto {
  @IsString()
  productId!: string;

  @IsInt()
  @Min(1)
  quantity!: number;

  /** 规格选择：{ "辣度": ["微辣"], "忌口": ["去蒜","去姜丝"] } */
  @IsOptional()
  @IsObject()
  spec?: Record<string, string[]>;
}

export class CreateOrderDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => OrderItemInputDto)
  items!: OrderItemInputDto[];

  @IsIn(['PICK_UP', 'DELIVERY'])
  fulfillment!: 'PICK_UP' | 'DELIVERY';

  @IsOptional()
  @IsString()
  remark?: string;

  /** 配送地址快照（DELIVERY 时必填，前端校验） */
  @IsOptional()
  @IsObject()
  address?: Record<string, unknown>;
}

export const ORDER_STATUSES = [
  'PENDING_PAYMENT',
  'PREPARING',
  'READY',
  'DELIVERING',
  'COMPLETED',
  'CANCELLED',
] as const;
export type OrderStatusValue = (typeof ORDER_STATUSES)[number];

export class UpdateOrderStatusDto {
  @IsIn(ORDER_STATUSES as unknown as string[])
  status!: OrderStatusValue;
}

export class ListOrderQueryDto {
  @IsOptional()
  @IsIn(ORDER_STATUSES as unknown as string[])
  status?: OrderStatusValue;

  @IsOptional() @IsString() page?: string;
  @IsOptional() @IsString() pageSize?: string;
  @IsOptional() @IsString() from?: string; // ISO date
  @IsOptional() @IsString() to?: string;
}
