"use client";

import { useState } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther } from "viem";
import { generateProof, formatProofForContract, generateNullifierHash } from "../lib/zk-proof";
import { formatAmount } from "../lib/utils";

const WITHDRAW_POOL_ABI = [
  {
    inputs: [
      { name: "recipient", type: "address" },
      { name: "amount", type: "uint256" },
      { name: "nullifierHash", type: "bytes32" },
      { name: "a", type: "uint256[2]" },
      { name: "b", type: "uint256[2][2]" },
      { name: "c", type: "uint256[2]" },
      { name: "input", type: "uint256[3]" },
    ],
    name: "withdrawETH",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;

const WITHDRAW_POOL_ADDRESS = process.env.NEXT_PUBLIC_WITHDRAW_POOL_ADDRESS as `0x${string}`;

export function WithdrawPanel() {
  const { address } = useAccount();
  const [secret, setSecret] = useState<string>("");
  const [nullifier, setNullifier] = useState<string>("");
  const [amount, setAmount] = useState<string>("0.1");
  const [root, setRoot] = useState<string>("");
  const [pathElements, setPathElements] = useState<string>("");
  const [pathIndices, setPathIndices] = useState<string>("");
  const [isGeneratingProof, setIsGeneratingProof] = useState(false);

  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const handleWithdraw = async () => {
    if (!secret || !nullifier || !root) {
      alert("Please fill in all required fields");
      return;
    }

    setIsGeneratingProof(true);

    try {
      // Parse inputs
      const secretBigInt = BigInt("0x" + secret);
      const nullifierBigInt = BigInt("0x" + nullifier);
      const amountWei = parseEther(amount);
      const rootBigInt = BigInt(root);
      const pathElementsArray = pathElements.split(",").map((x) => BigInt(x.trim()));
      const pathIndicesArray = pathIndices.split(",").map((x) => parseInt(x.trim()));

      // Generate proof
      const proofResult = await generateProof({
        secret: secretBigInt,
        nullifier: nullifierBigInt,
        amount: amountWei,
        root: rootBigInt,
        pathElements: pathElementsArray,
        pathIndices: pathIndicesArray,
      });

      const formattedProof = formatProofForContract(proofResult);
      const nullifierHash = generateNullifierHash(nullifierBigInt);

      // Call withdraw
      writeContract({
        address: WITHDRAW_POOL_ADDRESS,
        abi: WITHDRAW_POOL_ABI,
        functionName: "withdrawETH",
        args: [
          address!,
          amountWei,
          "0x" + nullifierHash.toString(16).padStart(64, "0") as `0x${string}`,
          formattedProof.a,
          formattedProof.b,
          formattedProof.c,
          formattedProof.input.map((x) => BigInt(x)) as [bigint, bigint, bigint],
        ],
      });
    } catch (error) {
      console.error("Withdrawal failed:", error);
      alert("Withdrawal failed. Check console for details.");
    } finally {
      setIsGeneratingProof(false);
    }
  };

  return (
    <div className="bg-white text-black p-6 rounded-lg">
      <h2 className="text-2xl font-bold mb-6">Withdraw</h2>

      <div className="space-y-4">
        {/* Secret */}
        <div>
          <label className="block text-sm font-medium mb-2">Secret (hex)</label>
          <input
            type="text"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded bg-white text-xs"
            placeholder="0x..."
          />
        </div>

        {/* Nullifier */}
        <div>
          <label className="block text-sm font-medium mb-2">Nullifier (hex)</label>
          <input
            type="text"
            value={nullifier}
            onChange={(e) => setNullifier(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded bg-white text-xs"
            placeholder="0x..."
          />
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium mb-2">Amount (ETH)</label>
          <input
            type="text"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded bg-white"
            placeholder="0.1"
          />
        </div>

        {/* Root */}
        <div>
          <label className="block text-sm font-medium mb-2">Merkle Root</label>
          <input
            type="text"
            value={root}
            onChange={(e) => setRoot(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded bg-white text-xs"
            placeholder="Merkle tree root"
          />
        </div>

        {/* Path Elements */}
        <div>
          <label className="block text-sm font-medium mb-2">Path Elements (comma-separated)</label>
          <textarea
            value={pathElements}
            onChange={(e) => setPathElements(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded bg-white text-xs"
            rows={3}
            placeholder="path1, path2, ..."
          />
        </div>

        {/* Path Indices */}
        <div>
          <label className="block text-sm font-medium mb-2">Path Indices (comma-separated)</label>
          <input
            type="text"
            value={pathIndices}
            onChange={(e) => setPathIndices(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded bg-white text-xs"
            placeholder="0, 1, 0, ..."
          />
        </div>

        {/* Withdraw Button */}
        <button
          onClick={handleWithdraw}
          disabled={isGeneratingProof || isPending || isConfirming}
          className="w-full px-4 py-3 bg-black text-white rounded disabled:opacity-50"
        >
          {isGeneratingProof
            ? "Generating Proof..."
            : isPending || isConfirming
            ? "Processing..."
            : "Withdraw"}
        </button>

        {isSuccess && (
          <div className="p-3 bg-green-100 text-green-800 rounded">
            Withdrawal successful!
          </div>
        )}
      </div>
    </div>
  );
}

