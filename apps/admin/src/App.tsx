import { Card, Typography } from 'antd';

export default function App() {
  return (
    <div style={{ padding: 32, background: '#FFF8F0', minHeight: '100vh' }}>
      <Card>
        <Typography.Title level={2} style={{ color: '#8b4513' }}>
          商家后台
        </Typography.Title>
        <Typography.Paragraph>Phase 1 脚手架已就绪。</Typography.Paragraph>
      </Card>
    </div>
  );
}
