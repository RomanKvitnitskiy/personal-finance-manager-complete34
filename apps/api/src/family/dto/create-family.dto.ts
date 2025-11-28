import { IsString, IsNotEmpty, IsOptional, IsEnum } from 'class-validator';

export class CreateFamilyDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  @IsEnum(['USD', 'EUR', 'UAH'])
  currency?: string;
}