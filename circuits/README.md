# HeshMix Circuit

## Circuit Overview

The `heshmix.circom` circuit implements a privacy mixer using:

- **Circom 2.1.5**
- **Groth16** proving system
- **Poseidon** hash function
- **Merkle Tree** (20 levels)

## Circuit Logic

1. **Commitment Generation**: `Poseidon(secret, amount)`
   - This creates the leaf in the Merkle tree
   - Stored publicly on-chain (doesn't reveal secret or amount)

2. **Nullifier Hash**: `Poseidon(nullifier)`
   - Prevents double-spending
   - Public input to circuit

3. **Merkle Tree Verification**:
   - Verifies commitment exists in tree
   - Uses 20-level tree (supports 2^20 deposits)

## Compilation

```bash
npm run compile:circuits
```

Generates:
- `circuits/build/heshmix.r1cs` - Constraint system
- `circuits/build/heshmix.wasm` - WASM for proof generation
- `circuits/build/heshmix.sym` - Symbol file

## Trusted Setup

⚠️ **IMPORTANT**: Use secure multi-party ceremony for production.

```bash
npm run setup:circuits
```

Generates:
- `circuits/build/heshmix_final.zkey` - Proving key
- `circuits/build/verification_key.json` - Verification key

## Potential Issues & Fixes

### MerkleTreeChecker Component

If compilation fails with `MerkleTreeChecker` not found:

1. Check circomlib version (should be 2.0.5+)
2. Verify include path: `node_modules/circomlib/circuits/merkle.circom`

If needed, you can use the alternative template:

```circom
// Alternative if MerkleTreeChecker doesn't work:
include "node_modules/circomlib/circuits/poseidon.circom";
include "node_modules/circomlib/circuits/comparators.circom";

// Use PoseidonHasher with MerkleTreeChecker
component hasher = Poseidon(2);
component tree = MerkleTreeChecker(levels);
```

Or manually implement Merkle tree verification if needed.

## Public Inputs

The circuit declares these public inputs:
- `root` - Merkle tree root
- `nullifierHash` - Poseidon hash of nullifier
- `amount` - Withdrawal amount

## Private Inputs

- `secret` - Random secret (32 bytes)
- `nullifier` - Random nullifier (32 bytes)
- `pathElements[20]` - Merkle path elements
- `pathIndex[20]` - Merkle path indices (0 = left, 1 = right)

## Testing

Test the circuit with sample inputs before deployment:

```typescript
// Example input
const input = {
  secret: "123...",
  nullifier: "456...",
  amount: "100000000000000000", // 0.1 ETH in wei
  root: "...",
  nullifierHash: "...",
  pathElements: [...],
  pathIndex: [...],
};
```

## Security Notes

1. **Trusted Setup**: Must be secure for production
2. **Toxic Waste**: Destroy after ceremony
3. **Circuit Verification**: Verify circuit logic matches expected behavior
4. **Gas Optimization**: Verify contract gas costs

## References

- [Circom Documentation](https://docs.circom.io/)
- [Circomlib](https://github.com/iden3/circomlib)
- [Groth16 Paper](https://eprint.iacr.org/2016/260)

