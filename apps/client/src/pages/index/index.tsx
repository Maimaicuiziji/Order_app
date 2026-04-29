import { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, Swiper, SwiperItem } from '@tarojs/components';
import Taro, { useDidShow, usePullDownRefresh } from '@tarojs/taro';
import { apiCategories, apiProducts, apiStore } from '@/services/api';
import ProductCard from '@/components/ProductCard';
import Empty from '@/components/Empty';
import './index.css';

export default function Index() {
  const [store, setStore] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [activeCat, setActiveCat] = useState<string>('');
  const [products, setProducts] = useState<any[]>([]);
  const [featured, setFeatured] = useState<any[]>([]);

  const fetchAll = async () => {
    try {
      const [s, cats, feat] = await Promise.all([
        apiStore.get(),
        apiCategories.list(),
        apiProducts.list({ featured: true, pageSize: 6 }),
      ]);
      setStore(s);
      setCategories(cats);
      setFeatured(feat.items);
      const firstCat = cats[0]?.id ?? '';
      setActiveCat(firstCat);
      if (firstCat) {
        const p = await apiProducts.list({ categoryId: firstCat, pageSize: 50 });
        setProducts(p.items);
      }
    } catch {
      /* request util already toasted */
    }
  };

  useEffect(() => { fetchAll(); }, []);
  useDidShow(() => { /* refresh on tab show */ });
  usePullDownRefresh(async () => {
    await fetchAll();
    Taro.stopPullDownRefresh();
  });

  const switchCategory = async (id: string) => {
    setActiveCat(id);
    const p = await apiProducts.list({ categoryId: id, pageSize: 50 });
    setProducts(p.items);
  };

  const goSearch = () => Taro.navigateTo({ url: '/pages/products/index' });
  const goCart = () => Taro.switchTab({ url: '/pages/cart/index' });

  return (
    <View className="home">
      {/* 顶部店铺 */}
      <View className="header">
        <Text className="store-name">{store?.name ?? '麦麦小馆'}</Text>
        {!!store?.notice && <Text className="store-notice">{store.notice}</Text>}
      </View>

      {/* 搜索条 */}
      <View className="search-bar" onClick={goSearch}>
        <Text className="search-placeholder">搜索菜品 / 关键词</Text>
      </View>

      {/* 轮播 */}
      {!!store?.banners?.length && (
        <Swiper className="banner" autoplay circular indicatorDots>
          {store.banners.map((b: string) => (
            <SwiperItem key={b}>
              <Image src={b} className="banner-img" mode="aspectFill" />
            </SwiperItem>
          ))}
        </Swiper>
      )}

      {/* 推荐 */}
      {featured.length > 0 && (
        <View className="section">
          <View className="section-title">
            <Text className="section-title-text">人气推荐</Text>
          </View>
          <ScrollView scrollX className="featured-row">
            {featured.map((p) => (
              <View
                key={p.id}
                className="featured-card"
                onClick={() =>
                  Taro.navigateTo({ url: `/pages/products/detail/index?id=${p.id}` })
                }
              >
                <Image
                  src={p.images?.[0] || 'https://picsum.photos/seed/x/300/200'}
                  className="featured-img"
                  mode="aspectFill"
                />
                <Text className="featured-name">{p.name}</Text>
                <Text className="featured-price">¥{(p.price / 100).toFixed(2)}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* 分类 + 商品列表 */}
      <View className="cat-layout">
        <ScrollView scrollY className="cat-rail">
          {categories.map((c) => (
            <View
              key={c.id}
              className={`cat-item ${activeCat === c.id ? 'active' : ''}`}
              onClick={() => switchCategory(c.id)}
            >
              <Text>{c.name}</Text>
            </View>
          ))}
        </ScrollView>
        <ScrollView scrollY className="prod-list">
          {products.length === 0 ? (
            <Empty text="该分类暂无商品" />
          ) : (
            products.map((p) => <ProductCard key={p.id} product={p} />)
          )}
          <View className="bottom-padding" />
        </ScrollView>
      </View>

      {/* 浮动购物车 */}
      <View className="cart-fab" onClick={goCart}>
        <Text className="cart-fab-icon">🛒</Text>
      </View>
    </View>
  );
}
