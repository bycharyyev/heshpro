import { HardhatUserConfig } from 'hardhat/config';
import '@matterlabs/hardhat-zksync-deploy';
import '@matterlabs/hardhat-zksync-solc';
import '@matterlabs/hardhat-zksync-verify';
import * as dotenv from 'dotenv';

dotenv.config();

const config: HardhatUserConfig = {
  zksolc: {
    version: '1.5.5',
    compilerSource: 'binary',
    settings: {
      optimizer: { enabled: true, runs: 200 },
    },
  },
  defaultNetwork: 'zkSyncMainnet',
  networks: {
    zkSyncMainnet: {
      url: 'https://mainnet.era.zksync.io',
      chainId: 324,
      ethNetwork: 'mainnet',
      zksync: true,
      verifyURL: 'https://zksync2-mainnet-explorer.zksync.io/contract_verification',
    },
    zkSyncSepolia: {
      url: 'https://sepolia.era.zksync.dev',
      chainId: 300,
      ethNetwork: 'sepolia',
      zksync: true,
    },
  },
  solidity: {
    compilers: [{ version: '0.8.24' }],
  },
};

export default config;
