import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Supported amounts in wei (ETH) or smallest unit (USDT with 6 decimals)
export const SUPPORTED_ETH_AMOUNTS = [
  BigInt("100000000000000000"), // 0.1 ETH
  BigInt("1000000000000000000"), // 1 ETH
  BigInt("10000000000000000000"), // 10 ETH
  BigInt("100000000000000000000"), // 100 ETH
];

export const SUPPORTED_USDT_AMOUNTS = [
  BigInt("100000"), // 0.1 USDT (6 decimals)
  BigInt("1000000"), // 1 USDT
  BigInt("10000000"), // 10 USDT
  BigInt("100000000"), // 100 USDT
];

export function formatAmount(amount: bigint, decimals: number = 18): string {
  const divisor = BigInt(10 ** decimals);
  const whole = amount / divisor;
  const fraction = amount % divisor;
  
  if (fraction === BigInt(0)) {
    return whole.toString();
  }
  
  const fractionStr = fraction.toString().padStart(decimals, "0");
  const trimmed = fractionStr.replace(/0+$/, "");
  
  return `${whole}.${trimmed}`;
}

