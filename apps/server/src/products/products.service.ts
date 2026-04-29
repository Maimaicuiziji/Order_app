import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateProductDto,
  ListProductQueryDto,
  UpdateProductDto,
} from './dto/product.dto';

// JSON 字段在 SQLite 下用字符串存储；这里集中做 (反)序列化
function serializeProduct(p: any) {
  return {
    ...p,
    images: safeParse<string[]>(p.images, []),
    specs: safeParse<unknown[]>(p.specs, []),
  };
}
function safeParse<T>(value: unknown, fallback: T): T {
  if (typeof value !== 'string') return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async list(q: ListProductQueryDto) {
    const page = Math.max(1, Number(q.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(q.pageSize) || 20));

    const where: Prisma.ProductWhereInput = {};
    if (q.includeInactive !== 'true') where.active = true;
    if (q.categoryId) where.categoryId = q.categoryId;
    if (q.featured === 'true') where.featured = true;
    if (q.keyword) {
      where.OR = [
        { name: { contains: q.keyword } },
        { description: { contains: q.keyword } },
      ];
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: 'desc' };
    switch (q.sort) {
      case 'sales':    orderBy = { sales: 'desc' };     break;
      case 'priceAsc': orderBy = { price: 'asc' };      break;
      case 'priceDesc':orderBy = { price: 'desc' };     break;
      case 'newest':   orderBy = { createdAt: 'desc' }; break;
    }

    const [total, items] = await this.prisma.$transaction([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return { total, page, pageSize, items: items.map(serializeProduct) };
  }

  async get(id: string) {
    const p = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!p) throw new NotFoundException('商品不存在');
    return serializeProduct(p);
  }

  create(dto: CreateProductDto) {
    return this.prisma.product
      .create({
        data: {
          categoryId: dto.categoryId,
          name: dto.name,
          description: dto.description,
          price: dto.price,
          active: dto.active ?? true,
          featured: dto.featured ?? false,
          images: JSON.stringify(dto.images ?? []),
          specs: JSON.stringify(dto.specs ?? []),
        },
      })
      .then(serializeProduct);
  }

  async update(id: string, dto: UpdateProductDto) {
    await this.get(id);
    const data: Prisma.ProductUpdateInput = {};
    if (dto.categoryId !== undefined)
      data.category = { connect: { id: dto.categoryId } };
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.price !== undefined) data.price = dto.price;
    if (dto.active !== undefined) data.active = dto.active;
    if (dto.featured !== undefined) data.featured = dto.featured;
    if (dto.images !== undefined) data.images = JSON.stringify(dto.images);
    if (dto.specs !== undefined) data.specs = JSON.stringify(dto.specs);
    return this.prisma.product
      .update({ where: { id }, data })
      .then(serializeProduct);
  }

  async remove(id: string) {
    await this.get(id);
    // 默认下架而非物理删除，保留订单历史快照
    return this.prisma.product
      .update({ where: { id }, data: { active: false } })
      .then(serializeProduct);
  }
}
