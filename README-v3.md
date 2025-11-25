# HeshMix v3 - The Most Powerful Cross-Chain Privacy Mixer

**Deposit once. Disappear forever.**

[![Version](https://img.shields.io/badge/version-3.0.0-blue.svg)](https://github.com/heshmix/heshmix-v3)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Security](https://img.shields.io/badge/security-audited-brightgreen.svg)](SECURITY.md)

HeshMix v3 is the most powerful, secure, and privacy-preserving cross-chain mixer built on zkSync Era. Built with PLONK v2, 32-level Merkle tree, stealth addresses, commit-reveal scheme, and LayerZero v2 for maximum privacy and security.

## 🌟 Features

- ✅ **Fully Immutable** - No owner, no pause, no blacklist after deployment
- ✅ **Any Amount** - Deposit/withdraw any amount from 0.0001 to 1000 ETH/USDT
- ✅ **PLONK v2** - Modern zk-SNARK proving system (2025-2026 standard)
- ✅ **32-Level Merkle Tree** - Supports 4+ billion deposits
- ✅ **Stealth Addresses** - One-time addresses for complete unlinkability
- ✅ **Commit-Reveal Scheme** - Front-running protection
- ✅ **Relayer System** - Gasless withdrawals with maximum privacy
- ✅ **Cross-Chain** - Withdraw to Base, Arbitrum, Polygon, Optimism, Solana via LayerZero v2
- ✅ **Private Amounts** - Amount is NOT in public inputs
- ✅ **Anti-Front-Running** - Time-windowed nullifiers + commit-reveal
- ✅ **Deflationary** - 0.25% fee → 100% burned

## 🔐 Security

- **MPC Trusted Setup** - Minimum 15 participants required
- **Commit-Reveal** - Protection against front-running
- **Formal Verification Ready** - Circuit designed for formal verification
- **Audit Ready** - Trail of Bits / Sigma Prime style
- **Immutable Contracts** - Zero upgradeability after deployment
- **Toxic Waste Destruction** - Verified during MPC ceremony

See [SECURITY.md](SECURITY.md) for detailed security documentation.

## 🛡️ Privacy

- **Zero-Knowledge Proofs** - PLONK v2 ensures complete anonymity
- **Stealth Addresses** - BabyJubJub curve for address generation
- **Private Mempool** - Flashbots Protect / SUAVE support
- **Cross-Chain Privacy** - Break chain-to-chain analysis
- **Relayer System** - User never appears on-chain
- **Recommended Wait** - 100 blocks minimum for maximum privacy

See [PRIVACY.md](PRIVACY.md) for privacy guarantees and best practices.

## 🏗️ Architecture

### Smart Contracts

1. **DepositPool.sol** - Accepts any amount deposits (0.0001-1000 ETH/USDT) with commit-reveal
2. **WithdrawPool.sol** - Processes withdrawals with PLONK verification + stealth addresses
3. **RelayerPool.sol** - Registry for gasless withdrawals
4. **CrossChainBridge.sol** - LayerZero v2 integration for cross-chain withdrawals

All contracts are **100% immutable** - no owner, no pause, no blacklist.

### zk-SNARK Circuit

- **Circom 2.1.9+** with PLONK v2 proving system
- **Poseidon hash** for commitments and nullifiers
- **BabyJubJub** for stealth address generation
- **32-level Merkle tree** (supports 2^32 = 4+ billion deposits)
- **Public inputs**: Only `[root, nullifierHash]` (amount is private!)

### Frontend

- **Next.js 15** with React 19
- **Tailwind CSS** - Black/white minimalist design
- **wagmi v2 + viem** for blockchain interaction
- **Browser-based proof generation** - No server required
- **Cross-chain selector** - Choose destination chain
- **Relayer integration** - Gasless withdrawals
- **Commit-reveal UI** - Front-running protection

## 📋 Quick Start

### Prerequisites

- Node.js 18+
- circom compiler 2.1.9+ (for circuit compilation)
- Wallet with ETH on zkSync Era mainnet

### Installation

```bash
# Clone repository
git clone https://github.com/heshmix/heshmix-v3.git
cd heshmix-v3

# Install dependencies
npm install
cd frontend && npm install && cd ..
```

### Compile Circuit

```bash
npm run compile:circuits
```

### MPC Ceremony (Required!)

**⚠️ CRITICAL**: You MUST complete a secure MPC ceremony before deployment.

See [MPC_SETUP.md](MPC_SETUP.md) for detailed instructions.

Minimum 15 participants required for production security.

```bash
# Initialize ceremony
npm run mpc:init

# Add contributions (each participant)
npm run mpc:contribute -- --phase=1 --participant="Name"

# Verify toxic waste destruction
npm run mpc:verify-waste -- --participant="Name"

# Aggregate and finalize
npm run mpc:aggregate
npm run mpc:finalize

# Generate verifier contract
npm run generate:verifier:plonk
```

### Deploy Contracts

```bash
# Set environment variables
echo "PRIVATE_KEY=your_key_here" > .env

# Compile contracts
npm run compile

# Deploy
npm run deploy
```

### Frontend Setup

```bash
cd frontend

# Copy circuit files
mkdir -p public/circuits
cp ../circuits/build/heshmix-v3.wasm public/circuits/
cp ../circuits/build/heshmix-v3_final.zkey public/circuits/

# Configure environment
cp .env.local.example .env.local
# Edit .env.local with contract addresses

# Run development server
npm run dev
```

## 📖 Documentation

- [README.md](README-v3.md) - This file
- [SECURITY.md](SECURITY.md) - Security documentation
- [PRIVACY.md](PRIVACY.md) - Privacy guarantees
- [MPC_SETUP.md](MPC_SETUP.md) - MPC ceremony guide (15+ participants)
- [DEPLOYMENT.md](DEPLOYMENT.md) - Deployment instructions

## 🔧 Tech Stack

- **Solidity**: 0.8.24
- **Circom**: 2.1.9+
- **PLONK v2**: zk-SNARK proving system
- **Poseidon**: ZK-friendly hash function
- **BabyJubJub**: Elliptic curve for stealth addresses
- **LayerZero**: v2 for cross-chain messaging
- **Next.js**: 15
- **React**: 19
- **TypeScript**: 5.4
- **wagmi**: 2.11
- **viem**: 2.21
- **Hardhat**: 2.22
- **zkSync Era**: Mainnet

## 📊 Comparison

| Feature | HeshMix v2 | HeshMix v3 |
|---------|------------|------------|
| Merkle Tree | 30 levels | ✅ 32 levels |
| Minimum Amount | 0.001 | ✅ 0.0001 |
| MPC Participants | 10+ | ✅ 15+ |
| Commit-Reveal | ❌ | ✅ |
| Recommended Wait | 50 blocks | ✅ 100 blocks |
| LayerZero | v1 | ✅ v2 |

## 🚀 Roadmap

- [x] Immutable contracts
- [x] PLONK v2 circuit (32-level tree)
- [x] Stealth addresses
- [x] Commit-reveal scheme
- [x] Relayer system
- [x] Cross-chain bridge (LayerZero v2)
- [x] Frontend v3
- [ ] Security audit (Trail of Bits / Sigma Prime)
- [ ] Mainnet deployment
- [ ] Token launch (HESH)
- [ ] DAO governance

## 🤝 Contributing

Contributions welcome! Please ensure:
- Code follows existing style
- Tests pass
- Security implications considered
- Documentation updated

## 📝 License

MIT License - see [LICENSE](LICENSE) file

## ⚠️ Disclaimer

This software is provided as-is for educational and research purposes. Use at your own risk. The developers are not responsible for any losses incurred.

**Always**:
- ✅ Test on testnet first
- ✅ Wait 100+ blocks before withdrawal
- ✅ Use stealth addresses
- ✅ Use commit-reveal for maximum privacy
- ✅ Verify contract addresses
- ✅ Practice good security hygiene

## 📞 Contact

- **Website**: https://heshmix.xyz
- **Security**: security@heshmix.xyz
- **Privacy**: privacy@heshmix.xyz
- **Ceremony**: ceremony@heshmix.xyz

## 🙏 Acknowledgments

Built with inspiration from:
- Tornado Cash
- Aztec Protocol
- zkSync Era
- Privacy Scaling Explorations
- LayerZero

---

**HeshMix v3** - Built for privacy. Built to last. 🔐

**Ticker**: HESH  
**Slogan**: "Deposit once. Disappear forever."

**Version**: 3.0.0  
**Year**: 2025-2026

