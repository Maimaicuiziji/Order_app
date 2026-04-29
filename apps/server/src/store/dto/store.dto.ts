import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  Length,
  ValidateNested,
} from 'class-validator';

export class OpenHoursDto {
  @IsString() start!: string; // "09:00"
  @IsString() end!: string;   // "21:00"
}

export class UpdateStoreDto {
  @IsOptional() @IsString() @Length(1, 64) name?: string;
  @IsOptional() @IsString() notice?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) banners?: string[];
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OpenHoursDto)
  openHours?: OpenHoursDto[];
  @IsOptional() @IsBoolean() pickupOn?: boolean;
  @IsOptional() @IsBoolean() deliveryOn?: boolean;
}
