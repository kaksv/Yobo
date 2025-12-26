import { useState, useEffect } from 'react';
import { useWallet } from '../hooks/useWallet';
import type { Transaction } from '../types';
import { getTransaction, getUserTransactions, completeRemittance, cancelRemittance } from '../services/blockchainService';
import { formatAddress, formatDate, formatCrypto } from '../utils/formatting';
import { CheckCircle, XCircle, Clock, Loader } from 'lucide-react';

export const TransactionHistory = () => {
  const { walletState } = useWallet();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [processingTx, setProcessingTx] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (walletState.address) {
      loadTransactions();
    }
  }, [walletState.address]);

  const loadTransactions = async () => {
    if (!walletState.address) return;

    setIsLoading(true);
    setError(null);

    try {
      const txIds = await getUserTransactions(walletState.address);
      const txPromises = txIds.map(id => getTransaction(id));
      const txResults = await Promise.all(txPromises);
      const validTxs = txResults.filter(tx => tx !== null) as Transaction[];
      
      // Sort by timestamp (newest first)
      validTxs.sort((a, b) => b.timestamp - a.timestamp);
      setTransactions(validTxs);
    } catch (err) {
      console.error('Error loading transactions:', err);
      setError('Failed to load transactions');
    } finally {
      setIsLoading(false);
    }
  };

  const handleComplete = async (transactionId: string) => {
    setProcessingTx(transactionId);
    setError(null);

    try {
      await completeRemittance(transactionId);
      await loadTransactions(); // Refresh list
    } catch (err: any) {
      console.error('Error completing transaction:', err);
      setError(err.message || 'Failed to complete transaction');
    } finally {
      setProcessingTx(null);
    }
  };

  const handleCancel = async (transactionId: string) => {
    setProcessingTx(transactionId);
    setError(null);

    try {
      await cancelRemittance(transactionId);
      await loadTransactions(); // Refresh list
    } catch (err: any) {
      console.error('Error cancelling transaction:', err);
      setError(err.message || 'Failed to cancel transaction');
    } finally {
      setProcessingTx(null);
    }
  };

  if (!walletState.isConnected) {
    return (
      <div className="transaction-history">
        <h2>Transaction History</h2>
        <div className="warning-message">Please connect your wallet to view transactions</div>
      </div>
    );
  }

  return (
    <div className="transaction-history">
      <div className="header">
        <h2>Transaction History</h2>
        <button onClick={loadTransactions} className="btn-refresh" disabled={isLoading}>
          {isLoading ? <Loader className="spinner" size={16} /> : 'Refresh'}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {isLoading ? (
        <div className="loading-state">
          <Loader className="spinner" size={24} />
          <p>Loading transactions...</p>
        </div>
      ) : transactions.length === 0 ? (
        <div className="empty-state">
          <p>No transactions found</p>
        </div>
      ) : (
        <div className="transactions-list">
          {transactions.map((tx) => {
            const isSender = tx.sender.toLowerCase() === walletState.address?.toLowerCase();
            const isReceiver = tx.receiver.toLowerCase() === walletState.address?.toLowerCase();
            const canComplete = isReceiver && !tx.completed;
            const canCancel = isSender && !tx.completed;

            return (
              <div key={tx.transactionId} className={`transaction-card ${tx.completed ? 'completed' : 'pending'}`}>
                <div className="transaction-header">
                  <div className="transaction-id">
                    <span className="label">ID:</span>
                    <span className="value">{tx.transactionId}</span>
                  </div>
                  <div className="transaction-status">
                    {tx.completed ? (
                      <CheckCircle className="status-icon completed" size={20} />
                    ) : (
                      <Clock className="status-icon pending" size={20} />
                    )}
                    <span>{tx.completed ? 'Completed' : 'Pending'}</span>
                  </div>
                </div>

                <div className="transaction-details">
                  <div className="detail-row">
                    <span className="label">From:</span>
                    <span className="value">{formatAddress(tx.sender)}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">To:</span>
                    <span className="value">{formatAddress(tx.receiver)}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Amount:</span>
                    <span className="value">{formatCrypto(tx.amount)}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Currency:</span>
                    <span className="value">{tx.senderCurrency} → {tx.receiverCurrency}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Exchange Rate:</span>
                    <span className="value">{parseFloat(tx.exchangeRate).toFixed(4)}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Date:</span>
                    <span className="value">{formatDate(tx.timestamp)}</span>
                  </div>
                </div>

                {!tx.completed && (canComplete || canCancel) && (
                  <div className="transaction-actions">
                    {canComplete && (
                      <button
                        onClick={() => handleComplete(tx.transactionId)}
                        disabled={processingTx === tx.transactionId}
                        className="btn-complete"
                      >
                        {processingTx === tx.transactionId ? (
                          <>
                            <Loader className="spinner" size={16} />
                            Processing...
                          </>
                        ) : (
                          <>
                            <CheckCircle size={16} />
                            Complete & Receive
                          </>
                        )}
                      </button>
                    )}
                    {canCancel && (
                      <button
                        onClick={() => handleCancel(tx.transactionId)}
                        disabled={processingTx === tx.transactionId}
                        className="btn-cancel"
                      >
                        {processingTx === tx.transactionId ? (
                          <>
                            <Loader className="spinner" size={16} />
                            Processing...
                          </>
                        ) : (
                          <>
                            <XCircle size={16} />
                            Cancel
                          </>
                        )}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

