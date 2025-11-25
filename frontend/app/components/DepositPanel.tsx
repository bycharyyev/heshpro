"use client";

import { useState } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther, formatEther } from "viem";
import { generateCommitment } from "../lib/zk-proof";
import { SUPPORTED_ETH_AMOUNTS, SUPPORTED_USDT_AMOUNTS, formatAmount } from "../lib/utils";

const DEPOSIT_POOL_ABI = [
  {
    inputs: [{ name: "commitment", type: "bytes32" }],
    name: "depositETH",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
] as const;

const DEPOSIT_POOL_ADDRESS = process.env.NEXT_PUBLIC_DEPOSIT_POOL_ADDRESS as `0x${string}`;

export function DepositPanel() {
  const { address } = useAccount();
  const [amount, setAmount] = useState<string>("0.1");
  const [token, setToken] = useState<"ETH" | "USDT">("ETH");
  const [secret, setSecret] = useState<string>("");
  const [commitment, setCommitment] = useState<string>("");

  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const generateCommitmentHash = () => {
    if (!secret) {
      alert("Please generate a secret first");
      return;
    }

    const amountWei = parseEther(amount);
    const secretBigInt = BigInt("0x" + secret || "0");
    const commitmentBigInt = generateCommitment(secretBigInt, amountWei);
    setCommitment("0x" + commitmentBigInt.toString(16).padStart(64, "0"));
  };

  const handleDeposit = async () => {
    if (!commitment) {
      alert("Please generate commitment first");
      return;
    }

    const amountWei = parseEther(amount);

    try {
      writeContract({
        address: DEPOSIT_POOL_ADDRESS,
        abi: DEPOSIT_POOL_ABI,
        functionName: "depositETH",
        args: [commitment as `0x${string}`],
        value: amountWei,
      });
    } catch (error) {
      console.error("Deposit failed:", error);
      alert("Deposit failed. Check console for details.");
    }
  };

  const generateRandomSecret = () => {
    const randomBytes = new Uint8Array(32);
    crypto.getRandomValues(randomBytes);
    setSecret(Array.from(randomBytes).map((b) => b.toString(16).padStart(2, "0")).join(""));
  };

  const supportedAmounts = token === "ETH" ? SUPPORTED_ETH_AMOUNTS : SUPPORTED_USDT_AMOUNTS;

  return (
    <div className="bg-white text-black p-6 rounded-lg">
      <h2 className="text-2xl font-bold mb-6">Deposit</h2>

      {/* Token Selection */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Token</label>
        <div className="flex gap-2">
          <button
            onClick={() => setToken("ETH")}
            className={`px-4 py-2 rounded ${
              token === "ETH" ? "bg-black text-white" : "bg-gray-200"
            }`}
          >
            ETH
          </button>
          <button
            onClick={() => setToken("USDT")}
            className={`px-4 py-2 rounded ${
              token === "USDT" ? "bg-black text-white" : "bg-gray-200"
            }`}
          >
            USDT
          </button>
        </div>
      </div>

      {/* Amount Selection */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Amount</label>
        <div className="grid grid-cols-2 gap-2">
          {supportedAmounts.map((amt, idx) => (
            <button
              key={idx}
              onClick={() => setAmount(formatAmount(amt, token === "ETH" ? 18 : 6))}
              className={`px-4 py-2 rounded border ${
                amount === formatAmount(amt, token === "ETH" ? 18 : 6)
                  ? "bg-black text-white border-black"
                  : "bg-white text-black border-gray-300"
              }`}
            >
              {formatAmount(amt, token === "ETH" ? 18 : 6)} {token}
            </button>
          ))}
        </div>
      </div>

      {/* Secret Generation */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Secret</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={secret}
            readOnly
            className="flex-1 px-3 py-2 border border-gray-300 rounded bg-gray-50"
            placeholder="Generate secret first"
          />
          <button
            onClick={generateRandomSecret}
            className="px-4 py-2 bg-black text-white rounded"
          >
            Generate
          </button>
        </div>
      </div>

      {/* Commitment */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Commitment</label>
        <input
          type="text"
          value={commitment}
          readOnly
          className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-50 text-xs"
          placeholder="Generate commitment from secret"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={generateCommitmentHash}
          disabled={!secret}
          className="flex-1 px-4 py-2 bg-gray-200 text-black rounded disabled:opacity-50"
        >
          Generate Commitment
        </button>
        <button
          onClick={handleDeposit}
          disabled={!commitment || isPending || isConfirming}
          className="flex-1 px-4 py-2 bg-black text-white rounded disabled:opacity-50"
        >
          {isPending || isConfirming ? "Processing..." : "Deposit"}
        </button>
      </div>

      {isSuccess && (
        <div className="mt-4 p-3 bg-green-100 text-green-800 rounded">
          Deposit successful! Save your secret and nullifier for withdrawal.
        </div>
      )}
    </div>
  );
}

