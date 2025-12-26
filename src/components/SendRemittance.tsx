import { useState, useEffect } from 'react';
import { useWallet } from '../hooks/useWallet';
import type { RemittanceFormData } from '../types';
import { SUPPORTED_CURRENCIES, REMITTANCE_CONFIG } from '../utils/constants';
import { createRemittance, getContractConfig } from '../services/blockchainService';
import { getExchangeRate } from '../services/currencyService';
import { generateTransactionId, isValidAddress, formatCurrency } from '../utils/formatting';
import { Send, ArrowRight, Loader } from 'lucide-react';

export const SendRemittance = () => {
  const { walletState } = useWallet();
  const [formData, setFormData] = useState<RemittanceFormData>({
    receiverAddress: '',
    amount: '',
    senderCurrency: 'USD',
    receiverCurrency: 'EUR',
  });
  const [exchangeRate, setExchangeRate] = useState<number | null>(null);
  const [convertedAmount, setConvertedAmount] = useState<number | null>(null);
  const [fee, setFee] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [contractConfig, setContractConfig] = useState<any>(null);

  // Load contract configuration
  useEffect(() => {
    const loadConfig = async () => {
      const config = await getContractConfig();
      if (config) {
        setContractConfig(config);
        setFee(config.feePercentage);
      }
    };
    loadConfig();
  }, []);

  // Fetch exchange rate when currencies or amount change
  useEffect(() => {
    const fetchExchangeRate = async () => {
      if (!formData.amount || parseFloat(formData.amount) <= 0) {
        setExchangeRate(null);
        setConvertedAmount(null);
        return;
      }

      setIsLoading(true);
      try {
        const rate = await getExchangeRate(formData.senderCurrency, formData.receiverCurrency);
        setExchangeRate(rate.rate);
        setConvertedAmount(parseFloat(formData.amount) * rate.rate);
      } catch (err) {
        console.error('Error fetching exchange rate:', err);
        setError('Failed to fetch exchange rate');
      } finally {
        setIsLoading(false);
      }
    };

    fetchExchangeRate();
  }, [formData.amount, formData.senderCurrency, formData.receiverCurrency]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!walletState.isConnected) {
      setError('Please connect your wallet first');
      return;
    }

    if (!isValidAddress(formData.receiverAddress)) {
      setError('Invalid receiver address');
      return;
    }

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    if (!exchangeRate) {
      setError('Exchange rate not available');
      return;
    }

    setIsSubmitting(true);

    try {
      const transactionId = generateTransactionId();
      
      // Note: In a real app, you'd convert the fiat amount to VERY tokens
      // For now, we're assuming the amount is already in VERY
      await createRemittance(
        formData.receiverAddress,
        formData.amount,
        formData.senderCurrency,
        formData.receiverCurrency,
        exchangeRate,
        transactionId
      );

      setSuccess(`Remittance created! Transaction ID: ${transactionId}`);
      
      // Reset form
      setFormData({
        receiverAddress: '',
        amount: '',
        senderCurrency: 'USD',
        receiverCurrency: 'EUR',
      });
    } catch (err: any) {
      console.error('Error creating remittance:', err);
      setError(err.message || 'Failed to create remittance');
    } finally {
      setIsSubmitting(false);
    }
  };

  const senderCurrencyObj = SUPPORTED_CURRENCIES.find(c => c.code === formData.senderCurrency);
  const receiverCurrencyObj = SUPPORTED_CURRENCIES.find(c => c.code === formData.receiverCurrency);

  return (
    <div className="send-remittance">
      <h2>Send Remittance</h2>
      
      {!walletState.isConnected && (
        <div className="warning-message">
          Please connect your wallet to send remittances
        </div>
      )}

      <form onSubmit={handleSubmit} className="remittance-form">
        <div className="form-group">
          <label htmlFor="receiverAddress">Receiver Address</label>
          <input
            type="text"
            id="receiverAddress"
            value={formData.receiverAddress}
            onChange={(e) => setFormData({ ...formData, receiverAddress: e.target.value })}
            placeholder="0x..."
            required
            disabled={isSubmitting}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="amount">Amount</label>
            <input
              type="number"
              id="amount"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              placeholder="0.00"
              step="0.01"
              min={contractConfig?.minAmount || REMITTANCE_CONFIG.minAmount}
              max={contractConfig?.maxAmount || REMITTANCE_CONFIG.maxAmount}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="senderCurrency">From Currency</label>
            <select
              id="senderCurrency"
              value={formData.senderCurrency}
              onChange={(e) => setFormData({ ...formData, senderCurrency: e.target.value })}
              disabled={isSubmitting}
            >
              {SUPPORTED_CURRENCIES.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.code} - {currency.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="currency-conversion">
          <ArrowRight className="arrow-icon" size={20} />
          {isLoading ? (
            <Loader className="spinner" size={16} />
          ) : exchangeRate && convertedAmount && senderCurrencyObj && receiverCurrencyObj ? (
            <div className="conversion-info">
              <div className="conversion-rate">
                1 {formData.senderCurrency} = {exchangeRate.toFixed(4)} {formData.receiverCurrency}
              </div>
              <div className="converted-amount">
                {formatCurrency(formData.amount, senderCurrencyObj)} → {formatCurrency(convertedAmount, receiverCurrencyObj)}
              </div>
            </div>
          ) : (
            <div className="conversion-placeholder">Enter amount to see conversion</div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="receiverCurrency">To Currency</label>
          <select
            id="receiverCurrency"
            value={formData.receiverCurrency}
            onChange={(e) => setFormData({ ...formData, receiverCurrency: e.target.value })}
            disabled={isSubmitting}
          >
            {SUPPORTED_CURRENCIES.map((currency) => (
              <option key={currency.code} value={currency.code}>
                {currency.code} - {currency.name}
              </option>
            ))}
          </select>
        </div>

        {fee && (
          <div className="fee-info">
            <span>Transaction Fee: {fee}%</span>
          </div>
        )}

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <button
          type="submit"
          className="btn-submit"
          disabled={!walletState.isConnected || isSubmitting || isLoading}
        >
          {isSubmitting ? (
            <>
              <Loader className="spinner" size={16} />
              Processing...
            </>
          ) : (
            <>
              <Send size={16} />
              Send Remittance
            </>
          )}
        </button>
      </form>
    </div>
  );
};

