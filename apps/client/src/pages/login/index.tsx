import { useState } from 'react';
import { View, Text, Input } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useAuth } from '@/stores/auth';
import './index.css';

export default function Login() {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!/^1\d{10}$/.test(phone)) {
      Taro.showToast({ title: '请输入正确的手机号', icon: 'none' });
      return;
    }
    setLoading(true);
    try {
      await useAuth.getState().login(phone);
      Taro.showToast({ title: '登录成功', icon: 'success' });
      setTimeout(() => Taro.navigateBack(), 600);
    } catch {
      /* toasted */
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="login-page">
      <Text className="login-title">欢迎光临 麦麦小馆</Text>
      <Text className="login-subtitle">输入手机号即可下单（MVP 免验证码）</Text>

      <View className="login-input-wrap">
        <Input
          className="login-input"
          type="number"
          maxlength={11}
          placeholder="请输入手机号"
          value={phone}
          onInput={(e) => setPhone(e.detail.value)}
        />
      </View>

      <View
        className={`login-btn ${loading ? 'disabled' : ''}`}
        onClick={submit}
      >
        <Text>{loading ? '登录中…' : '登录 / 注册'}</Text>
      </View>
    </View>
  );
}
