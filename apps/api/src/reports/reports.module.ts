import { Module } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { TransactionsModule } from '../transactions/transactions.module';
import { BudgetsModule } from '../budgets/budgets.module';

@Module({
  imports: [TransactionsModule, BudgetsModule],
  providers: [ReportsService],
  controllers: [ReportsController],
})
export class ReportsModule {}
