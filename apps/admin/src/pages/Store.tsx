import { useEffect } from 'react';
import {
  Button,
  Card,
  Form,
  Input,
  Space,
  Switch,
  TimePicker,
  Typography,
  message,
} from 'antd';
import dayjs from 'dayjs';
import { apiStore } from '@/api';

export default function Store() {
  const [form] = Form.useForm();

  useEffect(() => {
    apiStore.get().then((c) => {
      form.setFieldsValue({
        name: c.name,
        notice: c.notice,
        pickupOn: c.pickupOn,
        deliveryOn: c.deliveryOn,
        banners: c.banners ?? [],
        openHours: (c.openHours ?? []).map((h: any) => ({
          start: dayjs(h.start, 'HH:mm'),
          end: dayjs(h.end, 'HH:mm'),
        })),
      });
    });
  }, [form]);

  const onSubmit = async () => {
    const v = await form.validateFields();
    await apiStore.update({
      name: v.name,
      notice: v.notice,
      pickupOn: v.pickupOn,
      deliveryOn: v.deliveryOn,
      banners: (v.banners ?? []).filter(Boolean),
      openHours: (v.openHours ?? []).map((h: any) => ({
        start: h.start.format('HH:mm'),
        end: h.end.format('HH:mm'),
      })),
    });
    message.success('已保存');
  };

  return (
    <Card title={<Typography.Title level={4} style={{ margin: 0, color: '#8b4513' }}>店铺设置</Typography.Title>}>
      <Form form={form} layout="vertical" style={{ maxWidth: 720 }}>
        <Form.Item name="name" label="店铺名称" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item name="notice" label="公告">
          <Input.TextArea rows={3} placeholder="店铺公告，会显示在用户首页" />
        </Form.Item>

        <Form.List name="openHours">
          {(fields, { add, remove }) => (
            <Form.Item label="营业时间">
              {fields.map((f) => (
                <Space key={f.key} style={{ display: 'flex', marginBottom: 8 }}>
                  <Form.Item {...f} name={[f.name, 'start']} noStyle rules={[{ required: true }]}>
                    <TimePicker format="HH:mm" />
                  </Form.Item>
                  <span>至</span>
                  <Form.Item {...f} name={[f.name, 'end']} noStyle rules={[{ required: true }]}>
                    <TimePicker format="HH:mm" />
                  </Form.Item>
                  <Button onClick={() => remove(f.name)}>删除</Button>
                </Space>
              ))}
              <Button onClick={() => add({})}>+ 添加时段</Button>
            </Form.Item>
          )}
        </Form.List>

        <Form.List name="banners">
          {(fields, { add, remove }) => (
            <Form.Item label="轮播图（图片 URL）">
              {fields.map((f) => (
                <Space key={f.key} style={{ display: 'flex', marginBottom: 8 }}>
                  <Form.Item {...f} noStyle>
                    <Input placeholder="https://..." style={{ width: 540 }} />
                  </Form.Item>
                  <Button onClick={() => remove(f.name)}>删除</Button>
                </Space>
              ))}
              <Button onClick={() => add('')}>+ 添加轮播图</Button>
            </Form.Item>
          )}
        </Form.List>

        <Space size="large">
          <Form.Item name="pickupOn" label="开放自取" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item name="deliveryOn" label="开放配送" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Space>

        <Form.Item>
          <Button type="primary" onClick={onSubmit}>保存设置</Button>
        </Form.Item>
      </Form>
    </Card>
  );
}
