import { useEffect, useState } from 'react';
import { View, Text } from '@tarojs/components';
import Taro, { useDidShow, usePullDownRefresh } from '@tarojs/taro';
import { apiOrders } from '@/services/api';
import { ORDER_STATUS_COLOR, ORDER_STATUS_LABEL, formatTime } from '@/utils/order';
import { yuan } from '@/utils/price';
import { ensureLogin, useAuth } from '@/stores/auth';
import Empty from '@/components/Empty';
import './index.css';

const FILTERS: Array<{ key?: string; label: string }> = [
  { label: '全部' },
  { key: 'PENDING_PAYMENT', label: '待支付' },
  { key: 'PREPARING', label: '制作中' },
  { key: 'COMPLETED', label: '已完成' },
];

export default function OrderList() {
  const [filter, setFilter] = useState<string | undefined>(undefined);
  const [orders, setOrders] = useState<any[]>([]);
  const token = useAuth((s) => s.token);

  const load = async () => {
    if (!ensureLogin()) return;
    const r = await apiOrders.list(filter);
    setOrders(r.items);
  };

  useEffect(() => { if (token) load(); /* eslint-disable-next-line */ }, [filter, token]);
  useDidShow(() => { if (token) load(); });
  usePullDownRefresh(async () => {
    await load();
    Taro.stopPullDownRefresh();
  });

  return (
    <View className="orders-page">
      <View className="filter-row">
        {FILTERS.map((f) => (
          <Text
            key={f.label}
            className={`filter-item ${filter === f.key ? 'active' : ''}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </Text>
        ))}
      </View>

      {orders.length === 0 ? (
        <Empty text="暂无订单" />
      ) : (
        <View className="order-list">
          {orders.map((o) => (
            <View
              key={o.id}
              className="order-card"
              onClick={() =>
                Taro.navigateTo({ url: `/pages/orders/detail/index?id=${o.id}` })
              }
            >
              <View className="order-card-head">
                <Text className="order-card-time">{formatTime(o.createdAt)}</Text>
                <Text
                  className="order-card-status"
                  style={{ color: ORDER_STATUS_COLOR[o.status] }}
                >
                  {ORDER_STATUS_LABEL[o.status]}
                </Text>
              </View>
              <View className="order-card-items">
                {o.items.slice(0, 3).map((it: any) => (
                  <Text key={it.id} className="order-card-item">
                    {it.name} ×{it.quantity}
                  </Text>
                ))}
                {o.items.length > 3 && (
                  <Text className="order-card-item">等 {o.items.length} 项</Text>
                )}
              </View>
              <View className="order-card-foot">
                <Text className="order-card-fulfillment">
                  {o.fulfillment === 'PICK_UP' ? '到店自取' : '外卖配送'}
                </Text>
                <Text className="order-card-total">{yuan(o.total)}</Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
