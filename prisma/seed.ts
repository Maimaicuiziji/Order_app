/* eslint-disable no-console */
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // 1. 管理员账号
  const adminPassword = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: adminPassword,
      role: 'ADMIN',
      nickname: '店长',
    },
  });

  // 2. 店铺配置
  await prisma.storeConfig.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      name: '麦麦小馆',
      notice: '欢迎光临！下单满 50 元免配送费。',
      banners: JSON.stringify([
        'https://picsum.photos/seed/banner1/750/300',
        'https://picsum.photos/seed/banner2/750/300',
      ]),
      openHours: JSON.stringify([{ start: '10:00', end: '22:00' }]),
    },
  });

  // 3. 分类
  const categoriesData = [
    { name: '川菜', sort: 1 },
    { name: '粤菜', sort: 2 },
    { name: '湖北菜', sort: 3 },
  ];
  const categories: Record<string, string> = {};
  for (const c of categoriesData) {
    const existing = await prisma.category.findFirst({ where: { name: c.name } });
    const cat =
      existing ??
      (await prisma.category.create({ data: c }));
    categories[c.name] = cat.id;
  }

  // 4. 商品（带规格）
  const spicySpec = JSON.stringify([
    {
      name: '辣度',
      required: true,
      multi: false,
      options: [
        { label: '免辣' },
        { label: '微辣' },
        { label: '中辣' },
        { label: '重辣' },
      ],
    },
    {
      name: '忌口',
      required: false,
      multi: true,
      options: [
        { label: '去葱花' },
        { label: '去蒜' },
        { label: '去姜丝' },
      ],
    },
  ]);

  const productsData = [
    { name: '麻婆豆腐', cat: '川菜', price: 2800, desc: '经典川味，麻辣鲜香', images: ['mapo'], specs: spicySpec, featured: true },
    { name: '回锅肉', cat: '川菜', price: 3800, desc: '肥而不腻，下饭神器', images: ['huiguo'], specs: spicySpec, featured: true },
    { name: '宫保鸡丁', cat: '川菜', price: 3200, desc: '鸡丁滑嫩、花生酥脆', images: ['gongbao'], specs: spicySpec },
    { name: '白切鸡', cat: '粤菜', price: 4800, desc: '皮黄肉嫩，原汁原味', images: ['baiqie'], specs: '[]', featured: true },
    { name: '蜜汁叉烧', cat: '粤菜', price: 5200, desc: '广式经典，肥瘦相间', images: ['chashao'], specs: '[]' },
    { name: '清蒸鲈鱼', cat: '粤菜', price: 6800, desc: '鲜嫩无腥', images: ['luyu'], specs: '[]' },
    { name: '热干面', cat: '湖北菜', price: 1500, desc: '武汉早点代表', images: ['regan'], specs: '[]', featured: true },
    { name: '排骨藕汤', cat: '湖北菜', price: 4200, desc: '粉藕浓汤，温润滋补', images: ['outang'], specs: '[]' },
    { name: '红烧武昌鱼', cat: '湖北菜', price: 5800, desc: '湖北名菜', images: ['wuchang'], specs: '[]' },
  ];

  for (const p of productsData) {
    const existing = await prisma.product.findFirst({ where: { name: p.name } });
    if (existing) continue;
    await prisma.product.create({
      data: {
        name: p.name,
        description: p.desc,
        categoryId: categories[p.cat],
        price: p.price,
        images: JSON.stringify(
          p.images.map((s) => `https://picsum.photos/seed/${s}/600/400`),
        ),
        specs: p.specs,
        featured: p.featured ?? false,
        active: true,
        sales: Math.floor(Math.random() * 200),
      },
    });
  }

  console.log('[seed] done');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
