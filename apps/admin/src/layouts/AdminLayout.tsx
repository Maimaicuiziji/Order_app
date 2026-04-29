import { Layout, Menu, Avatar, Dropdown, Typography } from 'antd';
import {
  DashboardOutlined,
  AppstoreOutlined,
  ShoppingOutlined,
  FileTextOutlined,
  ShopOutlined,
  LogoutOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/stores/auth';

const { Header, Sider, Content } = Layout;

const NAV = [
  { key: '/dashboard', icon: <DashboardOutlined />, label: '数据概览' },
  { key: '/orders', icon: <FileTextOutlined />, label: '订单管理' },
  { key: '/products', icon: <ShoppingOutlined />, label: '商品管理' },
  { key: '/categories', icon: <AppstoreOutlined />, label: '分类管理' },
  { key: '/store', icon: <ShopOutlined />, label: '店铺设置' },
];

export default function AdminLayout() {
  const nav = useNavigate();
  const loc = useLocation();
  const { user, logout } = useAuth();

  const onLogout = () => {
    logout();
    nav('/login', { replace: true });
  };

  // 选中态：匹配以 nav.key 开头的当前路径
  const selected = NAV.find((n) => loc.pathname.startsWith(n.key))?.key ?? '/dashboard';

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="light" width={220} style={{ borderRight: '1px solid #f0e9e0' }}>
        <div
          style={{
            padding: '24px 16px',
            fontSize: 20,
            fontWeight: 700,
            color: '#8b4513',
          }}
        >
          🍜 麦麦小馆
        </div>
        <Menu
          mode="inline"
          selectedKeys={[selected]}
          items={NAV}
          onClick={(e) => nav(e.key)}
          style={{ borderRight: 'none' }}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            background: '#fff',
            padding: '0 24px',
            borderBottom: '1px solid #f0e9e0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Typography.Title level={4} style={{ margin: 0, color: '#8b4513' }}>
            商家后台
          </Typography.Title>
          <Dropdown
            menu={{
              items: [
                { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', onClick: onLogout },
              ],
            }}
          >
            <span style={{ cursor: 'pointer' }}>
              <Avatar icon={<UserOutlined />} style={{ background: '#b8460e' }} />
              <span style={{ marginLeft: 8 }}>{user?.nickname || user?.username}</span>
            </span>
          </Dropdown>
        </Header>
        <Content style={{ padding: 24, background: '#FFF8F0' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
