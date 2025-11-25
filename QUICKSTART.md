# HeshMix Quick Start Guide

## 🚀 Fast Setup (5 minutes)

### 1. Install Dependencies

```bash
npm install
cd frontend && npm install && cd ..
```

### 2. Set Environment

Create `.env`:
```env
PRIVATE_KEY=your_key_here
```

### 3. Compile Circuit

```bash
npm run compile:circuits
```

### 4. Trusted Setup (⚠️ Test Only)

```bash
npm run setup:circuits
```

### 5. Generate Verifier

```bash
npm run generate:verifier
```

### 6. Deploy

```bash
npm run compile
npm run deploy
```

### 7. Setup Frontend

```bash
# Copy circuit files
mkdir -p frontend/public/circuits
cp circuits/build/heshmix.wasm frontend/public/circuits/
cp circuits/build/heshmix_final.zkey frontend/public/circuits/

# Configure
cd frontend
cp .env.local.example .env.local
# Edit .env.local with contract addresses

# Run
npm run dev
```

## 📋 Complete Checklist

- [ ] Node.js 18+ installed
- [ ] circom compiler installed (`npm install -g circom`)
- [ ] `.env` file created with `PRIVATE_KEY`
- [ ] Circuit compiled successfully
- [ ] Trusted setup completed
- [ ] Verifier contract generated
- [ ] Contracts compiled
- [ ] Contracts deployed to zkSync Era
- [ ] Contracts verified on explorer
- [ ] Immutability confirmed (no owner/pause)
- [ ] Circuit files copied to `frontend/public/circuits/`
- [ ] Frontend `.env.local` configured
- [ ] Frontend runs successfully

## ⚠️ Important Notes

1. **Trusted Setup**: Current setup is single-party (unsafe for production)
2. **Private Keys**: Never commit to Git
3. **Testing**: Test thoroughly on testnet first
4. **Audit**: Get contracts audited before mainnet launch

## 📚 Full Documentation

- `README.md` - Complete documentation
- `DEPLOYMENT.md` - Detailed deployment guide

## 🆘 Troubleshooting

**Circuit won't compile?**
- Install circom: `npm install -g circom`
- Check version: `circom --version` (need 2.1.5+)

**Deployment fails?**
- Check ETH balance (need ~0.1-0.5 ETH)
- Verify `.env` file exists with `PRIVATE_KEY`

**Frontend won't build?**
- Ensure circuit files in `frontend/public/circuits/`
- Check environment variables in `.env.local`

---

For detailed instructions, see `DEPLOYMENT.md`

