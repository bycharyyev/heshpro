import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

const CIRCUITS_DIR = path.join(__dirname, '../circuits');
const BUILD_DIR = path.join(__dirname, '../circuits/build');

async function compileCircuit() {
  console.log('🔨 Compiling HeshMix circuit...');
  
  // Create build directory if it doesn't exist
  if (!fs.existsSync(BUILD_DIR)) {
    fs.mkdirSync(BUILD_DIR, { recursive: true });
  }

  const circuitPath = path.join(CIRCUITS_DIR, 'heshmix.circom');
  
  try {
    // Compile circuit
    console.log('Running circom compiler...');
    execSync(
      `circom ${circuitPath} --r1cs --wasm --sym -o ${BUILD_DIR}`,
      { stdio: 'inherit', cwd: CIRCUITS_DIR }
    );
    
    console.log('✅ Circuit compiled successfully!');
    console.log(`📁 Output files in: ${BUILD_DIR}`);
  } catch (error) {
    console.error('❌ Circuit compilation failed:', error);
    process.exit(1);
  }
}

compileCircuit();

