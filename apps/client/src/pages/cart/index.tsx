import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useCart, cartTotal, cartCount, CartItem } from '@/stores/cart';
import { ensureLogin } from '@/stores/auth';
import { yuan } from '@/utils/price';
import Empty from '@/components/Empty';
import './index.css';

function specSummary(spec: Record<string, string[]>) {
  const out: string[] = [];
  Object.entries(spec).forEach(([_, vals]) => {
    if (vals?.length) out.push(...vals);
  });
  return out.join(' / ');
}

export default function Cart() {
  const items = useCart((s) => s.items);
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  const clear = useCart((s) => s.clear);

  const total = cartTotal(items);
  const count = cartCount(items);

  const goCheckout = () => {
    if (items.length === 0) return;
    if (!ensureLogin()) return;
    Taro.navigateTo({ url: '/pages/checkout/index' });
  };

  return (
    <View className="cart-page">
      <View className="cart-header">
        <Text className="cart-title">购物车 ({count})</Text>
        {items.length > 0 && (
          <Text className="cart-clear" onClick={clear}>清空</Text>
        )}
      </View>

      {items.length === 0 ? (
        <Empty text="购物车空空如也" />
      ) : (
        <View className="cart-list">
          {items.map((it: CartItem) => (
            <View className="cart-item" key={it.lineId}>
              <Image
                className="cart-item-img"
                src={it.image || 'https://picsum.photos/seed/cart/200/200'}
                mode="aspectFill"
              />
              <View className="cart-item-body">
                <Text className="cart-item-name">{it.name}</Text>
                {!!Object.keys(it.spec).length && (
                  <Text className="cart-item-spec">{specSummary(it.spec)}</Text>
                )}
                <View className="cart-item-bottom">
                  <Text className="cart-item-price">{yuan(it.unitPrice)}</Text>
                  <View className="stepper">
                    <Text
                      className="stepper-btn"
                      onClick={() => setQuantity(it.lineId, it.quantity - 1)}
                    >
                      −
                    </Text>
                    <Text className="stepper-val">{it.quantity}</Text>
                    <Text
                      className="stepper-btn"
                      onClick={() => setQuantity(it.lineId, it.quantity + 1)}
                    >
                      +
                    </Text>
                  </View>
                </View>
              </View>
              <Text className="cart-item-del" onClick={() => remove(it.lineId)}>×</Text>
            </View>
          ))}
        </View>
      )}

      <View className="cart-bar">
        <View>
          <Text className="bar-total-label">合计</Text>
          <Text className="bar-total">{yuan(total)}</Text>
        </View>
        <View
          className={`bar-cta ${items.length === 0 ? 'disabled' : ''}`}
          onClick={goCheckout}
        >
          <Text>去结算</Text>
        </View>
      </View>
    </View>
  );
}
