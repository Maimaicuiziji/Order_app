import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateStoreDto } from './dto/store.dto';

const DEFAULT_ID = 'default';

function deserialize(c: any) {
  return {
    ...c,
    banners: parseSafe<string[]>(c.banners, []),
    openHours: parseSafe<unknown[]>(c.openHours, []),
  };
}
function parseSafe<T>(v: unknown, fb: T): T {
  if (typeof v !== 'string') return fb;
  try { return JSON.parse(v) as T; } catch { return fb; }
}

@Injectable()
export class StoreService {
  constructor(private prisma: PrismaService) {}

  async get() {
    const c = await this.prisma.storeConfig.upsert({
      where: { id: DEFAULT_ID },
      update: {},
      create: { id: DEFAULT_ID },
    });
    return deserialize(c);
  }

  async update(dto: UpdateStoreDto) {
    const data: Record<string, unknown> = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.notice !== undefined) data.notice = dto.notice;
    if (dto.banners !== undefined) data.banners = JSON.stringify(dto.banners);
    if (dto.openHours !== undefined) data.openHours = JSON.stringify(dto.openHours);
    if (dto.pickupOn !== undefined) data.pickupOn = dto.pickupOn;
    if (dto.deliveryOn !== undefined) data.deliveryOn = dto.deliveryOn;
    const c = await this.prisma.storeConfig.upsert({
      where: { id: DEFAULT_ID },
      update: data,
      create: { id: DEFAULT_ID, ...data },
    });
    return deserialize(c);
  }
}
