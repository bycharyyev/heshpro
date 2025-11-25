import { Wallet, Provider, ContractFactory, Contract } from 'zksync-ethers';
import * as ethers from 'ethers';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';
import { HardhatRuntimeEnvironment } from 'hardhat/types';
import * as hre from 'hardhat';

dotenv.config();

// zkSync Era mainnet addresses
const ZKSYNC_MAINNET_USDT = '0x493257fD37EDB34451fEEDD6bf2c8FF119969Ca6'; // USDT on zkSync Era
const BURN_ADDRESS = '0x000000000000000000000000000000000000dEaD'; // Standard burn address

async function deployVerifier(): Promise<string> {
  console.log('🔐 Deploying Groth16 Verifier...');
  
  // Note: In production, generate verifier contract from the circuit
  // For now, we'll create a placeholder that needs to be replaced with actual verifier
  // The verifier contract should be generated using: snarkjs zkey export solidityverifier
  
  const verifierArtifact = await hre.artifacts.readArtifact('Groth16Verifier');
  
  const provider = Provider.getDefaultProvider();
  const wallet = new Wallet(process.env.PRIVATE_KEY || '', provider);
  
  const verifierFactory = new ContractFactory(
    verifierArtifact.abi,
    verifierArtifact.bytecode,
    wallet
  );
  
  console.log('Deploying verifier contract...');
  const verifier = await verifierFactory.deploy();
  await verifier.waitForDeployment();
  
  const verifierAddress = await verifier.getAddress();
  console.log(`✅ Verifier deployed at: ${verifierAddress}`);
  
  return verifierAddress;
}

async function deployDepositPool(usdtAddress: string): Promise<string> {
  console.log('💰 Deploying DepositPool...');
  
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
  console.log('💸 Deploying WithdrawPool...');
  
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

async function main() {
  console.log('🚀 Starting HeshMix deployment on zkSync Era Mainnet...\n');
  
  if (!process.env.PRIVATE_KEY) {
    throw new Error('PRIVATE_KEY not set in .env file');
  }
  
  const provider = Provider.getDefaultProvider();
  const wallet = new Wallet(process.env.PRIVATE_KEY || '', provider);
  
  console.log(`📍 Deployer address: ${wallet.address}`);
  const balance = await provider.getBalance(wallet.address);
  console.log(`💰 Deployer balance: ${ethers.formatEther(balance)} ETH\n`);
  
  if (balance < ethers.parseEther('0.1')) {
    throw new Error('Insufficient balance for deployment');
  }
  
  // Deploy contracts
  const verifierAddress = await deployVerifier();
  const depositPoolAddress = await deployDepositPool(ZKSYNC_MAINNET_USDT);
  const withdrawPoolAddress = await deployWithdrawPool(verifierAddress, ZKSYNC_MAINNET_USDT);
  
  // Save deployment addresses
  const deploymentInfo = {
    network: 'zkSync Era Mainnet',
    chainId: 324,
    deployedAt: new Date().toISOString(),
    contracts: {
      verifier: verifierAddress,
      depositPool: depositPoolAddress,
      withdrawPool: withdrawPoolAddress,
      usdt: ZKSYNC_MAINNET_USDT,
      burnAddress: BURN_ADDRESS,
    },
  };
  
  const deploymentPath = path.join(__dirname, '../deployments/mainnet.json');
  fs.writeFileSync(
    deploymentPath,
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log('\n✅ Deployment complete!');
  console.log('\n📋 Deployment Summary:');
  console.log(`   Verifier:       ${verifierAddress}`);
  console.log(`   DepositPool:    ${depositPoolAddress}`);
  console.log(`   WithdrawPool:   ${withdrawPoolAddress}`);
  console.log(`   USDT:           ${ZKSYNC_MAINNET_USDT}`);
  console.log(`\n📝 Deployment info saved to: ${deploymentPath}`);
  
  // IMPORTANT: Contracts are now immutable
  console.log('\n⚠️  IMPORTANT: Contracts are immutable - no owner, no pause, no blacklist');
  console.log('   Make sure all parameters are correct before proceeding!');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Deployment failed:', error);
    process.exit(1);
  });

