import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FamilyService } from './family.service';
import { FamilyController } from './family.controller';
import { Family, FamilySchema } from './schemas/family.schema';
import { FamilyInvitation, FamilyInvitationSchema } from './schemas/family-invitation.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Family.name, schema: FamilySchema },
      { name: FamilyInvitation.name, schema: FamilyInvitationSchema },
    ]),
  ],
  controllers: [FamilyController],
  providers: [FamilyService],
  exports: [FamilyService],
})
export class FamilyModule {}