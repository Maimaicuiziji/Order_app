import { useEffect, useState } from 'react';
import { View, Input, Text } from '@tarojs/components';
import { apiCategories, apiProducts } from '@/services/api';
import ProductCard from '@/components/ProductCard';
import Empty from '@/components/Empty';
import './index.css';

const SORTS: Array<{ key: 'newest' | 'sales' | 'priceAsc' | 'priceDesc'; label: string }> = [
  { key: 'newest', label: '最新' },
  { key: 'sales', label: '销量' },
  { key: 'priceAsc', label: '价低' },
  { key: 'priceDesc', label: '价高' },
];

export default function ProductSearch() {
  const [keyword, setKeyword] = useState('');
  const [categories, setCategories] = useState<any[]>([]);
  const [activeCat, setActiveCat] = useState<string | undefined>(undefined);
  const [sort, setSort] = useState<'newest' | 'sales' | 'priceAsc' | 'priceDesc'>('newest');
  const [items, setItems] = useState<any[]>([]);

  const load = async () => {
    const r = await apiProducts.list({
      keyword: keyword.trim() || undefined,
      categoryId: activeCat,
      sort,
      pageSize: 50,
    });
    setItems(r.items);
  };

  useEffect(() => {
    apiCategories.list().then(setCategories);
  }, []);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCat, sort]);

  return (
    <View className="search-page">
      <View className="search-input-wrap">
        <Input
          className="search-input"
          placeholder="搜索菜品"
          value={keyword}
          onInput={(e) => setKeyword(e.detail.value)}
          onConfirm={load}
        />
        <Text className="search-btn" onClick={load}>搜索</Text>
      </View>

      <View className="filter-row">
        <View
          className={`chip ${!activeCat ? 'active' : ''}`}
          onClick={() => setActiveCat(undefined)}
        >
          <Text>全部</Text>
        </View>
        {categories.map((c) => (
          <View
            key={c.id}
            className={`chip ${activeCat === c.id ? 'active' : ''}`}
            onClick={() => setActiveCat(c.id)}
          >
            <Text>{c.name}</Text>
          </View>
        ))}
      </View>

      <View className="sort-row">
        {SORTS.map((s) => (
          <Text
            key={s.key}
            className={`sort-item ${sort === s.key ? 'active' : ''}`}
            onClick={() => setSort(s.key)}
          >
            {s.label}
          </Text>
        ))}
      </View>

      <View className="result-list">
        {items.length === 0 ? (
          <Empty text="没找到相关菜品" />
        ) : (
          items.map((p) => <ProductCard key={p.id} product={p} />)
        )}
      </View>
    </View>
  );
}
