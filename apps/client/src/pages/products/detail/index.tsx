import { useEffect, useMemo, useState } from 'react';
import { View, Text, Image, Swiper, SwiperItem } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { apiProducts } from '@/services/api';
import { useCart } from '@/stores/cart';
import { yuan } from '@/utils/price';
import './index.css';

interface SpecOption { label: string; priceDelta?: number }
interface SpecGroup { name: string; required?: boolean; multi?: boolean; options: SpecOption[] }

export default function ProductDetail() {
  const router = useRouter();
  const id = router.params.id as string;
  const [product, setProduct] = useState<any>(null);
  const [picked, setPicked] = useState<Record<string, string[]>>({});
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!id) return;
    apiProducts.get(id).then((p) => {
      setProduct(p);
      // 必选规格组默认选中第一项
      const init: Record<string, string[]> = {};
      (p.specs as SpecGroup[]).forEach((g) => {
        if (g.required && g.options.length) init[g.name] = [g.options[0].label];
      });
      setPicked(init);
    });
  }, [id]);

  const specDelta = useMemo(() => {
    if (!product) return 0;
    let d = 0;
    (product.specs as SpecGroup[]).forEach((g) => {
      const sel = picked[g.name] ?? [];
      g.options.forEach((o) => {
        if (sel.includes(o.label) && o.priceDelta) d += o.priceDelta;
      });
    });
    return d;
  }, [product, picked]);

  const unitPrice = (product?.price ?? 0) + specDelta;
  const totalPrice = unitPrice * qty;

  const toggleOption = (g: SpecGroup, label: string) => {
    setPicked((prev) => {
      const cur = prev[g.name] ?? [];
      let next: string[];
      if (g.multi) {
        next = cur.includes(label) ? cur.filter((x) => x !== label) : [...cur, label];
      } else {
        next = cur.includes(label) ? (g.required ? cur : []) : [label];
      }
      return { ...prev, [g.name]: next };
    });
  };

  const validate = () => {
    if (!product) return false;
    for (const g of product.specs as SpecGroup[]) {
      if (g.required && !(picked[g.name]?.length)) {
        Taro.showToast({ title: `请选择${g.name}`, icon: 'none' });
        return false;
      }
    }
    return true;
  };

  const addToCart = () => {
    if (!validate()) return;
    useCart.getState().add({
      productId: product.id,
      name: product.name,
      image: product.images?.[0],
      basePrice: product.price,
      unitPrice,
      quantity: qty,
      spec: picked,
    });
  };

  if (!product) return <View className="detail-loading"><Text>加载中…</Text></View>;

  const images: string[] =
    product.images?.length ? product.images : ['https://picsum.photos/seed/d/750/500'];

  return (
    <View className="detail-page">
      <Swiper className="detail-swiper" autoplay={images.length > 1} indicatorDots circular>
        {images.map((src) => (
          <SwiperItem key={src}>
            <Image src={src} mode="aspectFill" className="detail-img" />
          </SwiperItem>
        ))}
      </Swiper>

      <View className="detail-info">
        <Text className="detail-name">{product.name}</Text>
        <Text className="detail-price">{yuan(product.price)}</Text>
        {!!product.description && (
          <Text className="detail-desc">{product.description}</Text>
        )}
        <Text className="detail-sales">月售 {product.sales ?? 0}</Text>
      </View>

      {(product.specs as SpecGroup[]).map((g) => (
        <View key={g.name} className="spec-group">
          <View className="spec-header">
            <Text className="spec-title">{g.name}</Text>
            {g.required && <Text className="spec-required">必选</Text>}
            {g.multi && <Text className="spec-multi">可多选</Text>}
          </View>
          <View className="spec-options">
            {g.options.map((opt) => {
              const selected = (picked[g.name] ?? []).includes(opt.label);
              return (
                <View
                  key={opt.label}
                  className={`spec-option ${selected ? 'active' : ''}`}
                  onClick={() => toggleOption(g, opt.label)}
                >
                  <Text>{opt.label}</Text>
                  {!!opt.priceDelta && (
                    <Text className="spec-delta">+{yuan(opt.priceDelta)}</Text>
                  )}
                </View>
              );
            })}
          </View>
        </View>
      ))}

      <View className="qty-row">
        <Text className="qty-label">数量</Text>
        <View className="stepper">
          <Text className="stepper-btn" onClick={() => setQty(Math.max(1, qty - 1))}>−</Text>
          <Text className="stepper-val">{qty}</Text>
          <Text className="stepper-btn" onClick={() => setQty(qty + 1)}>+</Text>
        </View>
      </View>

      <View className="bottom-bar">
        <View>
          <Text className="bottom-total-label">合计</Text>
          <Text className="bottom-total">{yuan(totalPrice)}</Text>
        </View>
        <View className="bottom-cta" onClick={addToCart}>
          <Text>加入购物车</Text>
        </View>
      </View>
    </View>
  );
}
