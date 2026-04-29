import { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Form,
  Image,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import { apiCategories, apiProducts } from '@/api';
import { fen, yuan } from '@/utils/format';

interface SpecOption { label: string; priceDelta?: number }
interface SpecGroup { name: string; required?: boolean; multi?: boolean; options: SpecOption[] }

export default function Products() {
  const [list, setList] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [keyword, setKeyword] = useState('');
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [categories, setCategories] = useState<any[]>([]);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form] = Form.useForm();

  const load = async () => {
    const r = await apiProducts.list({
      keyword: keyword || undefined,
      categoryId,
      page,
      pageSize,
    });
    setList(r.items);
    setTotal(r.total);
  };

  useEffect(() => { apiCategories.list().then(setCategories); }, []);
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [page, pageSize, categoryId]);

  const onCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({
      active: true,
      featured: false,
      priceYuan: 0,
      images: [],
      specs: [],
    });
    setOpen(true);
  };
  const onEdit = (row: any) => {
    setEditing(row);
    form.setFieldsValue({
      ...row,
      priceYuan: row.price / 100,
      specs: (row.specs || []).map((g: SpecGroup) => ({
        ...g,
        options: g.options.map((o) => ({
          ...o,
          priceDeltaYuan: (o.priceDelta ?? 0) / 100,
        })),
      })),
    });
    setOpen(true);
  };

  const onSubmit = async () => {
    const v = await form.validateFields();
    const payload = {
      categoryId: v.categoryId,
      name: v.name,
      description: v.description,
      images: (v.images ?? []).filter(Boolean),
      price: fen(v.priceYuan),
      active: v.active,
      featured: v.featured,
      specs: (v.specs ?? []).map((g: any) => ({
        name: g.name,
        required: !!g.required,
        multi: !!g.multi,
        options: (g.options ?? []).map((o: any) => ({
          label: o.label,
          priceDelta: o.priceDeltaYuan ? fen(o.priceDeltaYuan) : 0,
        })),
      })),
    };
    if (editing) await apiProducts.update(editing.id, payload);
    else await apiProducts.create(payload);
    message.success('保存成功');
    setOpen(false);
    load();
  };

  const onDelete = async (id: string) => {
    await apiProducts.remove(id);
    message.success('已下架');
    load();
  };

  const onToggleActive = async (row: any, active: boolean) => {
    await apiProducts.update(row.id, { active });
    message.success(active ? '已上架' : '已下架');
    load();
  };

  return (
    <Card
      title={<Typography.Title level={4} style={{ margin: 0, color: '#8b4513' }}>商品管理</Typography.Title>}
      extra={
        <Space>
          <Input.Search
            placeholder="搜索菜名/描述"
            allowClear
            onSearch={(v) => { setKeyword(v); setPage(1); load(); }}
            style={{ width: 220 }}
          />
          <Select
            placeholder="分类"
            allowClear
            options={categories.map((c) => ({ label: c.name, value: c.id }))}
            value={categoryId}
            onChange={(v) => { setCategoryId(v); setPage(1); }}
            style={{ width: 160 }}
          />
          <Button type="primary" onClick={onCreate}>新建商品</Button>
        </Space>
      }
    >
      <Table
        rowKey="id"
        dataSource={list}
        pagination={{
          current: page,
          pageSize,
          total,
          onChange: (p, ps) => { setPage(p); setPageSize(ps); },
          showSizeChanger: true,
        }}
        columns={[
          {
            title: '图片',
            dataIndex: 'images',
            width: 80,
            render: (imgs: string[]) =>
              imgs?.[0] ? (
                <Image src={imgs[0]} width={48} height={48} style={{ objectFit: 'cover', borderRadius: 6 }} />
              ) : '—',
          },
          { title: '名称', dataIndex: 'name' },
          {
            title: '分类',
            dataIndex: 'categoryId',
            width: 120,
            render: (id) => categories.find((c) => c.id === id)?.name ?? '—',
          },
          { title: '价格', dataIndex: 'price', render: yuan, width: 110, align: 'right' as const },
          { title: '销量', dataIndex: 'sales', width: 90 },
          {
            title: '推荐',
            dataIndex: 'featured',
            width: 80,
            render: (v) => (v ? <Tag color="orange">推荐</Tag> : '—'),
          },
          {
            title: '状态',
            dataIndex: 'active',
            width: 110,
            render: (v, row) => (
              <Switch checked={v} onChange={(c) => onToggleActive(row, c)} />
            ),
          },
          {
            title: '操作',
            width: 160,
            render: (_, row) => (
              <>
                <Button type="link" onClick={() => onEdit(row)}>编辑</Button>
                <Popconfirm title="确认下架？" onConfirm={() => onDelete(row.id)}>
                  <Button type="link" danger>下架</Button>
                </Popconfirm>
              </>
            ),
          },
        ]}
      />

      <Modal
        open={open}
        title={editing ? '编辑商品' : '新建商品'}
        onOk={onSubmit}
        onCancel={() => setOpen(false)}
        width={760}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="名称" rules={[{ required: true }]}>
            <Input placeholder="商品名称" />
          </Form.Item>
          <Form.Item name="categoryId" label="分类" rules={[{ required: true }]}>
            <Select
              options={categories.map((c) => ({ label: c.name, value: c.id }))}
              placeholder="选择分类"
            />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={2} placeholder="简短描述" />
          </Form.Item>
          <Form.Item name="priceYuan" label="价格（元）" rules={[{ required: true }]}>
            <InputNumber min={0} step={0.01} style={{ width: '100%' }} />
          </Form.Item>

          <Form.List name="images">
            {(fields, { add, remove }) => (
              <Form.Item label="商品图片（粘贴 URL，第一张为封面）">
                {fields.map((field) => (
                  <Space key={field.key} style={{ display: 'flex', marginBottom: 8 }}>
                    <Form.Item {...field} noStyle>
                      <Input placeholder="https://..." style={{ width: 540 }} />
                    </Form.Item>
                    <Button onClick={() => remove(field.name)}>删除</Button>
                  </Space>
                ))}
                <Button onClick={() => add('')}>+ 添加图片 URL</Button>
              </Form.Item>
            )}
          </Form.List>

          <Form.List name="specs">
            {(fields, { add, remove }) => (
              <Form.Item label="规格选项（如：辣度、忌口）">
                {fields.map((field) => (
                  <Card
                    key={field.key}
                    size="small"
                    style={{ marginBottom: 12, background: '#fafafa' }}
                    title={
                      <Form.Item {...field} name={[field.name, 'name']} noStyle rules={[{ required: true }]}>
                        <Input placeholder="规格组名（如 辣度）" style={{ width: 260 }} />
                      </Form.Item>
                    }
                    extra={<Button danger onClick={() => remove(field.name)}>删除组</Button>}
                  >
                    <Space>
                      <Form.Item {...field} name={[field.name, 'required']} valuePropName="checked" label="必选" style={{ marginBottom: 8 }}>
                        <Switch size="small" />
                      </Form.Item>
                      <Form.Item {...field} name={[field.name, 'multi']} valuePropName="checked" label="多选" style={{ marginBottom: 8 }}>
                        <Switch size="small" />
                      </Form.Item>
                    </Space>
                    <Form.List name={[field.name, 'options']}>
                      {(opts, optActions) => (
                        <>
                          {opts.map((opt) => (
                            <Space key={opt.key} style={{ display: 'flex', marginBottom: 6 }}>
                              <Form.Item {...opt} name={[opt.name, 'label']} noStyle rules={[{ required: true }]}>
                                <Input placeholder="选项（如 微辣）" style={{ width: 200 }} />
                              </Form.Item>
                              <Form.Item {...opt} name={[opt.name, 'priceDeltaYuan']} noStyle>
                                <InputNumber placeholder="加价（元）" step={0.5} style={{ width: 140 }} />
                              </Form.Item>
                              <Button onClick={() => optActions.remove(opt.name)}>删除</Button>
                            </Space>
                          ))}
                          <Button size="small" onClick={() => optActions.add({})}>+ 添加选项</Button>
                        </>
                      )}
                    </Form.List>
                  </Card>
                ))}
                <Button onClick={() => add({ name: '', options: [] })}>+ 添加规格组</Button>
              </Form.Item>
            )}
          </Form.List>

          <Space>
            <Form.Item name="active" label="上架" valuePropName="checked" style={{ marginBottom: 0 }}>
              <Switch />
            </Form.Item>
            <Form.Item name="featured" label="加入推荐" valuePropName="checked" style={{ marginBottom: 0 }}>
              <Switch />
            </Form.Item>
          </Space>
        </Form>
      </Modal>
    </Card>
  );
}
