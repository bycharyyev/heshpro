# HeshMix Deployment Guide

Complete step-by-step guide for deploying HeshMix on zkSync Era Mainnet.

## Prerequisites

1. **Node.js 18+** installed
2. **circom** compiler installed globally:
   ```bash
   npm install -g circom
   ```
3. **Wallet** with sufficient ETH on zkSync Era mainnet for:
   - Deployment gas fees (~0.1-0.5 ETH)
   - Initial WithdrawPool funding (optional, for liquidity)
4. **Private key** for deployment wallet

## Step 1: Environment Setup

1. Clone repository:
   ```bash
   git clone <repository-url>
   cd heshmix
   ```

2. Install dependencies:
   ```bash
   npm install
   cd frontend && npm install && cd ..
   ```

3. Create `.env` file in root:
   ```env
   PRIVATE_KEY=your_private_key_without_0x_prefix
   ```

## Step 2: Circuit Compilation

1. Compile Circom circuit:
   ```bash
   npm run compile:circuits
   ```
   
   This generates:
   - `circuits/build/heshmix.r1cs`
   - `circuits/build/heshmix.wasm`
   - `circuits/build/heshmix.sym`

2. Verify compilation succeeded - check `circuits/build/` directory

## Step 3: Trusted Setup

⚠️ **CRITICAL WARNING**: The default setup is single-party and UNSAFE for production.

### For Testing/Development:

```bash
npm run setup:circuits
```

This will:
- Generate Powers of Tau
- Create Groth16 proving key (`heshmix_final.zkey`)
- Export verification key (`verification_key.json`)

**Time**: ~10-30 minutes depending on system

### For Production:

You MUST use a secure multi-party ceremony (MPC):

1. Use a trusted ceremony coordinator
2. Participate with multiple parties
3. Destroy toxic waste after ceremony
4. Use the final zkey from the ceremony

See: https://github.com/privacy-scaling-explorations/mpc-ceremony

## Step 4: Generate Verifier Contract

After trusted setup:

```bash
npm run generate:verifier
```

This creates `contracts/Groth16Verifier.sol` with the actual verification logic.

## Step 5: Compile Smart Contracts

```bash
npm run compile
```

Verify artifacts are generated in `artifacts/` directory.

## Step 6: Deploy Contracts

### Update Deployment Script

Edit `deploy/deploy.ts` if needed:
- Verify USDT address on zkSync Era mainnet
- Adjust initial funding amount for WithdrawPool

### Deploy

```bash
npm run deploy
```

The script will:
1. ✅ Deploy `Groth16Verifier`
2. ✅ Deploy `DepositPool` with USDT address
3. ✅ Deploy `WithdrawPool` with verifier address
4. ✅ Save addresses to `deployments/mainnet.json`

**Expected output:**
```
🚀 Starting HeshMix deployment on zkSync Era Mainnet...
📍 Deployer address: 0x...
💰 Deployer balance: X ETH

🔐 Deploying Groth16 Verifier...
✅ Verifier deployed at: 0x...

💰 Deploying DepositPool...
✅ DepositPool deployed at: 0x...

💸 Deploying WithdrawPool...
✅ WithdrawPool deployed at: 0x...

✅ Deployment complete!
```

### Save Deployment Info

The deployment script automatically saves to `deployments/mainnet.json`:

```json
{
  "network": "zkSync Era Mainnet",
  "chainId": 324,
  "deployedAt": "2025-01-XX...",
  "contracts": {
    "verifier": "0x...",
    "depositPool": "0x...",
    "withdrawPool": "0x...",
    "usdt": "0x493257fD37EDB34451fEEDD6bf2c8FF119969Ca6",
    "burnAddress": "0x000000000000000000000000000000000000dEaD"
  }
}
```

## Step 7: Verify Contracts on Explorer

1. Go to https://explorer.zksync.io
2. Search for each contract address
3. Click "Verify Contract"
4. Upload source code and verify

## Step 8: Verify Immutability

**CRITICAL**: Confirm contracts are immutable:

1. Check `DepositPool.sol`:
   - ❌ No `owner` variable
   - ❌ No `pause()` function
   - ❌ No `blacklist` mapping
   - ✅ All state variables are `immutable`

2. Check `WithdrawPool.sol`:
   - ❌ No `owner` variable
   - ❌ No `pause()` function
   - ❌ No `blacklist` mapping
   - ✅ All state variables are `immutable`

3. Verify on explorer:
   - No owner functions visible
   - No pause functions visible

## Step 9: Fund WithdrawPool (Optional)

For initial liquidity, send ETH/USDT to WithdrawPool:

```bash
# Using MetaMask or other wallet
# Send ETH directly to WithdrawPool address
# Or use USDT transfer function
```

## Step 10: Frontend Deployment

### Prepare Circuit Files

```bash
mkdir -p frontend/public/circuits
cp circuits/build/heshmix.wasm frontend/public/circuits/
cp circuits/build/heshmix_final.zkey frontend/public/circuits/
```

### Configure Environment

1. Copy `.env.local.example` to `.env.local`:
   ```bash
   cd frontend
   cp .env.local.example .env.local
   ```

2. Update `.env.local`:
   ```env
   NEXT_PUBLIC_DEPOSIT_POOL_ADDRESS=0x...
   NEXT_PUBLIC_WITHDRAW_POOL_ADDRESS=0x...
   NEXT_PUBLIC_USDT_ADDRESS=0x493257fD37EDB34451fEEDD6bf2c8FF119969Ca6
   NEXT_PUBLIC_CHAIN_ID=324
   ```

### Build Frontend

```bash
cd frontend
npm run build
```

### Deploy to Vercel

1. Push code to GitHub
2. Connect repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy

Domain: `heshmix.xyz` (configure in Vercel)

## Step 11: Post-Deployment Checklist

- [ ] All contracts deployed and verified
- [ ] Contracts confirmed immutable (no owner/pause)
- [ ] Frontend deployed and accessible
- [ ] Circuit files copied to `frontend/public/circuits/`
- [ ] Environment variables set correctly
- [ ] Test deposit works
- [ ] Test withdrawal works (with test proof)
- [ ] Documentation updated with contract addresses
- [ ] Announcement made (if public launch)

## Troubleshooting

### Circuit Compilation Fails

- Ensure `circom` is installed: `npm install -g circom`
- Check Circom version: `circom --version` (should be 2.1.5+)
- Verify circuit syntax in `circuits/heshmix.circom`

### Trusted Setup Fails

- Ensure sufficient disk space (setup requires ~GB)
- Check Node.js version (18+)
- Increase Node.js memory: `NODE_OPTIONS=--max-old-space-size=4096`

### Deployment Fails

- Check ETH balance (need ~0.1-0.5 ETH)
- Verify private key in `.env`
- Check zkSync Era RPC is accessible
- Review Hardhat config

### Frontend Build Fails

- Ensure all dependencies installed
- Check Node.js version matches frontend requirements
- Verify circuit files exist in `public/circuits/`
- Check environment variables are set

## Security Reminders

1. ⚠️ **Trusted Setup**: Single-party setup is UNSAFE for production
2. ⚠️ **Private Keys**: Never commit private keys to Git
3. ⚠️ **Contract Verification**: Always verify contracts on explorer
4. ⚠️ **Audit**: Get contracts audited before public launch
5. ⚠️ **Testing**: Thoroughly test all functionality on testnet first

## Support

For issues or questions:
- Check README.md
- Review contract code comments
- Open GitHub issue

---

**Remember**: Once deployed, contracts are immutable. Test thoroughly before mainnet deployment!

