import { http, createConfig } from "wagmi";
import { zkSync, zkSyncSepoliaTestnet } from "wagmi/chains";
import { metaMask, walletConnect, coinbaseWallet } from "wagmi/connectors";

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "";

export const config = createConfig({
  chains: [zkSync, zkSyncSepoliaTestnet],
  connectors: [
    metaMask(),
    walletConnect({ projectId }),
    coinbaseWallet({ appName: "HeshMix" }),
  ],
  transports: {
    [zkSync.id]: http("https://mainnet.era.zksync.io"),
    [zkSyncSepoliaTestnet.id]: http("https://sepolia.era.zksync.dev"),
  },
});

declare module "wagmi" {
  interface Register {
    config: typeof config;
  }
}

