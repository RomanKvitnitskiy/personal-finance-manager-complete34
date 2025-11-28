import { Controller, Get, Query } from '@nestjs/common';
import { CurrenciesService } from './currencies.service';

@Controller('currencies')
export class CurrenciesController {
  constructor(private currenciesService: CurrenciesService) {}

  @Get()
  getAllCurrencies() {
    return this.currenciesService.getAllCurrencies();
  }

  @Get('rates')
  getExchangeRates(@Query('base') base?: string) {
    return this.currenciesService.getExchangeRates(base || 'USD');
  }

  @Get('convert')
  convert(
    @Query('amount') amount: string,
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    const result = this.currenciesService.convert(parseFloat(amount), from, to);
    return {
      amount: parseFloat(amount),
      from,
      to,
      result: Math.round(result * 100) / 100,
    };
  }

  @Get('info')
  getCurrencyInfo(@Query('code') code: string) {
    return this.currenciesService.getCurrencyInfo(code);
  }
}
