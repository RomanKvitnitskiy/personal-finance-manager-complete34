import { Module } from '@nestjs/common';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';
import { TransactionsModule } from '../transactions/transactions.module';
import { BudgetsModule } from '../budgets/budgets.module';

@Module({
  imports: [TransactionsModule, BudgetsModule],
  providers: [AiService],
  controllers: [AiController],
})
export class AiModule {}
