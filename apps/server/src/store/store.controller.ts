import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { StoreService } from './store.service';
import { UpdateStoreDto } from './dto/store.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('store')
export class StoreController {
  constructor(private svc: StoreService) {}

  @Get()
  get() {
    return this.svc.get();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch()
  update(@Body() dto: UpdateStoreDto) {
    return this.svc.update(dto);
  }
}
