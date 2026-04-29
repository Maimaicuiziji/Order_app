import { View, Image, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { yuan } from '@/utils/price';
import './product-card.css';

interface Props {
  product: any;
}

export default function ProductCard({ product }: Props) {
  const cover = product.images?.[0] || 'https://picsum.photos/seed/dish/400/300';
  const onTap = () => {
    Taro.navigateTo({
      url: `/pages/products/detail/index?id=${product.id}`,
    });
  };
  return (
    <View className="card" onClick={onTap}>
      <Image className="card-img" src={cover} mode="aspectFill" />
      <View className="card-body">
        <Text className="card-name">{product.name}</Text>
        {!!product.description && (
          <Text className="card-desc">{product.description}</Text>
        )}
        <View className="card-bottom">
          <Text className="card-price">{yuan(product.price)}</Text>
          <Text className="card-sales">月售 {product.sales ?? 0}</Text>
        </View>
      </View>
    </View>
  );
}
