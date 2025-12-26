import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import type { WalletState } from '../types';
import { getProvider, checkVeryChainNetwork, switchToVeryChain } from '../services/blockchainService';

export const useWallet = () => {
  const [walletState, setWalletState] = useState<WalletState>({
    address: null,
    isConnected: false,
    balance: null,
    chainId: null,
  });
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check if wallet is already connected
  useEffect(() => {
    const checkConnection = async () => {
      if (typeof window !== 'undefined' && window.ethereum) {
        try {
          const provider = new ethers.BrowserProvider(window.ethereum);
          const accounts = await provider.listAccounts();
          
          if (accounts.length > 0) {
            const signer = await provider.getSigner();
            const address = await signer.getAddress();
            const balance = await provider.getBalance(address);
            const network = await provider.getNetwork();

            setWalletState({
              address,
              isConnected: true,
              balance: ethers.formatEther(balance),
              chainId: Number(network.chainId),
            });
          }
        } catch (err) {
          console.error('Error checking wallet connection:', err);
        }
      }
    };

    checkConnection();

    // Listen for account changes
    if (window.ethereum && window.ethereum.on) {
      window.ethereum.on('accountsChanged', (accounts: string[]) => {
        if (accounts.length === 0) {
          setWalletState({
            address: null,
            isConnected: false,
            balance: null,
            chainId: null,
          });
        } else {
          checkConnection();
        }
      });

      window.ethereum.on('chainChanged', () => {
        checkConnection();
      });
    }

    return () => {
      if (window.ethereum && window.ethereum.removeAllListeners) {
        window.ethereum.removeAllListeners('accountsChanged');
        window.ethereum.removeAllListeners('chainChanged');
      }
    };
  }, []);

  // Connect wallet
  const connectWallet = useCallback(async () => {
    if (typeof window === 'undefined' || !window.ethereum) {
      setError('Please install a Web3 wallet like MetaMask or WePin');
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      // Check if VeryChain network is connected
      const isVeryChain = await checkVeryChainNetwork();
      
      if (!isVeryChain) {
        // Try to switch to VeryChain
        await switchToVeryChain();
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send('eth_requestAccounts', []);
      
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      const balance = await provider.getBalance(address);
      const network = await provider.getNetwork();

      setWalletState({
        address,
        isConnected: true,
        balance: ethers.formatEther(balance),
        chainId: Number(network.chainId),
      });
    } catch (err: any) {
      console.error('Error connecting wallet:', err);
      setError(err.message || 'Failed to connect wallet');
    } finally {
      setIsConnecting(false);
    }
  }, []);

  // Disconnect wallet
  const disconnectWallet = useCallback(() => {
    setWalletState({
      address: null,
      isConnected: false,
      balance: null,
      chainId: null,
    });
    setError(null);
  }, []);

  // Refresh balance
  const refreshBalance = useCallback(async () => {
    if (!walletState.address) return;

    try {
      const provider = getProvider();
      const balance = await provider.getBalance(walletState.address);
      setWalletState((prev) => ({
        ...prev,
        balance: ethers.formatEther(balance),
      }));
    } catch (err) {
      console.error('Error refreshing balance:', err);
    }
  }, [walletState.address]);

  return {
    walletState,
    isConnecting,
    error,
    connectWallet,
    disconnectWallet,
    refreshBalance,
  };
};

