import axios from 'axios';
import type { ExchangeRate } from '../types';

// Free currency exchange API (you can replace with a paid service for production)
const EXCHANGE_API_BASE = 'https://api.exchangerate-api.com/v4/latest';

/**
 * Get exchange rate between two currencies
 */
export const getExchangeRate = async (
  fromCurrency: string,
  toCurrency: string
): Promise<ExchangeRate> => {
  try {
    // For demo purposes, we'll use a free API
    // In production, use a more reliable service like CoinGecko, Fixer.io, or CurrencyLayer
    const response = await axios.get(`${EXCHANGE_API_BASE}/${fromCurrency}`);
    const rate = response.data.rates[toCurrency];

    if (!rate) {
      throw new Error(`Exchange rate not found for ${fromCurrency} to ${toCurrency}`);
    }

    return {
      from: fromCurrency,
      to: toCurrency,
      rate,
      timestamp: Date.now(),
    };
  } catch (error) {
    console.error('Error fetching exchange rate:', error);
    // Fallback: return a mock rate for demo purposes
    // In production, handle this error properly
    return {
      from: fromCurrency,
      to: toCurrency,
      rate: 1.0, // Fallback rate
      timestamp: Date.now(),
    };
  }
};

/**
 * Convert amount from one currency to another
 */
export const convertCurrency = async (
  amount: number,
  fromCurrency: string,
  toCurrency: string
): Promise<number> => {
  if (fromCurrency === toCurrency) {
    return amount;
  }

  const exchangeRate = await getExchangeRate(fromCurrency, toCurrency);
  return amount * exchangeRate.rate;
};

/**
 * Get multiple exchange rates at once
 */
export const getMultipleExchangeRates = async (
  baseCurrency: string,
  targetCurrencies: string[]
): Promise<Record<string, number>> => {
  try {
    const response = await axios.get(`${EXCHANGE_API_BASE}/${baseCurrency}`);
    const rates: Record<string, number> = {};

    targetCurrencies.forEach((currency) => {
      if (response.data.rates[currency]) {
        rates[currency] = response.data.rates[currency];
      }
    });

    return rates;
  } catch (error) {
    console.error('Error fetching multiple exchange rates:', error);
    return {};
  }
};

/**
 * Estimate transaction fee in fiat currency
 * This is a simplified calculation - in production, you'd get real-time gas prices
 */
export const estimateFeeInFiat = async (
  _gasPrice: bigint,
  _gasLimit: number,
  _currency: string
): Promise<number> => {
  // This is a placeholder - you'd need to:
  // 1. Get current VERY token price in the target currency
  // 2. Calculate gas cost in VERY
  // 3. Convert to fiat currency
  // For now, return a mock value
  return 0.5; // Mock fee
};

