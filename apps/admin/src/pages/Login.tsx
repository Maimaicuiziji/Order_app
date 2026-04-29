import { Button, Card, Form, Input, Typography, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { apiAuth } from '@/api';
import { useAuth } from '@/stores/auth';

export default function Login() {
  const nav = useNavigate();
  const setAuth = useAuth((s) => s.setAuth);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (values: { username: string; password: string }) => {
    setLoading(true);
    try {
      const r = await apiAuth.login(values.username, values.password);
      setAuth(r.token, r.user);
      message.success('登录成功');
      nav('/', { replace: true });
    } catch {
      /* request util already toasted */
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#FFF8F0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <Card style={{ width: 420 }}>
        <Typography.Title level={3} style={{ color: '#8b4513', margin: 0 }}>
          🍜 麦麦小馆
        </Typography.Title>
        <Typography.Paragraph type="secondary">
          商家后台登录（默认 admin / admin123）
        </Typography.Paragraph>
        <Form layout="vertical" onFinish={onSubmit} initialValues={{ username: 'admin' }}>
          <Form.Item
            name="username"
            label="账号"
            rules={[{ required: true, message: '请输入账号' }]}
          >
            <Input size="large" placeholder="账号" autoComplete="username" />
          </Form.Item>
          <Form.Item
            name="password"
            label="密码"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password
              size="large"
              placeholder="密码"
              autoComplete="current-password"
            />
          </Form.Item>
          <Button type="primary" size="large" block htmlType="submit" loading={loading}>
            登录
          </Button>
        </Form>
      </Card>
    </div>
  );
}
