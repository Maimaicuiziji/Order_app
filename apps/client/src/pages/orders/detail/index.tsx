import { useEffect, useState } from 'react';
import { View, Text } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { apiOrders } from '@/services/api';
import { yuan } from '@/utils/price';
import { ORDER_STATUS_COLOR, ORDER_STATUS_LABEL, formatTime } from '@/utils/order';
import './index.css';

export default function OrderDetail() {
  const router = useRouter();
  const id = router.params.id as string;
  const [order, setOrder] = useState<any>(null);

  const load = async () => {
    const o = await apiOrders.get(id);
    setOrder(o);
  };

  useEffect(() => { if (id) load(); /* eslint-disable-next-line */ }, [id]);

  if (!order) return <View className="loading"><Text>加载中…</Text></View>;

  const isDelivery = order.fulfillment === 'DELIVERY';

  const onPay = async () => {
    await apiOrders.pay(order.id);
    Taro.showToast({ title: '支付成功', icon: 'success' });
    load();
  };
  const onCancel = async () => {
    const res = await Taro.showModal({ title: '提示', content: '确认取消订单？' });
    if (!res.confirm) return;
    await apiOrders.cancel(order.id);
    load();
  };

  return (
    <View className="od-page">
      <View
        className="od-status"
        style={{ background: ORDER_STATUS_COLOR[order.status] }}
      >
        <Text className="od-status-text">{ORDER_STATUS_LABEL[order.status]}</Text>
      </View>

      <View className="od-section">
        <Text className="od-section-title">取餐方式</Text>
        <Text className="od-line">
          {isDelivery ? '外卖配送' : '到店自取'}
        </Text>
        {isDelivery && order.address && (
          <View className="od-address">
            <Text>{order.address.contact} · {order.address.phone}</Text>
            <Text>{order.address.address}</Text>
          </View>
        )}
      </View>

      <View className="od-section">
        <Text className="od-section-title">商品</Text>
        {order.items.map((it: any) => (
          <View className="od-item" key={it.id}>
            <View className="od-item-main">
              <Text className="od-item-name">{it.name}</Text>
              {!!Object.keys(it.spec ?? {}).length && (
                <Text className="od-item-spec">
                  {Object.values(it.spec).flat().join(' / ')}
                </Text>
              )}
            </View>
            <Text className="od-item-qty">×{it.quantity}</Text>
            <Text className="od-item-price">{yuan(it.subtotal)}</Text>
          </View>
        ))}
        <View className="od-total-row">
          <Text>合计</Text>
          <Text className="od-total-val">{yuan(order.total)}</Text>
        </View>
      </View>

      {!!order.remark && (
        <View className="od-section">
          <Text className="od-section-title">备注</Text>
          <Text className="od-line">{order.remark}</Text>
        </View>
      )}

      <View className="od-section">
        <Text className="od-section-title">订单信息</Text>
        <Text className="od-line">订单号：{order.id}</Text>
        <Text className="od-line">下单时间：{formatTime(order.createdAt)}</Text>
        {!!order.paidAt && (
          <Text className="od-line">支付时间：{formatTime(order.paidAt)}</Text>
        )}
      </View>

      {order.status === 'PENDING_PAYMENT' && (
        <View className="od-actions">
          <View className="od-btn od-btn-secondary" onClick={onCancel}>
            <Text>取消订单</Text>
          </View>
          <View className="od-btn od-btn-primary" onClick={onPay}>
            <Text>立即支付</Text>
          </View>
        </View>
      )}
    </View>
  );
}
