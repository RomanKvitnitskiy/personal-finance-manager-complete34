import { IsBoolean, IsObject, IsOptional, IsString, IsEnum } from 'class-validator';

export class UpdateFamilyDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  @IsEnum(['USD', 'EUR', 'UAH'])
  currency?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsObject()
  @IsOptional()
  settings?: {
    allowMembersCreateBudgets?: boolean;
    allowMembersInvite?: boolean;
    requireApprovalForTransactions?: boolean;
  };
}