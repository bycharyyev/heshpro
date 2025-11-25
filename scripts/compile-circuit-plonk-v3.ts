import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

const CIRCUITS_DIR = path.join(__dirname, '../circuits');
const BUILD_DIR = path.join(__dirname, '../circuits/build');

async function compileCircuit() {
  console.log('🔨 Compiling HeshMix v3 circuit (PLONK, 32-level tree)...');
  
  // Create build directory if it doesn't exist
  if (!fs.existsSync(BUILD_DIR)) {
    fs.mkdirSync(BUILD_DIR, { recursive: true });
  }

  const circuitPath = path.join(CIRCUITS_DIR, 'heshmix-v3.circom');
  
  if (!fs.existsSync(circuitPath)) {
    console.error(`❌ Circuit file not found: ${circuitPath}`);
    process.exit(1);
  }

  try {
    // Compile circuit for PLONK (32-level Merkle tree)
    console.log('Running circom compiler (PLONK mode, Circom 2.1.9+)...');
    execSync(
      `circom ${circuitPath} --r1cs --wasm --sym -o ${BUILD_DIR}`,
      { stdio: 'inherit', cwd: CIRCUITS_DIR }
    );
    
    console.log('✅ Circuit compiled successfully!');
    console.log(`📁 Output files in: ${BUILD_DIR}`);
    console.log('📝 Next: Run MPC ceremony for trusted setup (15+ participants)');
  } catch (error) {
    console.error('❌ Circuit compilation failed:', error);
    console.log('\n💡 Make sure you have circom 2.1.9+ installed:');
    console.log('   npm install -g circom@latest');
    process.exit(1);
  }
}

compileCircuit();

