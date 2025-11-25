import * as snarkjs from "snarkjs";
import { poseidon } from "circomlibjs";

/**
 * Generate commitment hash: Poseidon(secret, amount)
 */
export function generateCommitment(secret: bigint, amount: bigint): bigint {
  return BigInt(poseidon([secret, amount]).toString());
}

/**
 * Generate nullifier hash: Poseidon(nullifier)
 */
export function generateNullifierHash(nullifier: bigint): bigint {
  return BigInt(poseidon([nullifier]).toString());
}

/**
 * Generate zk-SNARK proof for withdrawal
 * This runs in the browser using WebAssembly
 */
export async function generateProof(params: {
  secret: bigint;
  nullifier: bigint;
  amount: bigint;
  root: bigint;
  pathElements: bigint[];
  pathIndices: number[];
}) {
  // Load circuit WASM and zkey from public directory
  const wasmUrl = "/circuits/heshmix.wasm";
  const zkeyUrl = "/circuits/heshmix_final.zkey";
  
  const { proof, publicSignals } = await snarkjs.groth16.fullProve(
    {
      secret: params.secret.toString(),
      nullifier: params.nullifier.toString(),
      pathElements: params.pathElements.map((x) => x.toString()),
      pathIndex: params.pathIndices,
      root: params.root.toString(),
      nullifierHash: generateNullifierHash(params.nullifier).toString(),
      amount: params.amount.toString(),
    },
    wasmUrl,
    zkeyUrl
  );

  // Format proof for Solidity verifier
  const formattedProof = [
    [proof.pi_a[0], proof.pi_a[1]],
    [
      [proof.pi_b[0][1], proof.pi_b[0][0]],
      [proof.pi_b[1][1], proof.pi_b[1][0]],
    ],
    [proof.pi_c[0], proof.pi_c[1]],
  ];

  const publicInputs = [
    params.root.toString(),
    generateNullifierHash(params.nullifier).toString(),
    params.amount.toString(),
  ];

  return {
    proof: formattedProof,
    publicInputs,
  };
}

/**
 * Convert proof to format expected by Solidity contract
 */
export function formatProofForContract(proof: any): {
  a: [string, string];
  b: [[string, string], [string, string]];
  c: [string, string];
  input: [string, string, string];
} {
  return {
    a: [proof.proof[0][0], proof.proof[0][1]],
    b: [
      [proof.proof[1][0][0], proof.proof[1][0][1]],
      [proof.proof[1][1][0], proof.proof[1][1][1]],
    ],
    c: [proof.proof[2][0], proof.proof[2][1]],
    input: proof.publicInputs,
  };
}

