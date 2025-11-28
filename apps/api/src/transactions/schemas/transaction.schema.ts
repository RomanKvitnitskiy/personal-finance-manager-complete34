import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Transaction extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Category', required: true })
  categoryId: Types.ObjectId;

  @Prop({ required: true, enum: ['income', 'expense'] })
  type: 'income' | 'expense';

  @Prop({ required: true })
  amount: number;

  @Prop({ default: 'USD' })
  currency: string;

  @Prop({ required: true })
  description: string;

  @Prop({ type: Date, required: true })
  date: Date;

  @Prop({ type: Types.ObjectId, ref: 'Family' })
  familyId: Types.ObjectId;

  @Prop()
  notes: string;

  @Prop({ default: 'manual', enum: ['manual', 'automatic', 'recurring'] })
  source: 'manual' | 'automatic' | 'recurring';

  @Prop({ type: Object })
  metadata: {
    location?: string;
    merchant?: string;
    tags?: string[];
    receipt?: string;
  };
}

export const TransactionSchema = SchemaFactory.createForClass(Transaction);

TransactionSchema.index({ userId: 1, date: -1 });
TransactionSchema.index({ categoryId: 1 });
TransactionSchema.index({ type: 1, date: -1 });
TransactionSchema.index({ familyId: 1 });
