import { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Switch,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import { apiCategories } from '@/api';

export default function Categories() {
  const [list, setList] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form] = Form.useForm();

  const load = () => apiCategories.list().then(setList);
  useEffect(() => { load(); }, []);

  const onCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ sort: 0, active: true });
    setOpen(true);
  };
  const onEdit = (row: any) => {
    setEditing(row);
    form.setFieldsValue(row);
    setOpen(true);
  };
  const onSubmit = async () => {
    const v = await form.validateFields();
    if (editing) await apiCategories.update(editing.id, v);
    else await apiCategories.create(v);
    message.success('保存成功');
    setOpen(false);
    load();
  };
  const onDelete = async (id: string) => {
    await apiCategories.remove(id);
    message.success('已删除');
    load();
  };

  return (
    <Card
      title={<Typography.Title level={4} style={{ margin: 0, color: '#8b4513' }}>分类管理</Typography.Title>}
      extra={<Button type="primary" onClick={onCreate}>新建分类</Button>}
    >
      <Table
        rowKey="id"
        dataSource={list}
        pagination={false}
        columns={[
          { title: '名称', dataIndex: 'name' },
          { title: '排序', dataIndex: 'sort', width: 100 },
          {
            title: '状态',
            dataIndex: 'active',
            width: 100,
            render: (v) => (v ? <Tag color="green">启用</Tag> : <Tag>停用</Tag>),
          },
          {
            title: '操作',
            width: 180,
            render: (_, row) => (
              <>
                <Button type="link" onClick={() => onEdit(row)}>编辑</Button>
                <Popconfirm
                  title="确认删除？"
                  description="若分类下有商品则会自动停用"
                  onConfirm={() => onDelete(row.id)}
                >
                  <Button type="link" danger>删除</Button>
                </Popconfirm>
              </>
            ),
          },
        ]}
      />

      <Modal
        open={open}
        title={editing ? '编辑分类' : '新建分类'}
        onOk={onSubmit}
        onCancel={() => setOpen(false)}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="名称" rules={[{ required: true }]}>
            <Input placeholder="如：川菜" />
          </Form.Item>
          <Form.Item name="sort" label="排序（数字越小越靠前）">
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="active" label="启用" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}
