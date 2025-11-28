import { IsString, IsNumber, IsEnum, IsOptional, IsDateString, Min } from 'class-validator';

export class CreateTransactionDto {
  @IsString()
  categoryId: string;

  @IsEnum(['income', 'expense'])
  type: 'income' | 'expense';

  @IsNumber()
  @Min(0)
  amount: number;

  @IsString()
  description: string;

  @IsDateString()
  date: string;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsString()
  familyId?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  metadata?: {
    location?: string;
    merchant?: string;
    tags?: string[];
    receipt?: string;
  };
}
