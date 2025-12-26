# Quick Start Guide

Get the Very Remittance app running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- A Web3 wallet (MetaMask or WePin) installed in your browser

## Steps

### 1. Install Dependencies

```bash
cd remittance-app
npm install
```

### 2. Configure Environment (Optional for Development)

Create a `.env` file in the root directory:

```env
VITE_REMITTANCE_CONTRACT_ADDRESS=0x0000000000000000000000000000000000000000
VITE_VERYCHAIN_RPC_URL=https://rpc.verychain.io
VITE_VERYCHAIN_CHAIN_ID=0x2701
VITE_VERYCHAIN_EXPLORER_URL=https://explorer.verychain.io
```

**Note**: You'll need to deploy the smart contract first and update the contract address.

### 3. Start Development Server

```bash
npm run dev
```

The app will open at `http://localhost:5173`

### 4. Connect Your Wallet

1. Click "Connect Wallet" in the header
2. Select your wallet (MetaMask/WePin)
3. Approve the connection
4. Switch to VeryChain network if prompted

### 5. Test the Application

#### Send a Remittance (Test Mode)

1. Go to "Send Remittance" tab
2. Enter a receiver address (you can use a test address)
3. Enter an amount
4. Select currencies
5. Review the exchange rate
6. Click "Send Remittance"

**Note**: For actual transactions, you need:
- Deployed smart contract
- VERY tokens in your wallet
- Valid receiver address

#### View Transaction History

1. Go to "Transaction History" tab
2. View all your transactions
3. Complete or cancel pending transactions

## Development Tips

### Hot Reload

The app uses Vite's hot module replacement, so changes reflect immediately.

### Testing Smart Contracts

Before deploying to mainnet:
1. Test on VeryChain testnet (if available)
2. Use small amounts for testing
3. Verify contract on block explorer

### Debugging

- Check browser console for errors
- Use React DevTools for component debugging
- Use MetaMask/WePin transaction logs for blockchain debugging

## Next Steps

1. **Deploy Smart Contract**: See `DEPLOYMENT.md`
2. **Update Contract Address**: Update `.env` with deployed address
3. **Test Transactions**: Send test remittances
4. **Customize**: Modify UI, add features, etc.

## Common Issues

### "No wallet found"
- Install MetaMask or WePin browser extension
- Refresh the page

### "Wrong network"
- Switch to VeryChain network in your wallet
- The app will prompt you to switch

### "Insufficient funds"
- Ensure you have VERY tokens for gas fees
- Check your wallet balance

### "Contract not found"
- Deploy the smart contract first
- Update contract address in `.env`

## Need Help?

- Check `README.md` for detailed documentation
- See `DEPLOYMENT.md` for deployment instructions
- Review VeryChain docs: https://wp.verylabs.io/verychain

