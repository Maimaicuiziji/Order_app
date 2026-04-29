import { View, Text } from '@tarojs/components';
import './empty.css';

export default function Empty({ text = '暂无数据' }: { text?: string }) {
  return (
    <View className="empty">
      <Text className="empty-text">{text}</Text>
    </View>
  );
}
