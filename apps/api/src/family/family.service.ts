import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Family, FamilyRole } from './schemas/family.schema';
import { FamilyInvitation, InvitationStatus } from './schemas/family-invitation.schema';
import { CreateFamilyDto } from './dto/create-family.dto';
import { UpdateFamilyDto } from './dto/update-family.dto';
import { InviteMemberDto } from './dto/invite-member.dto';
import { UpdateMemberRoleDto } from './dto/update-member-role.dto';
import { JoinFamilyDto } from './dto/join-family.dto';
import * as crypto from 'crypto';

@Injectable()
export class FamilyService {
  constructor(
    @InjectModel(Family.name) private familyModel: Model<Family>,
    @InjectModel(FamilyInvitation.name) private invitationModel: Model<FamilyInvitation>,
  ) {}

  // Генерація унікального коду запрошення
  private generateInviteCode(): string {
    return crypto.randomBytes(4).toString('hex').toUpperCase();
  }

  // Генерація токену для email-запрошення
  private generateInvitationToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  // Створення сім'ї
  async create(createFamilyDto: CreateFamilyDto, userId: string) {
    const inviteCode = this.generateInviteCode();

    const family = new this.familyModel({
      ...createFamilyDto,
      ownerId: new Types.ObjectId(userId),
      inviteCode,
      members: [
        {
          userId: new Types.ObjectId(userId),
          role: FamilyRole.OWNER,
          joinedAt: new Date(),
        },
      ],
    });

    return family.save();
  }

  // Отримання всіх сімей користувача
  async findAll(userId: string) {
    return this.familyModel
      .find({
        $or: [
          { ownerId: new Types.ObjectId(userId) },
          { 'members.userId': new Types.ObjectId(userId) },
        ],
        isActive: true,
      })
      .populate('ownerId', 'name email')
      .populate('members.userId', 'name email')
      .exec();
  }

  // Отримання однієї сім'ї
  async findOne(id: string, userId: string) {
    const family = await this.familyModel
      .findById(id)
      .populate('ownerId', 'name email')
      .populate('members.userId', 'name email')
      .exec();

    if (!family) {
      throw new NotFoundException('Family not found');
    }

    // Перевірка доступу
    const isMember = family.members.some((m: any) => m.userId._id.toString() === userId);
    if (!isMember && family.ownerId.toString() !== userId) {
      throw new ForbiddenException('You are not a member of this family');
    }

    return family;
  }

  // Оновлення сім'ї
  async update(id: string, updateFamilyDto: UpdateFamilyDto, userId: string) {
    const family = await this.familyModel.findById(id);

    if (!family) {
      throw new NotFoundException('Family not found');
    }

    // Тільки власник або адмін можуть оновлювати
    const member = family.members.find((m: any) => m.userId.toString() === userId);
    if (family.ownerId.toString() !== userId && (!member || member.role !== FamilyRole.ADMIN)) {
      throw new ForbiddenException('Only owner or admin can update family');
    }

    Object.assign(family, updateFamilyDto);
    return family.save();
  }

  // Видалення сім'ї
  async remove(id: string, userId: string) {
    const family = await this.familyModel.findById(id);

    if (!family) {
      throw new NotFoundException('Family not found');
    }

    if (family.ownerId.toString() !== userId) {
      throw new ForbiddenException('Only owner can delete family');
    }

    family.isActive = false;
    return family.save();
  }

  // Приєднання до сім'ї через код
  async joinByCode(joinFamilyDto: JoinFamilyDto, userId: string) {
    const family = await this.familyModel.findOne({
      inviteCode: joinFamilyDto.inviteCode,
      isActive: true,
    });

    if (!family) {
      throw new NotFoundException('Invalid invite code');
    }

    // Перевірка чи вже є членом
    const isMember = family.members.some((m: any) => m.userId.toString() === userId);
    if (isMember) {
      throw new BadRequestException('You are already a member of this family');
    }

    family.members.push({
      userId: new Types.ObjectId(userId),
      role: FamilyRole.MEMBER,
      joinedAt: new Date(),
    });

    return family.save();
  }

  // Запрошення через email
  async inviteMember(familyId: string, inviteMemberDto: InviteMemberDto, userId: string) {
    const family = await this.familyModel.findById(familyId);

    if (!family) {
      throw new NotFoundException('Family not found');
    }

    // Перевірка прав
    const member = family.members.find((m: any) => m.userId.toString() === userId);
    const canInvite =
      family.ownerId.toString() === userId ||
      (member && member.role === FamilyRole.ADMIN) ||
      (member && family.settings?.allowMembersInvite);

    if (!canInvite) {
      throw new ForbiddenException('You do not have permission to invite members');
    }

    // Перевірка чи вже є запрошення
    const existingInvitation = await this.invitationModel.findOne({
      familyId: new Types.ObjectId(familyId),
      email: inviteMemberDto.email,
      status: InvitationStatus.PENDING,
    });

    if (existingInvitation) {
      throw new BadRequestException('Invitation already sent to this email');
    }

    const token = this.generateInvitationToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 днів

    const invitation = new this.invitationModel({
      familyId: new Types.ObjectId(familyId),
      invitedBy: new Types.ObjectId(userId),
      email: inviteMemberDto.email,
      token,
      expiresAt,
    });

    await invitation.save();

    // TODO: Відправити email з посиланням
    // const inviteLink = `${process.env.FRONTEND_URL}/family/join/${token}`;

    return {
      message: 'Invitation sent successfully',
      invitation,
    };
  }

  // Прийняття запрошення
  async acceptInvitation(token: string, userId: string) {
    const invitation = await this.invitationModel
      .findOne({ token, status: InvitationStatus.PENDING })
      .populate('familyId');

    if (!invitation) {
      throw new NotFoundException('Invitation not found or already used');
    }

    if (invitation.expiresAt < new Date()) {
      invitation.status = InvitationStatus.EXPIRED;
      await invitation.save();
      throw new BadRequestException('Invitation has expired');
    }

    const family = await this.familyModel.findById(invitation.familyId);

    if (!family) {
      throw new NotFoundException('Family not found');
    }

    // Перевірка чи вже є членом
    const isMember = family.members.some((m: any) => m.userId.toString() === userId);
    if (isMember) {
      throw new BadRequestException('You are already a member of this family');
    }

    family.members.push({
      userId: new Types.ObjectId(userId),
      role: FamilyRole.MEMBER,
      joinedAt: new Date(),
    });

    await family.save();

    invitation.status = InvitationStatus.ACCEPTED;
    await invitation.save();

    return family;
  }

  // Видалення учасника
  async removeMember(familyId: string, memberId: string, userId: string) {
    const family = await this.familyModel.findById(familyId);

    if (!family) {
      throw new NotFoundException('Family not found');
    }

    // Тільки власник або адмін можуть видаляти
    const currentMember = family.members.find((m: any) => m.userId.toString() === userId);
    if (family.ownerId.toString() !== userId && (!currentMember || currentMember.role !== FamilyRole.ADMIN)) {
      throw new ForbiddenException('Only owner or admin can remove members');
    }

    // Не можна видалити власника
    if (family.ownerId.toString() === memberId) {
      throw new BadRequestException('Cannot remove family owner');
    }

    family.members = family.members.filter((m: any) => m.userId.toString() !== memberId);
    return family.save();
  }

  // Зміна ролі учасника
  async updateMemberRole(familyId: string, updateMemberRoleDto: UpdateMemberRoleDto, userId: string) {
    const family = await this.familyModel.findById(familyId);

    if (!family) {
      throw new NotFoundException('Family not found');
    }

    // Тільки власник може змінювати ролі
    if (family.ownerId.toString() !== userId) {
      throw new ForbiddenException('Only owner can change member roles');
    }

    // Не можна змінити роль власника
    if (family.ownerId.toString() === updateMemberRoleDto.memberId) {
      throw new BadRequestException('Cannot change owner role');
    }

    const member = family.members.find((m: any) => m.userId.toString() === updateMemberRoleDto.memberId);

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    member.role = updateMemberRoleDto.role;
    return family.save();
  }

  // Отримання учасників сім'ї
  async getMembers(familyId: string, userId: string) {
    const family = await this.findOne(familyId, userId);
    return family.members;
  }

  // Регенерація коду запрошення
  async regenerateInviteCode(familyId: string, userId: string) {
    const family = await this.familyModel.findById(familyId);

    if (!family) {
      throw new NotFoundException('Family not found');
    }

    if (family.ownerId.toString() !== userId) {
      throw new ForbiddenException('Only owner can regenerate invite code');
    }

    family.inviteCode = this.generateInviteCode();
    return family.save();
  }

  // Вихід із сім'ї
  async leaveFamily(familyId: string, userId: string) {
    const family = await this.familyModel.findById(familyId);

    if (!family) {
      throw new NotFoundException('Family not found');
    }

    // Власник не може вийти, тільки видалити сім'ю
    if (family.ownerId.toString() === userId) {
      throw new BadRequestException('Owner cannot leave family. Delete the family instead.');
    }

    family.members = family.members.filter((m: any) => m.userId.toString() !== userId);
    return family.save();
  }

  // Статистика сім'ї
  async getFamilyStats(familyId: string, userId: string) {
    const family = await this.findOne(familyId, userId);

    return {
      totalMembers: family.members.length,
      roles: {
        owners: family.members.filter((m: any) => m.role === FamilyRole.OWNER).length,
        admins: family.members.filter((m: any) => m.role === FamilyRole.ADMIN).length,
        members: family.members.filter((m: any) => m.role === FamilyRole.MEMBER).length,
      },
      createdAt: family.createdAt,
      inviteCode: family.inviteCode,
    };
  }
}