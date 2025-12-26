import { ethers } from 'ethers';
import type { Transaction } from '../types';
import { REMITTANCE_CONFIG, VERYCHAIN_NETWORK } from '../utils/constants';

// Remittance contract ABI (simplified - you'll need the full ABI after deployment)
export const REMITTANCE_ABI = [
  'function createRemittance(address _receiver, string memory _senderCurrency, string memory _receiverCurrency, uint256 _exchangeRate, string memory _transactionId) external payable',
  'function completeRemittance(string memory _transactionId) external',
  'function cancelRemittance(string memory _transactionId) external',
  'function getTransaction(string memory _transactionId) view returns (tuple(address sender, address receiver, uint256 amount, string senderCurrency, string receiverCurrency, uint256 exchangeRate, uint256 timestamp, bool completed, string transactionId))',
  'function getUserTransactions(address _user) view returns (string[] memory)',
  'function feePercentage() view returns (uint256)',
  'function minAmount() view returns (uint256)',
  'function maxAmount() view returns (uint256)',
  'event RemittanceCreated(string indexed transactionId, address indexed sender, address indexed receiver, uint256 amount, string senderCurrency, string receiverCurrency)',
  'event RemittanceCompleted(string indexed transactionId, address indexed receiver, uint256 amount)',
];

/**
 * Get provider instance
 */
export const getProvider = (): ethers.BrowserProvider | ethers.JsonRpcProvider => {
  if (typeof window !== 'undefined' && window.ethereum) {
    return new ethers.BrowserProvider(window.ethereum);
  }
  // Fallback to RPC provider
  return new ethers.JsonRpcProvider(VERYCHAIN_NETWORK.rpcUrls[0]);
};

/**
 * Get signer from provider
 */
export const getSigner = async (): Promise<ethers.JsonRpcSigner> => {
  const provider = getProvider();
  if (provider instanceof ethers.BrowserProvider) {
    return await provider.getSigner();
  }
  throw new Error('No wallet connected');
};

/**
 * Get contract instance
 */
export const getRemittanceContract = async (): Promise<ethers.Contract> => {
  const signer = await getSigner();
  return new ethers.Contract(REMITTANCE_CONFIG.contractAddress, REMITTANCE_ABI, signer);
};

/**
 * Create a new remittance transaction
 */
export const createRemittance = async (
  receiverAddress: string,
  amount: string,
  senderCurrency: string,
  receiverCurrency: string,
  exchangeRate: number,
  transactionId: string
): Promise<ethers.ContractTransactionResponse> => {
  const contract = await getRemittanceContract();
  const amountWei = ethers.parseEther(amount);
  const exchangeRateScaled = BigInt(Math.floor(exchangeRate * 1e18)); // Scale to 18 decimals

  return await contract.createRemittance(
    receiverAddress,
    senderCurrency,
    receiverCurrency,
    exchangeRateScaled,
    transactionId,
    { value: amountWei }
  );
};

/**
 * Complete a remittance transaction
 */
export const completeRemittance = async (
  transactionId: string
): Promise<ethers.ContractTransactionResponse> => {
  const contract = await getRemittanceContract();
  return await contract.completeRemittance(transactionId);
};

/**
 * Cancel a remittance transaction
 */
export const cancelRemittance = async (
  transactionId: string
): Promise<ethers.ContractTransactionResponse> => {
  const contract = await getRemittanceContract();
  return await contract.cancelRemittance(transactionId);
};

/**
 * Get transaction details from blockchain
 */
export const getTransaction = async (transactionId: string): Promise<Transaction | null> => {
  try {
    const provider = getProvider();
    const contract = new ethers.Contract(
      REMITTANCE_CONFIG.contractAddress,
      REMITTANCE_ABI,
      provider
    );

    const tx = await contract.getTransaction(transactionId);
    
    // Check if transaction exists
    if (!tx || tx.transactionId === '') {
      return null;
    }

    return {
      transactionId: tx.transactionId,
      sender: tx.sender,
      receiver: tx.receiver,
      amount: ethers.formatEther(tx.amount),
      senderCurrency: tx.senderCurrency,
      receiverCurrency: tx.receiverCurrency,
      exchangeRate: (Number(tx.exchangeRate) / 1e18).toString(),
      timestamp: Number(tx.timestamp),
      completed: tx.completed,
    };
  } catch (error) {
    console.error('Error fetching transaction:', error);
    return null;
  }
};

/**
 * Get user's transaction history
 */
export const getUserTransactions = async (userAddress: string): Promise<string[]> => {
  try {
    const provider = getProvider();
    const contract = new ethers.Contract(
      REMITTANCE_CONFIG.contractAddress,
      REMITTANCE_ABI,
      provider
    );

    return await contract.getUserTransactions(userAddress);
  } catch (error) {
    console.error('Error fetching user transactions:', error);
    return [];
  }
};

/**
 * Get contract configuration
 */
export const getContractConfig = async () => {
  try {
    const provider = getProvider();
    const contract = new ethers.Contract(
      REMITTANCE_CONFIG.contractAddress,
      REMITTANCE_ABI,
      provider
    );

    const [feePercentage, minAmount, maxAmount] = await Promise.all([
      contract.feePercentage(),
      contract.minAmount(),
      contract.maxAmount(),
    ]);

    return {
      feePercentage: Number(feePercentage) / 100, // Convert from basis points to percentage
      minAmount: ethers.formatEther(minAmount),
      maxAmount: ethers.formatEther(maxAmount),
    };
  } catch (error) {
    console.error('Error fetching contract config:', error);
    return null;
  }
};

/**
 * Check if VeryChain network is connected
 */
export const checkVeryChainNetwork = async (): Promise<boolean> => {
  if (typeof window === 'undefined' || !window.ethereum) {
    return false;
  }

  try {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const network = await provider.getNetwork();
    return Number(network.chainId) === VERYCHAIN_NETWORK.chainId;
  } catch (error) {
    console.error('Error checking network:', error);
    return false;
  }
};

/**
 * Switch to VeryChain network
 */
export const switchToVeryChain = async (): Promise<void> => {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('No wallet found');
  }

  try {
    await window.ethereum.request({
      method: 'wallet_addEthereumChain',
      params: [VERYCHAIN_NETWORK],
    });
  } catch (error: any) {
    // If the chain is already added, try to switch
    if (error.code === 4902) {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${VERYCHAIN_NETWORK.chainId.toString(16)}` }],
      });
    } else {
      throw error;
    }
  }
};

// Extend Window interface for TypeScript
declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: any[] }) => Promise<any>;
      isMetaMask?: boolean;
      on?: (event: string, callback: (...args: any[]) => void) => void;
      removeAllListeners?: (event?: string) => void;
    };
  }
}

