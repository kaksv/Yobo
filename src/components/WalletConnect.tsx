import { useWallet } from '../hooks/useWallet';
import { formatAddress, formatCrypto } from '../utils/formatting';
import { LogIn, LogOut, Wallet } from 'lucide-react';

export const WalletConnect = () => {
  const { walletState, isConnecting, error, connectWallet, disconnectWallet } = useWallet();

  if (walletState.isConnected) {
    return (
      <div className="wallet-connected">
        <div className="wallet-info">
          <Wallet className="wallet-icon" size={20} />
          <div className="wallet-details">
            <div className="wallet-address">{formatAddress(walletState.address!)}</div>
            {walletState.balance && (
              <div className="wallet-balance">{formatCrypto(walletState.balance)}</div>
            )}
          </div>
        </div>
        <button onClick={disconnectWallet} className="btn-disconnect">
          <LogOut size={16} />
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <div className="wallet-connect">
      <button
        onClick={connectWallet}
        disabled={isConnecting}
        className="btn-connect"
      >
        <LogIn size={16} />
        {isConnecting ? 'Connecting...' : 'Connect Wallet'}
      </button>
      {error && <div className="error-message">{error}</div>}
    </div>
  );
};

