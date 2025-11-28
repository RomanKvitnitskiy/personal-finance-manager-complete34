import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum FamilyRole {
  OWNER = 'owner',
  ADMIN = 'admin',
  MEMBER = 'member',
}

export class FamilyMember {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: String, enum: FamilyRole, default: FamilyRole.MEMBER })
  role: FamilyRole;

  @Prop({ type: Date, default: Date.now })
  joinedAt: Date;
}

@Schema({ timestamps: true })
export class Family extends Document {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true })
  description: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  ownerId: Types.ObjectId;

  @Prop({ type: [{ userId: { type: Types.ObjectId, ref: 'User' }, role: String, joinedAt: Date }], default: [] })
  members: FamilyMember[];

  @Prop({ required: true, unique: true })
  inviteCode: string;

  @Prop({ default: 'USD' })
  currency: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: Object, default: {} })
  settings: {
    allowMembersCreateBudgets?: boolean;
    allowMembersInvite?: boolean;
    requireApprovalForTransactions?: boolean;
  };

  createdAt: Date;
  updatedAt: Date;
}

export const FamilySchema = SchemaFactory.createForClass(Family);

// Indexes
FamilySchema.index({ ownerId: 1 });
FamilySchema.index({ 'members.userId': 1 });
FamilySchema.index({ inviteCode: 1 });
