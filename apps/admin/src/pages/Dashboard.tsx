import { useEffect, useState } from 'react';
import { Card, Col, Row, Segmented, Statistic, Table, Tag, Typography } from 'antd';
import { apiOrders } from '@/api';
import { ORDER_STATUS_COLOR, ORDER_STATUS_LABEL, fmtTime, yuan } from '@/utils/format';

type Range = 'day' | 'week' | 'month';

export default function Dashboard() {
  const [range, setRange] = useState<Range>('day');
  const [stats, setStats] = useState<any>(null);
  const [recent, setRecent] = useState<any[]>([]);

  useEffect(() => {
    apiOrders.stats(range).then(setStats);
  }, [range]);

  useEffect(() => {
    apiOrders.list({ pageSize: 10 }).then((r) => setRecent(r.items));
  }, []);

  return (
    <div>
      <Typography.Title level={3} style={{ color: '#8b4513' }}>
        数据概览
      </Typography.Title>

      <div style={{ marginBottom: 16 }}>
        <Segmented
          options={[
            { label: '今日', value: 'day' },
            { label: '本周', value: 'week' },
            { label: '本月', value: 'month' },
          ]}
          value={range}
          onChange={(v) => setRange(v as Range)}
        />
      </div>

      <Row gutter={16}>
        <Col xs={24} sm={12} md={8}>
          <Card>
            <Statistic
              title={`${labelOf(range)}订单数`}
              value={stats?.orderCount ?? 0}
              valueStyle={{ color: '#b8460e' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card>
            <Statistic
              title={`${labelOf(range)}营业额`}
              value={(stats?.revenue ?? 0) / 100}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#b8460e' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card>
            <Statistic
              title={`${labelOf(range)}平均客单价`}
              value={
                stats?.orderCount
                  ? stats.revenue / stats.orderCount / 100
                  : 0
              }
              precision={2}
              prefix="¥"
            />
          </Card>
        </Col>
      </Row>

      <Card title="最近订单" style={{ marginTop: 24 }}>
        <Table
          rowKey="id"
          dataSource={recent}
          pagination={false}
          size="middle"
          columns={[
            { title: '下单时间', dataIndex: 'createdAt', render: fmtTime, width: 160 },
            {
              title: '订单号',
              dataIndex: 'id',
              ellipsis: true,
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
              title: '金额',
              dataIndex: 'total',
              width: 110,
              align: 'right' as const,
              render: yuan,
            },
          ]}
        />
      </Card>
    </div>
  );
}

function labelOf(r: Range) {
  return r === 'day' ? '今日' : r === 'week' ? '本周' : '本月';
}
