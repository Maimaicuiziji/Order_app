// 后端价格单位为分，前端展示为元
export function fen2yuan(fen: number): string {
  return (fen / 100).toFixed(2);
}

export function yuan(fen: number): string {
  return `¥${fen2yuan(fen)}`;
}
