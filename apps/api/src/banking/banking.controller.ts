import { Controller, Get, Post, Delete, Param, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BankingService } from './banking.service';

@Controller('banking')
@UseGuards(JwtAuthGuard)
export class BankingController {
  constructor(private bankingService: BankingService) {}

  @Get('accounts')
  async getAccounts(@Request() req) {
    return this.bankingService.getConnectedAccounts(req.user.userId);
  }

  @Post('accounts/:accountId/sync')
  async syncAccount(@Request() req, @Param('accountId') accountId: string) {
    return this.bankingService.syncAccount(req.user.userId, accountId);
  }

  @Get('banks')
  async getSupportedBanks() {
    return this.bankingService.getSupportedBanks();
  }

  @Post('connect/:bankId')
  async connectBank(@Request() req, @Param('bankId') bankId: string) {
    return this.bankingService.connectBank(req.user.userId, bankId);
  }

  @Delete('accounts/:accountId')
  async disconnectAccount(@Request() req, @Param('accountId') accountId: string) {
    return this.bankingService.disconnectAccount(req.user.userId, accountId);
  }
}
