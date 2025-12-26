export interface Transaction {
  transactionId: string;
  sender: string;
  receiver: string;
  amount: string;
  senderCurrency: string;
  receiverCurrency: string;
  exchangeRate: string;
  timestamp: number;
  completed: boolean;
}

export interface Currency {
  code: string;
  name: string;
  symbol: string;
}

export interface ExchangeRate {
  from: string;
  to: string;
  rate: number;
  timestamp: number;
}

export interface RemittanceFormData {
  receiverAddress: string;
  amount: string;
  senderCurrency: string;
  receiverCurrency: string;
}

export interface WalletState {
  address: string | null;
  isConnected: boolean;
  balance: string | null;
  chainId: number | null;
}

