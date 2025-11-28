import { Injectable } from '@nestjs/common';

@Injectable()
export class CurrenciesService {
  private readonly supportedCurrencies = [
    { code: 'USD', name: 'US Dollar', symbol: '$', flag: '🇺🇸' },
    { code: 'EUR', name: 'Euro', symbol: '€', flag: '🇪🇺' },
    { code: 'GBP', name: 'British Pound', symbol: '£', flag: '🇬🇧' },
    { code: 'JPY', name: 'Japanese Yen', symbol: '¥', flag: '🇯🇵' },
    { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', flag: '🇨🇳' },
    { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', flag: '🇨🇦' },
    { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', flag: '🇦🇺' },
    { code: 'CHF', name: 'Swiss Franc', symbol: 'Fr', flag: '🇨🇭' },
    { code: 'INR', name: 'Indian Rupee', symbol: '₹', flag: '🇮🇳' },
    { code: 'RUB', name: 'Russian Ruble', symbol: '₽', flag: '🇷🇺' },
    { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', flag: '🇧🇷' },
    { code: 'ZAR', name: 'South African Rand', symbol: 'R', flag: '🇿🇦' },
    { code: 'MXN', name: 'Mexican Peso', symbol: '$', flag: '🇲🇽' },
    { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', flag: '🇸🇬' },
    { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$', flag: '🇭🇰' },
    { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr', flag: '🇳🇴' },
    { code: 'SEK', name: 'Swedish Krona', symbol: 'kr', flag: '🇸🇪' },
    { code: 'DKK', name: 'Danish Krone', symbol: 'kr', flag: '🇩🇰' },
    { code: 'PLN', name: 'Polish Zloty', symbol: 'zł', flag: '🇵🇱' },
    { code: 'UAH', name: 'Ukrainian Hryvnia', symbol: '₴', flag: '🇺🇦' },
  ];

  // Mock exchange rates (in production, fetch from API like exchangerate-api.com)
  private readonly mockExchangeRates = {
    USD: 1.0,
    EUR: 0.92,
    GBP: 0.79,
    JPY: 149.50,
    CNY: 7.24,
    CAD: 1.36,
    AUD: 1.53,
    CHF: 0.88,
    INR: 83.12,
    RUB: 92.50,
    BRL: 4.97,
    ZAR: 18.75,
    MXN: 17.08,
    SGD: 1.34,
    HKD: 7.83,
    NOK: 10.87,
    SEK: 10.52,
    DKK: 6.87,
    PLN: 4.02,
    UAH: 36.57,
  };

  getAllCurrencies() {
    return this.supportedCurrencies;
  }

  getExchangeRates(baseCurrency: string = 'USD') {
    const baseRate = this.mockExchangeRates[baseCurrency] || 1;

    const rates = {};
    Object.keys(this.mockExchangeRates).forEach(currency => {
      rates[currency] = this.mockExchangeRates[currency] / baseRate;
    });

    return {
      base: baseCurrency,
      date: new Date().toISOString().split('T')[0],
      rates,
    };
  }

  convert(amount: number, from: string, to: string): number {
    if (from === to) return amount;

    const fromRate = this.mockExchangeRates[from] || 1;
    const toRate = this.mockExchangeRates[to] || 1;

    // Convert to USD first, then to target currency
    const amountInUSD = amount / fromRate;
    return amountInUSD * toRate;
  }

  getCurrencyInfo(code: string) {
    return this.supportedCurrencies.find(c => c.code === code);
  }
}
