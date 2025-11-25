import { Wallet, Provider, ContractFactory } from 'zksync-ethers';
import * as ethers from 'ethers';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';
import * as hre from 'hardhat';

dotenv.config();

// zkSync Era mainnet addresses
const ZKSYNC_MAINNET_USDT = '0x493257fD37EDB34451fEEDD6bf2c8FF119969Ca6'; // USDT on zkSync Era
const LAYERZERO_V2_ENDPOINT = '0x9b896c0e23220469C7AE69cb4BbAE391eAa4C8da'; // zkSync Era LZ v2 endpoint

async function deployPLONKVerifier(): Promise<string> {
  console.log('🔐 Deploying PLONK v2 Verifier (v3)...');
  
  const verifierArtifact = await hre.artifacts.readArtifact('PLONKVerifier');
  
  const provider = Provider.getDefaultProvider();
  const wallet = new Wallet(process.env.PRIVATE_KEY || '', provider);
  
  const verifierFactory = new ContractFactory(
    verifierArtifact.abi,
    verifierArtifact.bytecode,
    wallet
  );
  
  console.log('Deploying PLONK verifier contract...');
  const verifier = await verifierFactory.deploy();
  await verifier.waitForDeployment();
  
  const verifierAddress = await verifier.getAddress();
  console.log(`✅ PLONK Verifier deployed at: ${verifierAddress}`);
  
  return verifierAddress;
}

async function deployDepositPool(usdtAddress: string): Promise<string> {
  console.log('💰 Deploying DepositPool v3 (commit-reveal support)...');
  
  const provider = Provider.getDefaultProvider();
  const wallet = new Wallet(process.env.PRIVATE_KEY || '', provider);
  
  const depositPoolArtifact = await hre.artifacts.readArtifact('DepositPool');
  const depositPoolFactory = new ContractFactory(
    depositPoolArtifact.abi,
    depositPoolArtifact.bytecode,
    wallet
  );
  
  const depositPool = await depositPoolFactory.deploy(usdtAddress);
  await depositPool.waitForDeployment();
  
  const depositPoolAddress = await depositPool.getAddress();
  console.log(`✅ DepositPool deployed at: ${depositPoolAddress}`);
  
  return depositPoolAddress;
}

async function deployWithdrawPool(verifierAddress: string, usdtAddress: string): Promise<string> {
  console.log('💸 Deploying WithdrawPool v3 (32-level tree, stealth addresses)...');
  
  const provider = Provider.getDefaultProvider();
  const wallet = new Wallet(process.env.PRIVATE_KEY || '', provider);
  
  const withdrawPoolArtifact = await hre.artifacts.readArtifact('WithdrawPool');
  const withdrawPoolFactory = new ContractFactory(
    withdrawPoolArtifact.abi,
    withdrawPoolArtifact.bytecode,
    wallet
  );
  
  // Send some ETH to fund the pool
  const fundAmount = ethers.parseEther('1000'); // Initial pool funding
  
  const withdrawPool = await withdrawPoolFactory.deploy(
    verifierAddress,
    usdtAddress,
    { value: fundAmount }
  );
  await withdrawPool.waitForDeployment();
  
  const withdrawPoolAddress = await withdrawPool.getAddress();
  console.log(`✅ WithdrawPool deployed at: ${withdrawPoolAddress}`);
  
  return withdrawPoolAddress;
}

async function deployRelayerPool(withdrawPoolAddress: string): Promise<string> {
  console.log('🚀 Deploying RelayerPool v3...');
  
  const provider = Provider.getDefaultProvider();
  const wallet = new Wallet(process.env.PRIVATE_KEY || '', provider);
  
  const relayerPoolArtifact = await hre.artifacts.readArtifact('RelayerPool');
  const relayerPoolFactory = new ContractFactory(
    relayerPoolArtifact.abi,
    relayerPoolArtifact.bytecode,
    wallet
  );
  
  const relayerPool = await relayerPoolFactory.deploy(withdrawPoolAddress);
  await relayerPool.waitForDeployment();
  
  const relayerPoolAddress = await relayerPool.getAddress();
  console.log(`✅ RelayerPool deployed at: ${relayerPoolAddress}`);
  
  return relayerPoolAddress;
}

async function deployCrossChainBridge(
  verifierAddress: string,
  lzEndpointAddress: string,
  withdrawPoolAddress: string
): Promise<string> {
  console.log('🌉 Deploying CrossChainBridge v3 (LayerZero v2)...');
  
  const provider = Provider.getDefaultProvider();
  const wallet = new Wallet(process.env.PRIVATE_KEY || '', provider);
  
  const bridgeArtifact = await hre.artifacts.readArtifact('CrossChainBridge');
  const bridgeFactory = new ContractFactory(
    bridgeArtifact.abi,
    bridgeArtifact.bytecode,
    wallet
  );
  
  const bridge = await bridgeFactory.deploy(
    verifierAddress,
    lzEndpointAddress,
    withdrawPoolAddress
  );
  await bridge.waitForDeployment();
  
  const bridgeAddress = await bridge.getAddress();
  console.log(`✅ CrossChainBridge deployed at: ${bridgeAddress}`);
  
  return bridgeAddress;
}

async function main() {
  console.log('🚀 Starting HeshMix v3 deployment on zkSync Era Mainnet...\n');
  
  if (!process.env.PRIVATE_KEY) {
    throw new Error('PRIVATE_KEY not set in .env file');
  }
  
  const provider = Provider.getDefaultProvider();
  const wallet = new Wallet(process.env.PRIVATE_KEY || '', provider);
  
  console.log(`📍 Deployer address: ${wallet.address}`);
  const balance = await provider.getBalance(wallet.address);
  console.log(`💰 Deployer balance: ${ethers.formatEther(balance)} ETH\n`);
  
  if (balance < ethers.parseEther('0.5')) {
    throw new Error('Insufficient balance for deployment (need ~0.5 ETH)');
  }
  
  // Deploy contracts in order
  const verifierAddress = await deployPLONKVerifier();
  const depositPoolAddress = await deployDepositPool(ZKSYNC_MAINNET_USDT);
  const withdrawPoolAddress = await deployWithdrawPool(verifierAddress, ZKSYNC_MAINNET_USDT);
  const relayerPoolAddress = await deployRelayerPool(withdrawPoolAddress);
  const bridgeAddress = await deployCrossChainBridge(
    verifierAddress,
    LAYERZERO_V2_ENDPOINT,
    withdrawPoolAddress
  );
  
  // Save deployment addresses
  const deploymentInfo = {
    network: 'zkSync Era Mainnet',
    chainId: 324,
    version: '3.0.0',
    deployedAt: new Date().toISOString(),
    contracts: {
      plonkVerifier: verifierAddress,
      depositPool: depositPoolAddress,
      withdrawPool: withdrawPoolAddress,
      relayerPool: relayerPoolAddress,
      crossChainBridge: bridgeAddress,
      usdt: ZKSYNC_MAINNET_USDT,
      layerZeroEndpoint: LAYERZERO_V2_ENDPOINT,
      burnAddress: '0x0000000000000000000000000000000000000000',
    },
    features: {
      immutable: true,
      stealthAddresses: true,
      relayerSystem: true,
      crossChain: true,
      commitReveal: true,
      plonkV2: true,
      merkleTreeLevels: 32,
      minAmount: '0.0001',
      maxAmount: '1000',
      recommendedWaitBlocks: 100,
    },
  };
  
  const deploymentPath = path.join(__dirname, '../deployments/mainnet-v3.json');
  const deploymentsDir = path.dirname(deploymentPath);
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }
  
  fs.writeFileSync(
    deploymentPath,
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log('\n✅ HeshMix v3 deployment complete!');
  console.log('\n📋 Deployment Summary:');
  console.log(`   PLONK Verifier:    ${verifierAddress}`);
  console.log(`   DepositPool:       ${depositPoolAddress}`);
  console.log(`   WithdrawPool:      ${withdrawPoolAddress}`);
  console.log(`   RelayerPool:       ${relayerPoolAddress}`);
  console.log(`   CrossChainBridge:  ${bridgeAddress}`);
  console.log(`   USDT:              ${ZKSYNC_MAINNET_USDT}`);
  console.log(`\n📝 Deployment info saved to: ${deploymentPath}`);
  
  // IMPORTANT: Contracts are now immutable
  console.log('\n⚠️  IMPORTANT: Contracts are IMMUTABLE');
  console.log('   ✅ No owner');
  console.log('   ✅ No pause');
  console.log('   ✅ No blacklist');
  console.log('   ✅ No upgradeability');
  console.log('   ✅ Commit-reveal support');
  console.log('   ✅ 32-level Merkle tree');
  console.log('   ✅ LayerZero v2 integration');
  console.log('\n   Make sure all parameters are correct!');
  console.log('   Once deployed, contracts cannot be changed.');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Deployment failed:', error);
    process.exit(1);
  });

