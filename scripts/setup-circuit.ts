import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import * as snarkjs from 'snarkjs';

const BUILD_DIR = path.join(__dirname, '../circuits/build');
const CIRCUIT_NAME = 'heshmix';

async function setupCircuit() {
  console.log('🔐 Setting up trusted setup for HeshMix circuit...');
  
  const wasmPath = path.join(BUILD_DIR, `${CIRCUIT_NAME}.wasm`);
  const r1csPath = path.join(BUILD_DIR, `${CIRCUIT_NAME}.r1cs`);
  const zkey0Path = path.join(BUILD_DIR, `${CIRCUIT_NAME}_0000.zkey`);
  const zkeyFinalPath = path.join(BUILD_DIR, `${CIRCUIT_NAME}_final.zkey`);
  const vkeyPath = path.join(BUILD_DIR, 'verification_key.json');

  if (!fs.existsSync(wasmPath) || !fs.existsSync(r1csPath)) {
    console.error('❌ Circuit not compiled. Run: npm run compile:circuits');
    process.exit(1);
  }

  try {
    // Phase 1: Powers of Tau
    console.log('📊 Phase 1: Generating powers of tau...');
    if (!fs.existsSync(path.join(BUILD_DIR, 'pot14_0000.ptau'))) {
      execSync(
        `snarkjs powersoftau new bn128 14 ${path.join(BUILD_DIR, 'pot14_0000.ptau')} -v`,
        { stdio: 'inherit' }
      );
    }
    
    console.log('🎲 Contributing to phase 1...');
    execSync(
      `snarkjs powersoftau contribute ${path.join(BUILD_DIR, 'pot14_0000.ptau')} ${path.join(BUILD_DIR, 'pot14_0001.ptau')} --name="HeshMix" -v -e="random text"`,
      { stdio: 'inherit' }
    );

    // Phase 2: Circuit-specific setup
    console.log('⚡ Phase 2: Preparing phase 2...');
    execSync(
      `snarkjs powersoftau prepare phase2 ${path.join(BUILD_DIR, 'pot14_0001.ptau')} ${path.join(BUILD_DIR, 'pot14_final.ptau')} -v`,
      { stdio: 'inherit' }
    );

    // Groth16 setup
    console.log('🔧 Groth16 setup: Starting...');
    execSync(
      `snarkjs groth16 setup ${r1csPath} ${path.join(BUILD_DIR, 'pot14_final.ptau')} ${zkey0Path}`,
      { stdio: 'inherit' }
    );

    console.log('🎲 Contributing to phase 2...');
    execSync(
      `snarkjs zkey contribute ${zkey0Path} ${zkeyFinalPath} --name="HeshMix Phase 2" -v -e="another random text"`,
      { stdio: 'inherit' }
    );

    // Export verification key
    console.log('📝 Exporting verification key...');
    execSync(
      `snarkjs zkey export verificationkey ${zkeyFinalPath} ${vkeyPath}`,
      { stdio: 'inherit' }
    );

    console.log('✅ Trusted setup completed!');
    console.log(`📁 Final zkey: ${zkeyFinalPath}`);
    console.log(`📁 Verification key: ${vkeyPath}`);
    
    // Note: For production, use a multi-party ceremony or trusted setup
    console.log('⚠️  WARNING: This is a single-party setup. For production, use a secure ceremony!');
    
  } catch (error) {
    console.error('❌ Setup failed:', error);
    process.exit(1);
  }
}

setupCircuit();

