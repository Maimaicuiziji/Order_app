import { IsOptional, IsString, Length, Matches } from 'class-validator';

export class CustomerLoginDto {
  // MVP：手机号即注册即登录，验证码留空（前端可发个固定 code）
  @IsString()
  @Matches(/^1\d{10}$/, { message: '手机号格式不正确' })
  phone!: string;

  @IsOptional()
  @IsString()
  code?: string;
}

export class AdminLoginDto {
  @IsString()
  @Length(3, 32)
  username!: string;

  @IsString()
  @Length(6, 64)
  password!: string;
}
