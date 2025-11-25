import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Generate Solidity verifier contract from Groth16 zkey
 * Run this after trusted setup: snarkjs zkey export solidityverifier
 */

const BUILD_DIR = path.join(__dirname, '../circuits/build');
const CIRCUIT_NAME = 'heshmix';
const ZKEY_PATH = path.join(BUILD_DIR, `${CIRCUIT_NAME}_final.zkey`);
const VERIFIER_PATH = path.join(__dirname, '../contracts/Groth16Verifier.sol');

async function generateVerifier() {
  console.log('🔐 Generating Solidity verifier contract...');
  
  if (!fs.existsSync(ZKEY_PATH)) {
    console.error('❌ zkey file not found. Run: npm run setup:circuits');
    process.exit(1);
  }
  
  try {
    // Generate verifier contract
    execSync(
      `snarkjs zkey export solidityverifier ${ZKEY_PATH} ${VERIFIER_PATH}`,
      { stdio: 'inherit' }
    );
    
    console.log(`✅ Verifier contract generated at: ${VERIFIER_PATH}`);
    console.log('📝 Now compile and deploy this contract before deploying WithdrawPool');
    
  } catch (error) {
    console.error('❌ Verifier generation failed:', error);
    process.exit(1);
  }
}

generateVerifier();

