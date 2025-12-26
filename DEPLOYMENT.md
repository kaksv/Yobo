# Deployment Guide

This guide will help you deploy the Very Remittance smart contract and application.

## Prerequisites

- Node.js 18+ and npm
- A wallet with VERY tokens for gas fees
- Access to VeryChain network
- Hardhat or Remix IDE for contract deployment

## Step 1: Deploy Smart Contract

### Option A: Using Hardhat

1. Install Hardhat:
```bash
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
```

2. Create `hardhat.config.js`:
```javascript
require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    verychain: {
      url: process.env.VERYCHAIN_RPC_URL || "https://rpc.verychain.io",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 9981, // Update with actual VeryChain chain ID
    }
  }
};
```

3. Create `scripts/deploy.js`:
```javascript
const hre = require("hardhat");

async function main() {
  const feePercentage = 50; // 0.5% in basis points
  const minAmount = hre.ethers.parseEther("0.001");
  const maxAmount = hre.ethers.parseEther("10000");

  const Remittance = await hre.ethers.getContractFactory("Remittance");
  const remittance = await Remittance.deploy(feePercentage, minAmount, maxAmount);

  await remittance.waitForDeployment();

  console.log("Remittance deployed to:", await remittance.getAddress());
  console.log("Deployment transaction:", remittance.deploymentTransaction()?.hash);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
```

4. Deploy:
```bash
PRIVATE_KEY=your_private_key VERYCHAIN_RPC_URL=https://rpc.verychain.io npx hardhat run scripts/deploy.js --network verychain
```

### Option B: Using Remix IDE

1. Go to https://remix.ethereum.org
2. Create a new file `Remittance.sol` and paste the contract code
3. Compile the contract (Solidity version 0.8.20)
4. Go to Deploy tab
5. Select "Injected Provider" (MetaMask/WePin)
6. Switch to VeryChain network
7. Set constructor parameters:
   - `_feePercentage`: 50
   - `_minAmount`: 1000000000000000 (0.001 in Wei)
   - `_maxAmount`: 10000000000000000000000 (10000 in Wei)
8. Click "Deploy"
9. Copy the deployed contract address

## Step 2: Update Configuration

1. Update `.env` file:
```env
VITE_REMITTANCE_CONTRACT_ADDRESS=0xYourDeployedContractAddress
VITE_VERYCHAIN_RPC_URL=https://rpc.verychain.io
VITE_VERYCHAIN_CHAIN_ID=0x2701
VITE_VERYCHAIN_EXPLORER_URL=https://explorer.verychain.io
```

2. Update `src/utils/constants.ts` if needed (or rely on environment variables)

## Step 3: Verify Contract (Optional but Recommended)

### Using Hardhat Verify Plugin

1. Install:
```bash
npm install --save-dev @nomicfoundation/hardhat-verify
```

2. Add to `hardhat.config.js`:
```javascript
require("@nomicfoundation/hardhat-verify");

module.exports = {
  // ... existing config
  etherscan: {
    apiKey: {
      verychain: "your-api-key" // If VeryChain has an explorer API
    }
  }
};
```

3. Verify:
```bash
npx hardhat verify --network verychain CONTRACT_ADDRESS 50 1000000000000000 10000000000000000000000
```

## Step 4: Build Frontend

```bash
npm run build
```

This creates a `dist` folder with production-ready files.

## Step 5: Deploy Frontend

### Option A: Vercel

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
vercel
```

3. Add environment variables in Vercel dashboard

### Option B: Netlify

1. Install Netlify CLI:
```bash
npm i -g netlify-cli
```

2. Deploy:
```bash
netlify deploy --prod
```

3. Add environment variables in Netlify dashboard

### Option C: Traditional Hosting

1. Upload `dist` folder contents to your web server
2. Configure server to serve `index.html` for all routes
3. Set environment variables on your hosting platform

## Step 6: Test Deployment

1. Open your deployed application
2. Connect wallet (MetaMask/WePin)
3. Switch to VeryChain network
4. Test sending a small remittance
5. Verify transaction on block explorer

## Security Checklist

- [ ] Smart contract audited
- [ ] Environment variables secured
- [ ] Private keys never committed to git
- [ ] Contract address verified on explorer
- [ ] Frontend built with production optimizations
- [ ] HTTPS enabled
- [ ] Error handling tested
- [ ] Transaction limits verified

## Troubleshooting

### Contract Deployment Fails

- Check you have enough VERY tokens for gas
- Verify RPC URL is correct
- Ensure network chain ID matches

### Frontend Can't Connect to Contract

- Verify contract address in `.env`
- Check RPC URL is accessible
- Ensure contract ABI matches deployed contract

### Transactions Failing

- Verify user has enough balance
- Check transaction limits (min/max)
- Ensure receiver address is valid
- Verify network is VeryChain

## Support

For issues:
- VeryChain Docs: https://wp.verylabs.io/verychain
- Developer Portal: https://developers.verylabs.io/

