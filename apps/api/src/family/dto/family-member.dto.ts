import { IsEmail, IsEnum, IsOptional } from 'class-validator';

export class InviteMemberDto {
  @IsEmail()
  email: string;

  @IsOptional()
  @IsEnum(['editor', 'viewer'])
  role?: 'editor' | 'viewer';
}

export class UpdateMemberRoleDto {
  @IsEnum(['editor', 'viewer'])
  role: 'editor' | 'viewer';
}
