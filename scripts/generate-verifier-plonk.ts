import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Generate PLONK verifier contract from zkey
 * Run this after MPC ceremony completion
 */

const BUILD_DIR = path.join(__dirname, '../circuits/build');
const CIRCUIT_NAME = 'heshmix-v2';
const ZKEY_PATH = path.join(BUILD_DIR, `${CIRCUIT_NAME}_final.zkey`);
const VERIFIER_PATH = path.join(__dirname, '../contracts/PLONKVerifier.sol');

async function generateVerifier() {
  console.log('🔐 Generating PLONK verifier contract...');
  
  if (!fs.existsSync(ZKEY_PATH)) {
    console.error('❌ zkey file not found. Run MPC ceremony first: npm run mpc:finalize');
    process.exit(1);
  }
  
  try {
    // Generate PLONK verifier contract
    console.log('Generating Solidity verifier...');
    execSync(
      `snarkjs zkey export solidityverifier ${ZKEY_PATH} ${VERIFIER_PATH}`,
      { stdio: 'inherit' }
    );
    
    console.log(`✅ Verifier contract generated at: ${VERIFIER_PATH}`);
    console.log('📝 Now compile and deploy this contract before deploying WithdrawPool');
    
    // Verify the generated contract
    const contractContent = fs.readFileSync(VERIFIER_PATH, 'utf-8');
    if (!contractContent.includes('function verifyProof')) {
      console.warn('⚠️  Warning: Generated contract may be incomplete. Check manually.');
    }
    
  } catch (error) {
    console.error('❌ Verifier generation failed:', error);
    console.log('\n💡 Tip: Make sure you have completed the MPC ceremony first');
    process.exit(1);
  }
}

generateVerifier();

