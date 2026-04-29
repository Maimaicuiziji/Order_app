import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Min,
  ValidateNested,
} from 'class-validator';

export class SpecOptionDto {
  @IsString()
  label!: string;

  @IsOptional()
  @IsInt()
  priceDelta?: number;
}

export class SpecGroupDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsBoolean()
  required?: boolean;

  @IsOptional()
  @IsBoolean()
  multi?: boolean;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpecOptionDto)
  options!: SpecOptionDto[];
}

export class CreateProductDto {
  @IsString()
  categoryId!: string;

  @IsString()
  @Length(1, 64)
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @IsInt()
  @Min(0)
  price!: number;

  @IsOptional()
  @IsBoolean()
  active?: boolean;

  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpecGroupDto)
  specs?: SpecGroupDto[];
}

export class UpdateProductDto {
  @IsOptional() @IsString() categoryId?: string;
  @IsOptional() @IsString() @Length(1, 64) name?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) images?: string[];
  @IsOptional() @IsInt() @Min(0) price?: number;
  @IsOptional() @IsBoolean() active?: boolean;
  @IsOptional() @IsBoolean() featured?: boolean;
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpecGroupDto)
  specs?: SpecGroupDto[];
}

export class ListProductQueryDto {
  @IsOptional() @IsString() categoryId?: string;
  @IsOptional() @IsString() keyword?: string;
  @IsOptional() @IsString() featured?: string;     // "true" | "false"
  @IsOptional() @IsString() includeInactive?: string;
  @IsOptional() @IsString() sort?: 'sales' | 'newest' | 'priceAsc' | 'priceDesc';
  @IsOptional() @IsString() page?: string;
  @IsOptional() @IsString() pageSize?: string;
}
