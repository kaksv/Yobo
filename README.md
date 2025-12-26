# Very Remittance - Cross-Border Remittance Service

A decentralized cross-border remittance application built on VeryChain using React and Vite.

## Features

- 🌍 **Cross-Border Transfers**: Send money across borders with real-time currency conversion
- 💰 **Low Fees**: Minimal transaction fees compared to traditional remittance services
- ⚡ **Fast Transactions**: Near-instant transfers on VeryChain blockchain
- 🔒 **Secure**: Smart contract-based escrow system ensures secure transactions
- 📱 **User-Friendly**: Modern, responsive UI built with React
- 🔐 **Wallet Integration**: Seamless integration with WePin and MetaMask wallets

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Blockchain**: VeryChain (EVM-compatible)
- **Smart Contracts**: Solidity
- **Web3**: Ethers.js v6
- **Styling**: CSS3 with modern design
- **Icons**: Lucide React

## Prerequisites

- Node.js 18+ and npm
- A Web3 wallet (MetaMask, WePin, or compatible)
- VeryChain network access

## Installation

1. Clone the repository:
```bash
cd remittance-app
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
```

Edit `.env` and update:
- `VITE_REMITTANCE_CONTRACT_ADDRESS`: Deploy the smart contract and add the address here
- `VITE_VERYCHAIN_RPC_URL`: VeryChain RPC endpoint
- `VITE_VERYCHAIN_CHAIN_ID`: VeryChain network chain ID

4. Start the development server:
```bash
npm run dev
```

5. Open your browser and navigate to `http://localhost:5173`

## Smart Contract Deployment

1. Compile the smart contract:
```bash
# Using Hardhat or Remix IDE
npx hardhat compile
```

2. Deploy to VeryChain:
```bash
# Update deployment script with VeryChain network config
npx hardhat run scripts/deploy.js --network verychain
```

3. Update the contract address in `.env` and `src/utils/constants.ts`

## Project Structure

```
remittance-app/
├── src/
│   ├── components/          # React components
│   │   ├── WalletConnect.tsx
│   │   ├── SendRemittance.tsx
│   │   └── TransactionHistory.tsx
│   ├── contracts/           # Smart contracts
│   │   └── Remittance.sol
│   ├── hooks/               # Custom React hooks
│   │   └── useWallet.ts
│   ├── services/            # Business logic services
│   │   ├── blockchainService.ts
│   │   └── currencyService.ts
│   ├── types/               # TypeScript types
│   │   └── index.ts
│   ├── utils/               # Utility functions
│   │   ├── constants.ts
│   │   └── formatting.ts
│   ├── App.tsx
│   └── main.tsx
├── public/
├── .env.example
└── README.md
```

## Usage

### Sending a Remittance

1. Connect your wallet (WePin or MetaMask)
2. Ensure you're connected to VeryChain network
3. Fill in the remittance form:
   - Receiver's wallet address
   - Amount to send
   - Source currency
   - Destination currency
4. Review the exchange rate and converted amount
5. Click "Send Remittance" and confirm the transaction

### Receiving a Remittance

1. Connect your wallet
2. Go to "Transaction History" tab
3. Find pending transactions where you're the receiver
4. Click "Complete & Receive" to claim the funds

### Canceling a Transaction

- As a sender, you can cancel pending transactions before the receiver claims them
- Go to Transaction History and click "Cancel" on pending transactions

## Smart Contract Features

- **Escrow System**: Funds are held in the contract until receiver claims
- **Fee Management**: Configurable transaction fees
- **Transaction Limits**: Min/max amount restrictions
- **Multi-Currency Support**: Track currency pairs for each transaction
- **Exchange Rate Tracking**: Store exchange rates at transaction time

## Configuration

### Supported Currencies

The app supports 12 major currencies:
- USD, EUR, GBP, JPY, CNY, INR, KRW, MXN, BRL, AUD, CAD, SGD

### Network Configuration

Update `src/utils/constants.ts` with your VeryChain network details:
- Chain ID
- RPC URL
- Block Explorer URL
- Native currency (VERY)

## Development

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

### Linting

```bash
npm run lint
```

## Security Considerations

- Always verify smart contract code before deployment
- Use environment variables for sensitive configuration
- Implement proper error handling in production
- Add input validation on all user inputs
- Consider implementing rate limiting
- Add KYC/AML compliance for production use

## Future Enhancements

- [ ] WePin SDK integration for enhanced wallet features
- [ ] Mobile app version
- [ ] Multi-signature support for large transactions
- [ ] Scheduled/Recurring remittances
- [ ] Integration with traditional banking systems
- [ ] Advanced analytics and reporting
- [ ] Multi-language support
- [ ] Push notifications for transaction updates

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- VeryChain Documentation: https://wp.verylabs.io/verychain
- Developer Portal: https://developers.verylabs.io/
- WePin Documentation: https://docs.wepin.io/en

## Disclaimer

This is a demonstration application. For production use, ensure:
- Proper security audits
- Compliance with local regulations
- KYC/AML implementation
- Insurance and risk management
- Professional legal review
