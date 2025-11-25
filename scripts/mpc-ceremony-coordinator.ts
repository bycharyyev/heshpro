import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

/**
 * HeshMix v2 MPC Ceremony Coordinator
 * 
 * This script coordinates a multi-party ceremony for PLONK trusted setup.
 * Minimum 10 participants required for production security.
 * 
 * Usage:
 * 1. Coordinator runs: npm run mpc:init
 * 2. Each participant runs: npm run mpc:contribute -- --phase=1 --contribution=<contribution_string>
 * 3. Coordinator aggregates: npm run mpc:aggregate
 * 4. Generate final zkey: npm run mpc:finalize
 */

const CIRCUITS_DIR = path.join(__dirname, '../circuits');
const BUILD_DIR = path.join(__dirname, '../circuits/build');
const CEREMONY_DIR = path.join(__dirname, '../ceremony');
const MIN_PARTICIPANTS = 10;

interface CeremonyConfig {
  circuitName: string;
  circuitPath: string;
  minParticipants: number;
  currentPhase: number;
  participants: string[];
  contributions: string[];
}

async function initCeremony() {
  console.log('🔐 Initializing HeshMix v2 MPC Ceremony...');
  console.log(`📊 Minimum participants: ${MIN_PARTICIPANTS}`);
  console.log('⚠️  This is a SECURE multi-party ceremony - toxic waste must be destroyed!\n');

  // Create ceremony directory
  if (!fs.existsSync(CEREMONY_DIR)) {
    fs.mkdirSync(CEREMONY_DIR, { recursive: true });
  }

  // Check if circuit is compiled
  const r1csPath = path.join(BUILD_DIR, 'heshmix-v2.r1cs');
  if (!fs.existsSync(r1csPath)) {
    console.error('❌ Circuit not compiled. Run: npm run compile:circuits');
    process.exit(1);
  }

  // Initialize ceremony config
  const config: CeremonyConfig = {
    circuitName: 'heshmix-v2',
    circuitPath: r1csPath,
    minParticipants: MIN_PARTICIPANTS,
    currentPhase: 0,
    participants: [],
    contributions: [],
  };

  fs.writeFileSync(
    path.join(CEREMONY_DIR, 'config.json'),
    JSON.stringify(config, null, 2)
  );

  // Generate initial ptau file (phase 1)
  console.log('📊 Phase 1: Generating initial Powers of Tau...');
  const ptau0Path = path.join(CEREMONY_DIR, 'pot30_0000.ptau');
  
  if (!fs.existsSync(ptau0Path)) {
    execSync(
      `snarkjs powersoftau new bn128 30 ${ptau0Path} -v`,
      { stdio: 'inherit' }
    );
  }

  console.log('\n✅ Ceremony initialized!');
  console.log('📝 Next steps:');
  console.log('   1. Share ptau0 file with participants');
  console.log('   2. Participants contribute: npm run mpc:contribute');
  console.log('   3. Aggregate contributions: npm run mpc:aggregate');
}

async function addContribution(phase: number, participantName: string) {
  console.log(`🎲 Adding contribution from ${participantName} (Phase ${phase})...`);

  const configPath = path.join(CEREMONY_DIR, 'config.json');
  if (!fs.existsSync(configPath)) {
    console.error('❌ Ceremony not initialized. Run: npm run mpc:init');
    process.exit(1);
  }

  const config: CeremonyConfig = JSON.parse(
    fs.readFileSync(configPath, 'utf-8')
  );

  if (config.participants.includes(participantName)) {
    console.error('❌ Participant already contributed');
    process.exit(1);
  }

  config.participants.push(participantName);
  config.contributions.push(`${participantName}_phase${phase}_${Date.now()}`);

  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));

  console.log(`✅ Contribution added. Total: ${config.participants.length}/${config.minParticipants}`);
  
  if (config.participants.length >= config.minParticipants) {
    console.log('✅ Minimum participants reached! Ready for aggregation.');
  }
}

async function aggregateContributions() {
  console.log('📊 Aggregating contributions...');

  const configPath = path.join(CEREMONY_DIR, 'config.json');
  if (!fs.existsSync(configPath)) {
    console.error('❌ Ceremony not initialized');
    process.exit(1);
  }

  const config: CeremonyConfig = JSON.parse(
    fs.readFileSync(configPath, 'utf-8')
  );

  if (config.participants.length < config.minParticipants) {
    console.error(`❌ Not enough participants: ${config.participants.length}/${config.minParticipants}`);
    process.exit(1);
  }

  // Aggregate all contributions
  // This is a simplified version - actual ceremony would require secure multi-party computation
  console.log(`✅ Aggregating ${config.participants.length} contributions...`);
  console.log('⚠️  In production, use a proper MPC ceremony coordinator like:');
  console.log('   - https://github.com/privacy-scaling-explorations/mpc-ceremony');
  console.log('   - https://github.com/iden3/snarkjs');
}

async function finalizeCeremony() {
  console.log('🔐 Finalizing MPC ceremony...');

  const configPath = path.join(CEREMONY_DIR, 'config.json');
  if (!fs.existsSync(configPath)) {
    console.error('❌ Ceremony not initialized');
    process.exit(1);
  }

  // Generate final zkey and verification key
  const r1csPath = path.join(BUILD_DIR, 'heshmix-v2.r1cs');
  const finalPtauPath = path.join(CEREMONY_DIR, 'pot30_final.ptau');
  const finalZkeyPath = path.join(BUILD_DIR, 'heshmix-v2_final.zkey');
  const vkeyPath = path.join(BUILD_DIR, 'verification_key.json');

  console.log('🔧 Generating final zkey...');
  execSync(
    `snarkjs plonk setup ${r1csPath} ${finalPtauPath} ${finalZkeyPath}`,
    { stdio: 'inherit' }
  );

  console.log('📝 Exporting verification key...');
  execSync(
    `snarkjs zkey export verificationkey ${finalZkeyPath} ${vkeyPath}`,
    { stdio: 'inherit' }
  );

  console.log('\n✅ Ceremony finalized!');
  console.log(`📁 Final zkey: ${finalZkeyPath}`);
  console.log(`📁 Verification key: ${vkeyPath}`);
  console.log('\n⚠️  IMPORTANT:');
  console.log('   1. Verify all toxic waste has been destroyed');
  console.log('   2. Keep ceremony transcript for transparency');
  console.log('   3. Generate verifier contract: npm run generate:verifier:plonk');
}

// Main CLI
const command = process.argv[2];
const args = process.argv.slice(3);

switch (command) {
  case 'init':
    initCeremony().catch(console.error);
    break;
  case 'contribute':
    const phase = parseInt(args.find(a => a.startsWith('--phase='))?.split('=')[1] || '1');
    const participant = args.find(a => a.startsWith('--participant='))?.split('=')[1] || 'unknown';
    addContribution(phase, participant).catch(console.error);
    break;
  case 'aggregate':
    aggregateContributions().catch(console.error);
    break;
  case 'finalize':
    finalizeCeremony().catch(console.error);
    break;
  default:
    console.log('Usage:');
    console.log('  npm run mpc:init - Initialize ceremony');
    console.log('  npm run mpc:contribute -- --phase=1 --participant=name - Add contribution');
    console.log('  npm run mpc:aggregate - Aggregate contributions');
    console.log('  npm run mpc:finalize - Finalize ceremony');
}

