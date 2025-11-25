# HeshMix v2 MPC Ceremony Setup Guide

## Overview

Multi-Party Computation (MPC) ceremony is **CRITICAL** for HeshMix v2 security. This guide walks through the complete setup process.

## Requirements

- **Minimum Participants**: 10
- **Recommended Participants**: 20+
- **Circuit**: heshmix-v2.circom (30-level Merkle tree)
- **Proving System**: PLONK v2
- **Trusted Setup Tool**: snarkjs

## Phase 1: Preparation

### 1.1 Compile Circuit

```bash
npm run compile:circuits
```

This generates:
- `circuits/build/heshmix-v2.r1cs` - Constraint system
- `circuits/build/heshmix-v2.wasm` - WASM for proof generation

### 1.2 Initialize Ceremony

```bash
npm run mpc:init
```

This creates:
- `ceremony/` directory
- `ceremony/pot30_0000.ptau` - Initial Powers of Tau file
- `ceremony/config.json` - Ceremony configuration

## Phase 2: Participant Recruitment

### 2.1 Minimum Participants

**Required**: 10 participants minimum
**Recommended**: 20+ participants for maximum security

### 2.2 Participant Requirements

Each participant should:
- ✅ Have cryptographic expertise
- ✅ Be trustworthy and reputable
- ✅ Commit to destroying toxic waste
- ✅ Be available for ceremony duration
- ✅ Have sufficient technical capability

### 2.3 Participant Roles

1. **Ceremony Coordinator** (1 person)
   - Manages ceremony logistics
   - Coordinates participants
   - Verifies contributions
   - Publishes final transcript

2. **Contributors** (9+ people)
   - Participate in ceremony
   - Generate contributions
   - Destroy toxic waste
   - Verify others' contributions

## Phase 3: Contribution Process

### 3.1 Coordinator Setup

Coordinator prepares:
```bash
# Generate initial contribution
snarkjs powersoftau new bn128 30 ceremony/pot30_0000.ptau -v

# Share pot30_0000.ptau with first participant
```

### 3.2 Participant Contribution

Each participant:

```bash
# 1. Receive previous contribution (pot30_NNNN.ptau)
# 2. Generate random entropy (SECRET - destroy after!)
# 3. Contribute:
snarkjs powersoftau contribute ceremony/pot30_NNNN.ptau ceremony/pot30_NNNN+1.ptau --name="Participant Name" -v -e="<random entropy>"

# 4. Destroy entropy immediately!
# 5. Send pot30_NNNN+1.ptau to next participant
# 6. Keep contribution transcript
```

### 3.3 Contribution Verification

Each participant verifies:
```bash
snarkjs powersoftau verify ceremony/pot30_NNNN+1.ptau
```

### 3.4 Using Coordinator Script

```bash
# Add participant contribution
npm run mpc:contribute -- --phase=1 --participant="Participant Name"
```

## Phase 4: Phase 2 Setup

### 4.1 Prepare Phase 2

After all Phase 1 contributions:
```bash
snarkjs powersoftau prepare phase2 ceremony/pot30_final.ptau ceremony/pot30_final.ptau -v
```

### 4.2 PLONK Setup

```bash
snarkjs plonk setup circuits/build/heshmix-v2.r1cs ceremony/pot30_final.ptau ceremony/heshmix-v2_0000.zkey
```

### 4.3 Final Contributions

Each participant contributes to Phase 2:
```bash
snarkjs zkey contribute ceremony/heshmix-v2_NNNN.zkey ceremony/heshmix-v2_NNNN+1.zkey --name="Participant Name" -v -e="<random entropy>"
```

## Phase 5: Finalization

### 5.1 Aggregate Contributions

```bash
npm run mpc:aggregate
```

### 5.2 Finalize Ceremony

```bash
npm run mpc:finalize
```

This generates:
- `circuits/build/heshmix-v2_final.zkey` - Final proving key
- `circuits/build/verification_key.json` - Verification key

### 5.3 Generate Verifier

```bash
npm run generate:verifier:plonk
```

This creates `contracts/PLONKVerifier.sol`.

## Phase 6: Verification & Transparency

### 6.1 Verify Final zkey

```bash
snarkjs zkey verify circuits/build/heshmix-v2.r1cs ceremony/pot30_final.ptau circuits/build/heshmix-v2_final.zkey
```

### 6.2 Publish Ceremony Transcript

**Required for transparency:**
1. List all participants
2. Contribution order
3. Timestamps
4. Verification proofs
5. Toxic waste destruction confirmations

### 6.3 Public Verification

Allow community to verify:
- Contribution order
- Each participant's contribution
- Final zkey integrity

## Security Checklist

### For Coordinator
- [ ] Verified all participants
- [ ] Verified contribution order
- [ ] Verified all contributions
- [ ] Published ceremony transcript
- [ ] Confirmed toxic waste destruction

### For Participants
- [ ] Generated strong random entropy
- [ ] Destroyed entropy immediately after contribution
- [ ] Verified previous contributions
- [ ] Kept contribution transcript
- [ ] Confirmed no toxic waste retained

## Toxic Waste Destruction

**CRITICAL**: Toxic waste allows proof forgery!

### What is Toxic Waste?
- Random entropy used in contribution
- Phase 1 and Phase 2 contribution values
- Any intermediate computation values

### Destruction Process
1. Generate contribution
2. Immediately overwrite entropy
3. Delete all temporary files
4. Verify deletion
5. Sign destruction confirmation

### Destruction Verification
Each participant should:
- Sign a statement confirming destruction
- Provide proof of destruction method
- Allow verification by coordinator

## Ceremony Timeline

**Estimated Duration**: 2-4 weeks

1. **Week 1**: Recruitment and preparation
2. **Week 2**: Phase 1 contributions (10+ participants)
3. **Week 3**: Phase 2 contributions
4. **Week 4**: Finalization and verification

## Best Practices

### For Coordinator
1. ✅ Verify participant identities
2. ✅ Coordinate contribution order
3. ✅ Verify each contribution
4. ✅ Publish transparent transcript
5. ✅ Confirm toxic waste destruction

### For Participants
1. ✅ Use cryptographically secure randomness
2. ✅ Destroy toxic waste immediately
3. ✅ Verify previous contributions
4. ✅ Keep contribution transcripts
5. ✅ Participate honestly

## Tools & Resources

### Recommended Tools
- **snarkjs** - Ceremony coordination
- **circom** - Circuit compilation
- **Secure communication** - Encrypted channels for coordination

### External Resources
- [snarkjs Documentation](https://github.com/iden3/snarkjs)
- [PSE MPC Ceremony](https://github.com/privacy-scaling-explorations/mpc-ceremony)
- [Semaphore Ceremony](https://github.com/appliedzkp/semaphore)

## Emergency Procedures

### If Participant Compromised
1. **DO NOT** abort ceremony
2. Continue with remaining participants
3. Document compromise
4. Consider additional contributions

### If Contribution Invalid
1. Reject invalid contribution
2. Participant can retry
3. Update contribution order

## Post-Ceremony

### Verification
- ✅ Public ceremony transcript
- ✅ Community verification
- ✅ Third-party audit

### Deployment
- ✅ Generate verifier contract
- ✅ Deploy to testnet
- ✅ Comprehensive testing
- ✅ Security audit
- ✅ Mainnet deployment

## Contact

For ceremony questions: ceremony@heshmix.xyz

---

**Remember**: The security of HeshMix v2 depends on the security of this ceremony. Take it seriously!

