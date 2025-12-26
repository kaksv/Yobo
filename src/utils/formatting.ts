import type { Currency } from '../types';

/**
 * Format currency amount with proper decimals and symbol
 */
export const formatCurrency = (
  amount: string | number,
  currency: Currency,
  decimals: number = 2
): string => {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  return `${currency.symbol}${numAmount.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
};

/**
 * Format crypto amount (VERY tokens)
 */
export const formatCrypto = (amount: string | number, decimals: number = 6): string => {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  return `${numAmount.toFixed(decimals)} VERY`;
};

/**
 * Format Ethereum address (show first 6 and last 4 characters)
 */
export const formatAddress = (address: string): string => {
  if (!address) return '';
  if (address.length < 10) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

/**
 * Format timestamp to readable date
 */
export const formatDate = (timestamp: number): string => {
  return new Date(timestamp * 1000).toLocaleString();
};

/**
 * Calculate converted amount based on exchange rate
 */
export const calculateConvertedAmount = (
  amount: string | number,
  exchangeRate: number
): number => {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  return numAmount * exchangeRate;
};

/**
 * Generate unique transaction ID
 */
export const generateTransactionId = (): string => {
  return `RMT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
};

/**
 * Validate Ethereum address
 */
export const isValidAddress = (address: string): boolean => {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
};

/**
 * Convert Wei to Ether
 */
export const weiToEther = (wei: string | bigint): string => {
  const weiBigInt = typeof wei === 'string' ? BigInt(wei) : wei;
  const ether = Number(weiBigInt) / 1e18;
  return ether.toString();
};

/**
 * Convert Ether to Wei
 */
export const etherToWei = (ether: string | number): bigint => {
  const etherNum = typeof ether === 'string' ? parseFloat(ether) : ether;
  return BigInt(Math.floor(etherNum * 1e18));
};

