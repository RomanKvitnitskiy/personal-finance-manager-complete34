import { IsOptional, IsString, IsNumber, IsBoolean, Min, Max, IsIn } from 'class-validator';

export class UpdateBudgetDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  amount?: number;

  @IsOptional()
  @IsString()
  @IsIn(['USD', 'EUR', 'UAH'])
  currency?: 'USD' | 'EUR' | 'UAH';

  @IsOptional()
  @IsString()
  period?: string;

  @IsOptional()
  @IsBoolean()
  alertEnabled?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  alertThreshold?: number;

  @IsOptional()
  @IsString()
  familyId?: string;
}