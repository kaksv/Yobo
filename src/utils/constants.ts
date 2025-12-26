// VeryChain network configuration
export const VERYCHAIN_NETWORK = {
  chainId: import.meta.env.VITE_VERYCHAIN_CHAIN_ID 
    ? parseInt(import.meta.env.VITE_VERYCHAIN_CHAIN_ID, 16) 
    : 0x2701, // VeryChain mainnet (default)
  chainName: 'VeryChain',
  nativeCurrency: {
    name: 'VERY',
    symbol: 'VERY',
    decimals: 18,
  },
  rpcUrls: [
    import.meta.env.VITE_VERYCHAIN_RPC_URL || 'https://rpc.verylabs.io'
  ],
  blockExplorerUrls: [
    import.meta.env.VITE_VERYCHAIN_EXPLORER_URL || 'https://veryscan.io'
  ],
};

// Supported currencies
export const SUPPORTED_CURRENCIES = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩' },
  { code: 'MXN', name: 'Mexican Peso', symbol: '$' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$' },
];

// Remittance contract configuration
export const REMITTANCE_CONFIG = {
  contractAddress: import.meta.env.VITE_REMITTANCE_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000',
  feePercentage: 50, // 0.5% in basis points
  minAmount: '0.001', // Minimum amount in VERY
  maxAmount: '10000', // Maximum amount in VERY
};

// Transaction status
export const TRANSACTION_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;

