# HeshMix v2 Security Documentation

## Overview

HeshMix v2 is designed with security as the top priority. This document outlines the security measures, threat model, and best practices.

## Security Principles

1. **Immutable Contracts** - No owner, no pause, no blacklist after deployment
2. **Zero-Knowledge Privacy** - PLONK v2 zk-SNARK proofs ensure complete anonymity
3. **Multi-Party Trusted Setup** - Minimum 10 participants for MPC ceremony
4. **Stealth Addresses** - One-time use addresses prevent linkability
5. **Anti-Front-Running** - Time-windowed nullifier checks
6. **Deflationary Economics** - 0.25% fee → 100% burned

## Threat Model

### Attack Vectors

#### 1. Front-Running Attacks
**Mitigation:**
- Time-windowed nullifier checks (5-minute windows)
- Stealth addresses prevent MEV extraction
- Relayer system allows private mempool usage (Flashbots Protect / SUAVE)

#### 2. Double-Spending
**Mitigation:**
- Nullifier hash system prevents reuse
- On-chain nullifier registry
- Cross-chain nullifier tracking

#### 3. Timing Attacks
**Mitigation:**
- Block number and timestamp checks
- Recommended minimum 50 block wait time before withdrawal
- Time-windowed nullifier validation

#### 4. Sandwich Attacks
**Mitigation:**
- Private mempool support
- Relayer system with Flashbots integration
- Stealth addresses make targeting difficult

#### 5. MEV Extraction
**Mitigation:**
- Stealth addresses prevent recipient identification
- Relayer system enables private transactions
- Zero-knowledge proofs hide amounts and identities

#### 6. Trusted Setup Corruption
**Mitigation:**
- Multi-party ceremony (minimum 10 participants)
- Toxic waste destruction verification
- Transparent ceremony transcript

## Smart Contract Security

### DepositPool.sol
- ✅ No owner functions
- ✅ No pause mechanism
- ✅ Immutable parameters
- ✅ Amount validation (0.001 - 1000 ETH/USDT)
- ✅ Fee burning to address(0)

### WithdrawPool.sol
- ✅ PLONK proof verification
- ✅ Nullifier double-spend prevention
- ✅ Front-running protection
- ✅ Stealth address support
- ✅ Relayer integration

### RelayerPool.sol
- ✅ Stake-based relayer registration
- ✅ Relayer reputation system
- ✅ Slashing conditions (future upgrade)

### CrossChainBridge.sol
- ✅ LayerZero integration
- ✅ Cross-chain nullifier tracking
- ✅ Proof verification on destination chains

## Circuit Security

### PLONK v2 Circuit
- **Merkle Tree**: 30 levels (2^30 = 1+ billion capacity)
- **Hash Function**: Poseidon (ZK-friendly)
- **Public Inputs**: Only [root, nullifierHash] (amount is private)
- **Stealth Addresses**: BabyJubJub curve for address generation

### Circuit Verification
- ✅ Formal verification recommended
- ✅ Third-party audit required before mainnet
- ✅ Public circuit code for transparency

## Trusted Setup Security

### MPC Ceremony Requirements
1. **Minimum 10 participants** - Distributed trust
2. **Toxic waste destruction** - Must be verified
3. **Ceremony transcript** - Public transparency
4. **Independent verification** - Multiple parties verify

### Toxic Waste
- ⚠️ **CRITICAL**: Toxic waste allows proof forgery
- Each participant must destroy their toxic waste
- Ceremony coordinator must verify destruction
- Public ceremony transcript proves transparency

## Best Practices

### For Users
1. ✅ Wait minimum 50 blocks after deposit before withdrawal
2. ✅ Use stealth addresses for withdrawals
3. ✅ Use relayer for gasless, private withdrawals
4. ✅ Verify contract addresses before interacting
5. ✅ Save secret and nullifier securely

### For Developers
1. ✅ Audit all smart contracts before deployment
2. ✅ Verify circuit logic matches specifications
3. ✅ Test thoroughly on testnet
4. ✅ Use formal verification tools
5. ✅ Monitor for vulnerabilities

## Audit Status

### Planned Audits
- [ ] OpenZeppelin Defender audit
- [ ] Sigma Prime security review
- [ ] Circuit formal verification
- [ ] Economic security audit
- [ ] Cross-chain bridge audit

## Bug Bounty

HeshMix v2 will launch a bug bounty program after mainnet deployment. Details TBD.

## Security Contact

For security issues, please email: security@heshmix.xyz

**DO NOT** open public GitHub issues for security vulnerabilities.

## Disclosure Policy

1. Responsible disclosure required
2. Allow 90 days for fixes
3. Public disclosure after fix deployment
4. Recognition in security acknowledgments

## References

- [zk-SNARK Security Best Practices](https://docs.circom.io/)
- [PLONK Protocol](https://eprint.iacr.org/2019/953)
- [Tornado Cash Security Model](https://tornado.cash/)
- [Aztec Protocol Security](https://aztec.network/)

---

**Last Updated**: 2025-01-XX
**Version**: 2.0.0

