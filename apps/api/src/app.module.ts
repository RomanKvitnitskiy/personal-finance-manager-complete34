import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { BudgetsModule } from './budgets/budgets.module';
import { TransactionsModule } from './transactions/transactions.module';
import { CategoriesModule } from './categories/categories.module';
import { FamilyModule } from './family/family.module';
import { CurrenciesModule } from './currencies/currencies.module';
import { ReportsModule } from './reports/reports.module';
import { AiModule } from './ai/ai.module';
import { BankingModule } from './banking/banking.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRoot(process.env.MONGODB_URI),
    AuthModule,
    UsersModule,
    BudgetsModule,
    TransactionsModule,
    CategoriesModule,
    FamilyModule,
    CurrenciesModule,
    ReportsModule,
    AiModule,
    BankingModule,
  ],
})
export class AppModule {}
