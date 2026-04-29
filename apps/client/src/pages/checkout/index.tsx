import { useEffect, useState } from 'react';
import { View, Text, Textarea, Input } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useCart, cartTotal } from '@/stores/cart';
import { apiOrders, apiStore } from '@/services/api';
import { yuan } from '@/utils/price';
import './index.css';

type Fulfillment = 'PICK_UP' | 'DELIVERY';

export default function Checkout() {
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);

  const [store, setStore] = useState<any>(null);
  const [fulfillment, setFulfillment] = useState<Fulfillment>('PICK_UP');
  const [remark, setRemark] = useState('');
  const [contact, setContact] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const total = cartTotal(items);

  useEffect(() => {
    apiStore.get().then(setStore);
  }, []);

  const submit = async () => {
    if (items.length === 0) {
      Taro.showToast({ title: '购物车为空', icon: 'none' });
      return;
    }
    if (fulfillment === 'DELIVERY' && (!contact || !phone || !address)) {
      Taro.showToast({ title: '请填写完整配送信息', icon: 'none' });
      return;
    }
    setSubmitting(true);
    try {
      const order = await apiOrders.create({
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          spec: i.spec,
        })),
        fulfillment,
        remark: remark || undefined,
        address:
          fulfillment === 'DELIVERY'
            ? { contact, phone, address }
            : undefined,
      });
      // MVP：立即模拟支付
      await apiOrders.pay(order.id);
      clear();
      Taro.redirectTo({
        url: `/pages/orders/detail/index?id=${order.id}`,
      });
    } catch {
      /* request util toasted */
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View className="checkout-page">
      {/* 取餐方式 */}
      <View className="ck-section">
        <Text className="ck-section-title">取餐方式</Text>
        <View className="ck-tabs">
          <View
            className={`ck-tab ${fulfillment === 'PICK_UP' ? 'active' : ''} ${
              !store?.pickupOn ? 'disabled' : ''
            }`}
            onClick={() => store?.pickupOn !== false && setFulfillment('PICK_UP')}
          >
            <Text>到店自取</Text>
          </View>
          <View
            className={`ck-tab ${fulfillment === 'DELIVERY' ? 'active' : ''} ${
              !store?.deliveryOn ? 'disabled' : ''
            }`}
            onClick={() => store?.deliveryOn !== false && setFulfillment('DELIVERY')}
          >
            <Text>外卖配送</Text>
          </View>
        </View>
      </View>

      {/* 配送地址 */}
      {fulfillment === 'DELIVERY' && (
        <View className="ck-section">
          <Text className="ck-section-title">配送地址</Text>
          <Input
            className="ck-input"
            placeholder="联系人姓名"
            value={contact}
            onInput={(e) => setContact(e.detail.value)}
          />
          <Input
            className="ck-input"
            placeholder="联系电话"
            type="number"
            maxlength={11}
            value={phone}
            onInput={(e) => setPhone(e.detail.value)}
          />
          <Input
            className="ck-input"
            placeholder="详细地址"
            value={address}
            onInput={(e) => setAddress(e.detail.value)}
          />
        </View>
      )}

      {/* 商品清单 */}
      <View className="ck-section">
        <Text className="ck-section-title">商品 ({items.length})</Text>
        {items.map((it) => (
          <View key={it.lineId} className="ck-line">
            <View className="ck-line-main">
              <Text className="ck-line-name">{it.name}</Text>
              {!!Object.keys(it.spec).length && (
                <Text className="ck-line-spec">
                  {Object.values(it.spec).flat().join(' / ')}
                </Text>
              )}
            </View>
            <Text className="ck-line-qty">×{it.quantity}</Text>
            <Text className="ck-line-price">{yuan(it.unitPrice * it.quantity)}</Text>
          </View>
        ))}
      </View>

      {/* 备注 */}
      <View className="ck-section">
        <Text className="ck-section-title">备注</Text>
        <Textarea
          className="ck-textarea"
          placeholder="例如：餐具数量、口味偏好等"
          value={remark}
          onInput={(e) => setRemark(e.detail.value)}
          maxlength={200}
        />
      </View>

      <View className="ck-bar">
        <View>
          <Text className="ck-bar-label">合计</Text>
          <Text className="ck-bar-total">{yuan(total)}</Text>
        </View>
        <View
          className={`ck-bar-cta ${submitting ? 'disabled' : ''}`}
          onClick={submit}
        >
          <Text>{submitting ? '提交中…' : '提交并支付'}</Text>
        </View>
      </View>
    </View>
  );
}
