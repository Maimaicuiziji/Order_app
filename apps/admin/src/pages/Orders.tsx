import { useEffect, useRef, useState } from 'react';
import {
  Button,
  Card,
  DatePicker,
  Descriptions,
  Drawer,
  Segmented,
  Space,
  Table,
  Tag,
  Typography,
  message,
  notification,
} from 'antd';
import type { Dayjs } from 'dayjs';
import { apiOrders } from '@/api';
import {
  ORDER_STATUS_COLOR,
  ORDER_STATUS_LABEL,
  fmtTime,
  nextStatuses,
  yuan,
} from '@/utils/format';

const STATUS_TABS = [
  { label: '全部', value: '' },
  { label: '待支付', value: 'PENDING_PAYMENT' },
  { label: '制作中', value: 'PREPARING' },
  { label: '待取餐', value: 'READY' },
  { label: '配送中', value: 'DELIVERING' },
  { label: '已完成', value: 'COMPLETED' },
  { label: '已取消', value: 'CANCELLED' },
];

export default function Orders() {
  const [status, setStatus] = useState<string>('');
  const [range, setRange] = useState<[Dayjs, Dayjs] | null>(null);
  const [list, setList] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [detail, setDetail] = useState<any>(null);
  const lastTopIdRef = useRef<string | null>(null);

  const load = async () => {
    const r = await apiOrders.list({
      status: status || undefined,
      from: range?.[0]?.toISOString(),
      to: range?.[1]?.toISOString(),
      pageSize: 50,
    });
    setList(r.items);
    setTotal(r.total);

    // 新订单提示（在"全部"或 PREPARING 视图时生效）
    const topId = r.items[0]?.id;
    if (lastTopIdRef.current && topId && lastTopIdRef.current !== topId) {
      const newOnes = r.items.findIndex((o) => o.id === lastTopIdRef.current);
      if (newOnes > 0) {
        notification.info({
          message: `有 ${newOnes} 条新订单`,
          placement: 'topRight',
        });
        try {
          // 简单的提示音（H5 环境）
          new Audio(
            'data:audio/wav;base64,UklGRkAAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQwAAAAAAAAAAAAAAAAAAAAA',
          ).play().catch(() => {});
        } catch {/* ignore */}
      }
    }
    lastTopIdRef.current = topId ?? null;
  };

  useEffect(() => {
    load();
    // 每 15 秒轮询一次
    const t = setInterval(load, 15_000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, range]);

  const onAdvance = async (row: any, next: string) => {
    await apiOrders.updateStatus(row.id, next);
    message.success(`已推进至：${ORDER_STATUS_LABEL[next]}`);
    if (detail?.id === row.id) {
      const fresh = await apiOrders.get(row.id);
      setDetail(fresh);
    }
    load();
  };

  return (
    <Card
      title={<Typography.Title level={4} style={{ margin: 0, color: '#8b4513' }}>订单管理</Typography.Title>}
      extra={
        <Space>
          <DatePicker.RangePicker
            showTime
            value={range as any}
            onChange={(v) => setRange(v as any)}
          />
          <Button onClick={() => { setStatus(''); setRange(null); }}>重置</Button>
          <Button type="primary" onClick={load}>刷新</Button>
        </Space>
      }
    >
      <Segmented
        options={STATUS_TABS as any}
        value={status}
        onChange={(v) => setStatus(v as string)}
        style={{ marginBottom: 16 }}
      />

      <Table
        rowKey="id"
        dataSource={list}
        pagination={{ pageSize: 50, total, showTotal: (t) => `共 ${t} 条` }}
        columns={[
          { title: '下单时间', dataIndex: 'createdAt', render: fmtTime, width: 160 },
          { title: '订单号', dataIndex: 'id', ellipsis: true },
          {
            title: '取餐方式',
            dataIndex: 'fulfillment',
            width: 100,
            render: (v) => (v === 'PICK_UP' ? '自取' : '配送'),
          },
          { title: '商品数', width: 80, render: (_, row) => row.items?.length ?? 0 },
          {
            title: '金额',
            dataIndex: 'total',
            render: yuan,
            align: 'right' as const,
            width: 110,
          },
          {
            title: '状态',
            dataIndex: 'status',
            width: 110,
            render: (s) => (
              <Tag color={ORDER_STATUS_COLOR[s]}>{ORDER_STATUS_LABEL[s]}</Tag>
            ),
          },
          {
            title: '操作',
            width: 280,
            render: (_, row) => (
              <Space>
                <Button size="small" onClick={() => setDetail(row)}>详情</Button>
                {nextStatuses(row.status).map((n) => (
                  <Button
                    key={n}
                    size="small"
                    type={n === 'CANCELLED' ? 'default' : 'primary'}
                    danger={n === 'CANCELLED'}
                    onClick={() => onAdvance(row, n)}
                  >
                    {ORDER_STATUS_LABEL[n]}
                  </Button>
                ))}
              </Space>
            ),
          },
        ]}
      />

      <Drawer
        title={`订单详情`}
        open={!!detail}
        onClose={() => setDetail(null)}
        width={520}
      >
        {detail && (
          <>
            <Descriptions column={1} size="small" bordered>
              <Descriptions.Item label="订单号">{detail.id}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={ORDER_STATUS_COLOR[detail.status]}>
                  {ORDER_STATUS_LABEL[detail.status]}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="下单时间">{fmtTime(detail.createdAt)}</Descriptions.Item>
              {detail.paidAt && (
                <Descriptions.Item label="支付时间">{fmtTime(detail.paidAt)}</Descriptions.Item>
              )}
              <Descriptions.Item label="取餐方式">
                {detail.fulfillment === 'PICK_UP' ? '到店自取' : '外卖配送'}
              </Descriptions.Item>
              {detail.address && (
                <Descriptions.Item label="配送地址">
                  {detail.address.contact} · {detail.address.phone}
                  <br />
                  {detail.address.address}
                </Descriptions.Item>
              )}
              <Descriptions.Item label="备注">
                {detail.remark || '—'}
              </Descriptions.Item>
              <Descriptions.Item label="合计">{yuan(detail.total)}</Descriptions.Item>
            </Descriptions>

            <Typography.Title level={5} style={{ marginTop: 16 }}>商品</Typography.Title>
            <Table
              rowKey="id"
              dataSource={detail.items}
              pagination={false}
              size="small"
              columns={[
                { title: '商品', dataIndex: 'name' },
                {
                  title: '规格',
                  dataIndex: 'spec',
                  render: (s) =>
                    Object.values(s ?? {}).flat().join(' / ') || '—',
                },
                { title: '数量', dataIndex: 'quantity', width: 60 },
                { title: '小计', dataIndex: 'subtotal', render: yuan, width: 90, align: 'right' as const },
              ]}
            />

            <Space style={{ marginTop: 16 }}>
              {nextStatuses(detail.status).map((n) => (
                <Button
                  key={n}
                  type={n === 'CANCELLED' ? 'default' : 'primary'}
                  danger={n === 'CANCELLED'}
                  onClick={() => onAdvance(detail, n)}
                >
                  推进到：{ORDER_STATUS_LABEL[n]}
                </Button>
              ))}
            </Space>
          </>
        )}
      </Drawer>
    </Card>
  );
}
