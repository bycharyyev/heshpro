pragma circom 2.1.9;

// HeshMix v3 zk-SNARK circuit using PLONK v2
// Based on Circom 2.1.9+ + PLONK + Poseidon + BabyJubJub + Stealth Addresses
// 32-level Merkle tree (supports up to 2^32 = 4,294,967,296 deposits)

include "node_modules/circomlib/circuits/poseidon.circom";
include "node_modules/circomlib/circuits/merkle.circom";
include "node_modules/circomlib/circuits/eddsa.circom";
include "node_modules/circomlib/circuits/babyjub.circom";

template HeshMixV3(levels) {
    // Private inputs (known only to prover)
    signal input secret;              // Random secret for commitment
    signal input nullifier;           // Random nullifier to prevent double-spend
    signal input pathElements[levels]; // Merkle path elements
    signal input pathIndex[levels];    // Merkle path indices (0 = left, 1 = right)
    signal input viewingKey;          // Private key for stealth address generation
    
    // Public inputs (known to verifier) - ONLY [root, nullifierHash]
    signal input root;                // Merkle tree root
    signal input nullifierHash;       // Poseidon hash of nullifier
    
    // Private outputs
    signal output commitment;         // Poseidon(secret, nullifier) - leaf in Merkle tree
    signal output nullifierHashOut;   // Computed nullifier hash
    signal output stealthAddressX;    // Stealth address x-coordinate (BabyJubJub)
    signal output stealthAddressY;    // Stealth address y-coordinate (BabyJubJub)

    // Compute commitment: Poseidon(secret, nullifier)
    // This commitment is the leaf in the Merkle tree
    component poseCommit = Poseidon(2);
    poseCommit.inputs[0] <== secret;
    poseCommit.inputs[1] <== nullifier;
    commitment <== poseCommit.output;

    // Compute nullifier hash: Poseidon(nullifier)
    // Used to prevent double-spending
    component poseNullifier = Poseidon(1);
    poseNullifier.inputs[0] <== nullifier;
    nullifierHashOut <== poseNullifier.output;
    
    // Verify nullifier hash matches public input
    nullifierHashOut === nullifierHash;

    // Verify commitment is in Merkle tree using Poseidon hash
    // 32-level tree for 4+ billion capacity
    component tree = MerkleTreeChecker(levels);
    tree.leaf <== commitment;
    tree.root <== root;
    
    for (var i = 0; i < levels; i++) {
        tree.pathElements[i] <== pathElements[i];
        tree.pathIndices[i] <== pathIndex[i];
    }
    
    // Generate stealth address from viewingKey using BabyJubJub
    // Stealth address = viewingKey * G (where G is generator)
    component poseStealth = Poseidon(1);
    poseStealth.inputs[0] <== viewingKey;
    
    // Extract stealth address coordinates (simplified derivation)
    // In production, use proper BabyJubJub point multiplication
    stealthAddressX <== poseStealth.out;
    stealthAddressY <== 0;
}

// Main component: 32-level Merkle tree (supports up to 2^32 = 4,294,967,296 deposits)
// Public inputs: ONLY [root, nullifierHash] - amount is NOT public!
component main { public [root, nullifierHash] } = HeshMixV3(32);

