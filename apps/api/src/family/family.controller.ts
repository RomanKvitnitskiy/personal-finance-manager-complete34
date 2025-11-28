import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import { FamilyService } from './family.service';
import { CreateFamilyDto } from './dto/create-family.dto';
import { UpdateFamilyDto } from './dto/update-family.dto';
import { InviteMemberDto } from './dto/invite-member.dto';
import { UpdateMemberRoleDto } from './dto/update-member-role.dto';
import { JoinFamilyDto } from './dto/join-family.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('family')
@UseGuards(JwtAuthGuard)
export class FamilyController {
  constructor(private readonly familyService: FamilyService) {}

  @Post()
  create(@Body() createFamilyDto: CreateFamilyDto, @Request() req) {
    return this.familyService.create(createFamilyDto, req.user.userId);
  }

  @Get()
  findAll(@Request() req) {
    return this.familyService.findAll(req.user.userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    return this.familyService.findOne(id, req.user.userId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateFamilyDto: UpdateFamilyDto, @Request() req) {
    return this.familyService.update(id, updateFamilyDto, req.user.userId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.familyService.remove(id, req.user.userId);
  }

  @Post('join')
  joinByCode(@Body() joinFamilyDto: JoinFamilyDto, @Request() req) {
    return this.familyService.joinByCode(joinFamilyDto, req.user.userId);
  }

  @Post(':id/invite')
  inviteMember(@Param('id') id: string, @Body() inviteMemberDto: InviteMemberDto, @Request() req) {
    return this.familyService.inviteMember(id, inviteMemberDto, req.user.userId);
  }

  @Post('invitation/:token/accept')
  acceptInvitation(@Param('token') token: string, @Request() req) {
    return this.familyService.acceptInvitation(token, req.user.userId);
  }

  @Delete(':id/members/:memberId')
  removeMember(@Param('id') id: string, @Param('memberId') memberId: string, @Request() req) {
    return this.familyService.removeMember(id, memberId, req.user.userId);
  }

  @Patch(':id/members/role')
  updateMemberRole(@Param('id') id: string, @Body() updateMemberRoleDto: UpdateMemberRoleDto, @Request() req) {
    return this.familyService.updateMemberRole(id, updateMemberRoleDto, req.user.userId);
  }

  @Get(':id/members')
  getMembers(@Param('id') id: string, @Request() req) {
    return this.familyService.getMembers(id, req.user.userId);
  }

  @Post(':id/regenerate-code')
  regenerateInviteCode(@Param('id') id: string, @Request() req) {
    return this.familyService.regenerateInviteCode(id, req.user.userId);
  }

  @Post(':id/leave')
  leaveFamily(@Param('id') id: string, @Request() req) {
    return this.familyService.leaveFamily(id, req.user.userId);
  }

  @Get(':id/stats')
  getFamilyStats(@Param('id') id: string, @Request() req) {
    return this.familyService.getFamilyStats(id, req.user.userId);
  }
}