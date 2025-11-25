import { MerkleTree } from "merkletreejs";
import { poseidon } from "circomlibjs";

/**
 * Build Merkle tree from commitments
 */
export async function buildMerkleTree(commitments: bigint[]): Promise<MerkleTree> {
  const leaves = commitments.map((commitment) =>
    Buffer.from(commitment.toString(16).padStart(64, "0"), "hex")
  );

  // Use Poseidon hash function
  const tree = new MerkleTree(leaves, (a, b) => {
    const hash = poseidon([a, b]);
    return Buffer.from(hash.toString(16).padStart(64, "0"), "hex");
  });

  return tree;
}

/**
 * Get Merkle proof for a commitment
 */
export async function getMerkleProof(
  tree: MerkleTree,
  commitment: bigint
): Promise<{
  root: bigint;
  pathElements: bigint[];
  pathIndices: number[];
}> {
  const leaf = Buffer.from(commitment.toString(16).padStart(64, "0"), "hex");
  const proof = tree.getProof(leaf);
  const root = tree.getRoot();

  const pathElements = proof.map((p) => BigInt("0x" + p.data.toString("hex")));
  const pathIndices = proof.map((p) => (p.position === "left" ? 0 : 1));

  return {
    root: BigInt("0x" + root.toString("hex")),
    pathElements,
    pathIndices,
  };
}

/**
 * Verify Merkle proof
 */
export async function verifyMerkleProof(
  root: bigint,
  leaf: bigint,
  pathElements: bigint[],
  pathIndices: number[]
): Promise<boolean> {
  let current = leaf;

  for (let i = 0; i < pathElements.length; i++) {
    if (pathIndices[i] === 0) {
      // Left
      current = BigInt(poseidon([current, pathElements[i]]).toString());
    } else {
      // Right
      current = BigInt(poseidon([pathElements[i], current]).toString());
    }
  }

  return current === root;
}

