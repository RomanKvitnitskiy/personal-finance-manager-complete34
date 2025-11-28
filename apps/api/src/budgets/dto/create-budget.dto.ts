import { IsString, IsNumber, IsOptional, IsBoolean, Min } from 'class-validator';

export class CreateBudgetDto {
  @IsString()
  name: string;

  @IsString()
  categoryId: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsString()
  period: string; // Format: YYYY-MM

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  alertEnabled?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  alertThreshold?: number;

  @IsOptional()
  @IsString()
  familyId?: string;
}