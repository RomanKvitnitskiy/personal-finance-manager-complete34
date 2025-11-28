import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Budget extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Category', required: true })
  categoryId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  amount: number;

  @Prop({ default: 0 })
  spent: number;

  @Prop({ default: 0 })
  remaining: number;

  @Prop({ required: true })
  period: string; // Format: YYYY-MM

  @Prop({ default: 'USD' })
  currency: string;

  @Prop({ type: Types.ObjectId, ref: 'Family', required: false })
  familyId?: Types.ObjectId;

  @Prop()
  description: string;

  @Prop({ default: true })
  alertEnabled: boolean;

  @Prop({ default: 80 })
  alertThreshold: number; // Percentage
}

export const BudgetSchema = SchemaFactory.createForClass(Budget);

BudgetSchema.index({ userId: 1, period: -1 });
BudgetSchema.index({ categoryId: 1, period: 1 });
BudgetSchema.index({ familyId: 1 });
