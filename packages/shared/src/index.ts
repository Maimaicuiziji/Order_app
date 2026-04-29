// 统一 API 返回格式
export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

export const API_OK = 0;

// 订单状态机
export enum OrderStatus {
  PendingPayment = 'PENDING_PAYMENT',
  Preparing = 'PREPARING',
  Ready = 'READY',
  Delivering = 'DELIVERING',
  Completed = 'COMPLETED',
  Cancelled = 'CANCELLED',
}

export enum FulfillmentType {
  PickUp = 'PICK_UP',
  Delivery = 'DELIVERY',
}

// 核心业务实体（与 Prisma 模型保持字段一致；Phase 2 会真正生成）
export interface Category {
  id: string;
  name: string;
  sort: number;
}

export interface SpecOption {
  label: string;          // 例：免辣 / 微辣 / 中辣 / 重辣
  priceDelta?: number;    // 价格联动
}

export interface SpecGroup {
  name: string;           // 例：辣度
  required?: boolean;
  multi?: boolean;        // 是否多选
  options: SpecOption[];
}

export interface Product {
  id: string;
  categoryId: string;
  name: string;
  description?: string;
  images: string[];
  price: number;          // 单位：分
  sales: number;
  active: boolean;
  specs: SpecGroup[];
}

export interface OrderItem {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  spec: Record<string, string[]>; // groupName -> selected option labels
  subtotal: number;
}

export interface Order {
  id: string;
  userId: string;
  status: OrderStatus;
  fulfillment: FulfillmentType;
  items: OrderItem[];
  total: number;
  remark?: string;
  createdAt: string;
}
