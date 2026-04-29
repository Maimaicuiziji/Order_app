import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  list(includeInactive = false) {
    return this.prisma.category.findMany({
      where: includeInactive ? {} : { active: true },
      orderBy: [{ sort: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async get(id: string) {
    const c = await this.prisma.category.findUnique({ where: { id } });
    if (!c) throw new NotFoundException('分类不存在');
    return c;
  }

  create(dto: CreateCategoryDto) {
    return this.prisma.category.create({ data: dto });
  }

  async update(id: string, dto: UpdateCategoryDto) {
    await this.get(id);
    return this.prisma.category.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.get(id);
    // 软删除：分类下若有商品，禁止物理删除
    const count = await this.prisma.product.count({ where: { categoryId: id } });
    if (count > 0) {
      return this.prisma.category.update({
        where: { id },
        data: { active: false },
      });
    }
    return this.prisma.category.delete({ where: { id } });
  }
}
