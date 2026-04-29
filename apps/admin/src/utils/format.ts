import dayjs from 'dayjs';

export const yuan = (fen: number) => `¥${(fen / 100).toFixed(2)}`;
export const fen = (yuanVal: number) => Math.round(yuanVal * 100);

export const fmtTime = (iso?: string) =>
  iso ? dayjs(iso).format('YYYY-MM-DD HH:mm') : '-';

export const ORDER_STATUS_LABEL: Record<string, string> = {
  PENDING_PAYMENT: '待支付',
  PREPARING: '制作中',
  READY: '待取餐',
  DELIVERING: '配送中',
  COMPLETED: '已完成',
  CANCELLED: '已取消',
};

export const ORDER_STATUS_COLOR: Record<string, string> = {
  PENDING_PAYMENT: 'orange',
  PREPARING: 'gold',
  READY: 'green',
  DELIVERING: 'blue',
  COMPLETED: 'default',
  CANCELLED: 'red',
};

/** 状态机：根据当前订单状态返回允许的下一态 */
export function nextStatuses(status: string): string[] {
  const map: Record<string, string[]> = {
    PENDING_PAYMENT: ['PREPARING', 'CANCELLED'],
    PREPARING: ['READY', 'DELIVERING', 'CANCELLED'],
    READY: ['COMPLETED'],
    DELIVERING: ['COMPLETED'],
  };
  return map[status] ?? [];
}
