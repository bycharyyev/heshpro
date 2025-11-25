# HeshMix v2 Privacy Documentation

## Privacy Guarantees

HeshMix v2 provides strong privacy guarantees through multiple cryptographic techniques:

1. **Zero-Knowledge Proofs** - PLONK v2 ensures withdrawal proofs reveal nothing
2. **Stealth Addresses** - One-time addresses prevent linkability
3. **Private Amounts** - Amount is NOT in public inputs
4. **Merkle Tree Privacy** - Commitment hashing hides deposit details
5. **Relayer System** - Gasless withdrawals break on-chain linkability

## Privacy Model

### Deposit Privacy
- User generates random `secret` and `nullifier` client-side
- Commitment = Poseidon(secret, nullifier) is published
- Actual amount and identity are hidden
- Only commitment hash appears on-chain

### Withdrawal Privacy
- User generates zk-proof proving:
  - Commitment exists in Merkle tree
  - Nullifier hasn't been used
  - Stealth address is valid
- Amount is **NOT** in public inputs
- Recipient address is stealth (one-time use)
- Relayer can submit on user's behalf

### Stealth Addresses

Stealth addresses are generated from a viewing key:
- User derives viewing key from secret
- Stealth address = f(viewingKey)
- Each withdrawal uses a new stealth address
- Addresses cannot be linked to deposits

**Technical Implementation:**
```
viewingKey = Poseidon(secret)
stealthAddress = BabyJubJub.Point(viewingKey * G)
```

### What is Public?

**On-Chain (Public):**
- ✅ Commitment hash (cannot reveal secret/nullifier)
- ✅ Nullifier hash (cannot reveal nullifier)
- ✅ Merkle root (aggregate of all commitments)
- ✅ Stealth address (one-time use, unlinkable)

**Private (Zero-Knowledge):**
- ❌ User identity
- ❌ Deposit amount
- ❌ Secret
- ❌ Nullifier
- ❌ Merkle path details

## Privacy Threats & Mitigations

### 1. Blockchain Analysis
**Threat**: Linking deposits to withdrawals via timing/amount patterns

**Mitigation:**
- Stealth addresses break recipient linkability
- Relayer system breaks transaction origin
- Any amount withdrawals prevent amount matching
- Recommended 50+ block wait time

### 2. Network Analysis
**Threat**: IP address tracking, network surveillance

**Mitigation:**
- Use VPN/Tor for transactions
- Relayer system hides user IP
- Private mempool support (Flashbots/SUAVE)

### 3. Timing Analysis
**Threat**: Correlating deposit and withdrawal timing

**Mitigation:**
- Random wait times (minimum 50 blocks recommended)
- Batch processing breaks timing correlation
- Multiple deposits/withdrawals per user

### 4. Amount Correlation
**Threat**: Matching deposit and withdrawal amounts

**Mitigation:**
- Amount is NOT in public inputs
- Any amount support (0.001-1000 ETH)
- Split withdrawals across multiple transactions

### 5. Metadata Leakage
**Threat**: Browser fingerprints, transaction metadata

**Mitigation:**
- Client-side proof generation
- No server-side tracking
- Open-source code for audit

## Privacy Best Practices

### For Users
1. ✅ Wait 50+ blocks between deposit and withdrawal
2. ✅ Use different stealth address for each withdrawal
3. ✅ Use relayer for maximum privacy
4. ✅ Use VPN/Tor when interacting
5. ✅ Mix multiple amounts to break patterns
6. ✅ Avoid linking addresses through other protocols

### Privacy Score

HeshMix v2 provides:
- **Deposit Privacy**: ⭐⭐⭐⭐⭐ (5/5)
- **Withdrawal Privacy**: ⭐⭐⭐⭐⭐ (5/5)
- **Cross-Chain Privacy**: ⭐⭐⭐⭐⭐ (5/5)
- **Network Privacy**: ⭐⭐⭐⭐ (4/5) - depends on user practices

## Advanced Privacy Features

### Relayer System
- User signs withdrawal authorization
- Relayer submits transaction
- User never appears on-chain
- Maximum privacy achieved

### Cross-Chain Privacy
- Withdraw to different chains
- Breaks cross-chain analysis
- LayerZero ensures message privacy
- Separate nullifier registries per chain

### Private Mempool Support
- Flashbots Protect integration
- SUAVE compatibility (planned)
- MEV protection
- Front-running prevention

## Limitations

### What HeshMix CAN Protect
- ✅ Transaction amounts
- ✅ User identities
- ✅ Deposit/withdrawal links
- ✅ Cross-chain analysis
- ✅ Timing correlation (with best practices)

### What HeshMix CANNOT Protect
- ❌ Your private keys (store securely!)
- ❌ IP address (use VPN/Tor)
- ❌ Browser fingerprints (use privacy tools)
- ❌ Off-chain metadata (be careful)
- ❌ Social engineering attacks

## Compliance

HeshMix v2 is a privacy tool, not a compliance tool. Users are responsible for:
- Complying with local regulations
- KYC/AML requirements where applicable
- Tax reporting obligations

## Privacy Comparison

| Feature | HeshMix v2 | Tornado Cash | Aztec Protocol |
|---------|------------|--------------|----------------|
| Zero-Knowledge | ✅ PLONK v2 | ✅ Groth16 | ✅ PLONK |
| Stealth Addresses | ✅ | ❌ | ✅ |
| Relayer System | ✅ | ❌ | ✅ |
| Cross-Chain | ✅ | ❌ | ✅ |
| Any Amount | ✅ | ❌ | ✅ |
| Private Amount | ✅ | ❌ | ✅ |

## Technical Details

### Commitment Scheme
```
commitment = Poseidon(secret, nullifier)
```

### Nullifier Scheme
```
nullifierHash = Poseidon(nullifier)
```

### Stealth Address
```
viewingKey = Poseidon(secret)
stealthAddress = BabyJubJub.Point(viewingKey * G)
```

### Proof System
- **Proving System**: PLONK v2
- **Trusted Setup**: MPC ceremony (10+ parties)
- **Circuit Size**: Optimized for browser proof generation
- **Public Inputs**: Only [root, nullifierHash]

## Privacy Policy

HeshMix v2:
- ✅ Does not collect user data
- ✅ Does not use analytics
- ✅ Does not track users
- ✅ Open-source code
- ✅ No backend servers
- ✅ Client-side proof generation

## Questions?

For privacy questions: privacy@heshmix.xyz

---

**Remember**: Privacy is a process, not a product. Always practice good privacy hygiene!

