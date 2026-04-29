export const ORDER_STATUS_LABEL: Record<string, string> = {
  PENDING_PAYMENT: '待支付',
  PREPARING: '制作中',
  READY: '待取餐',
  DELIVERING: '配送中',
  COMPLETED: '已完成',
  CANCELLED: '已取消',
};

export const ORDER_STATUS_COLOR: Record<string, string> = {
  PENDING_PAYMENT: '#b8460e',
  PREPARING: '#d97706',
  READY: '#15803d',
  DELIVERING: '#0369a1',
  COMPLETED: '#737373',
  CANCELLED: '#a3a3a3',
};

export function formatTime(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getMonth() + 1}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
