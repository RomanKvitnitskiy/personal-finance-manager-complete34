import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { FamilyRole } from '../schemas/family.schema';

export class UpdateMemberRoleDto {
  @IsString()
  @IsNotEmpty()
  memberId: string;

  @IsEnum(FamilyRole)
  @IsNotEmpty()
  role: FamilyRole;
}