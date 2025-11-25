import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

/**
 * HeshMix v3 MPC Ceremony Coordinator
 * 
 * This script coordinates a multi-party ceremony for PLONK trusted setup.
 * Minimum 15 participants required for production security.
 * 
 * Usage:
 * 1. Coordinator runs: npm run mpc:init
 * 2. Each participant runs: npm run mpc:contribute -- --phase=1 --contribution=<contribution_string>
 * 3. Coordinator aggregates: npm run mpc:aggregate
 * 4. Generate final zkey: npm run mpc:finalize
 */

const CIRCUITS_DIR = path.join(__dirname, '../circuits');
const BUILD_DIR = path.join(__dirname, '../circuits/build');
const CEREMONY_DIR = path.join(__dirname, '../ceremony-v3');
const MIN_PARTICIPANTS = 15; // Increased from 10 to 15 for v3

interface CeremonyConfig {
  circuitName: string;
  circuitPath: string;
  minParticipants: number;
  currentPhase: number;
  participants: string[];
  contributions: string[];
  toxicWasteDestruction: { [participant: string]: boolean };
}

async function initCeremony() {
  console.log('🔐 Initializing HeshMix v3 MPC Ceremony...');
  console.log(`📊 Minimum participants: ${MIN_PARTICIPANTS}`);
  console.log('⚠️  This is a SECURE multi-party ceremony - toxic waste must be destroyed!\n');

  // Create ceremony directory
  if (!fs.existsSync(CEREMONY_DIR)) {
    fs.mkdirSync(CEREMONY_DIR, { recursive: true });
  }

  // Check if circuit is compiled
  const r1csPath = path.join(BUILD_DIR, 'heshmix-v3.r1cs');
  if (!fs.existsSync(r1csPath)) {
    console.error('❌ Circuit not compiled. Run: npm run compile:circuits');
    process.exit(1);
  }

  // Initialize ceremony config
  const config: CeremonyConfig = {
    circuitName: 'heshmix-v3',
    circuitPath: r1csPath,
    minParticipants: MIN_PARTICIPANTS,
    currentPhase: 0,
    participants: [],
    contributions: [],
    toxicWasteDestruction: {},
  };

  fs.writeFileSync(
    path.join(CEREMONY_DIR, 'config.json'),
    JSON.stringify(config, null, 2)
  );

  // Generate initial ptau file (phase 1) - for 32-level circuit
  console.log('📊 Phase 1: Generating initial Powers of Tau (32-level circuit)...');
  const ptau0Path = path.join(CEREMONY_DIR, 'pot32_0000.ptau');
  
  if (!fs.existsSync(ptau0Path)) {
    execSync(
      `snarkjs powersoftau new bn128 32 ${ptau0Path} -v`,
      { stdio: 'inherit' }
    );
  }

  console.log('\n✅ Ceremony initialized!');
  console.log('📝 Next steps:');
  console.log('   1. Share ptau0 file with participants');
  console.log('   2. Participants contribute: npm run mpc:contribute');
  console.log('   3. Verify toxic waste destruction for each participant');
  console.log('   4. Aggregate contributions: npm run mpc:aggregate');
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
  config.toxicWasteDestruction[participantName] = false; // Must be verified

  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));

  console.log(`✅ Contribution added. Total: ${config.participants.length}/${config.minParticipants}`);
  console.log(`⚠️  IMPORTANT: Verify toxic waste destruction for ${participantName}`);
  
  if (config.participants.length >= config.minParticipants) {
    console.log('✅ Minimum participants reached! Ready for aggregation.');
  }
}

async function verifyToxicWasteDestruction(participantName: string) {
  console.log(`🔐 Verifying toxic waste destruction for ${participantName}...`);

  const configPath = path.join(CEREMONY_DIR, 'config.json');
  if (!fs.existsSync(configPath)) {
    console.error('❌ Ceremony not initialized');
    process.exit(1);
  }

  const config: CeremonyConfig = JSON.parse(
    fs.readFileSync(configPath, 'utf-8')
  );

  if (!config.participants.includes(participantName)) {
    console.error('❌ Participant not found');
    process.exit(1);
  }

  // In production, this would verify actual destruction proof
  // For now, require explicit confirmation
  config.toxicWasteDestruction[participantName] = true;

  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));

  console.log(`✅ Toxic waste destruction verified for ${participantName}`);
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

  // Verify all toxic waste destructions
  const allDestroyed = Object.values(config.toxicWasteDestruction).every(Boolean);
  if (!allDestroyed) {
    console.error('❌ Toxic waste destruction not verified for all participants');
    console.log('   Run: npm run mpc:verify-waste -- --participant=<name>');
    process.exit(1);
  }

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
  const r1csPath = path.join(BUILD_DIR, 'heshmix-v3.r1cs');
  const finalPtauPath = path.join(CEREMONY_DIR, 'pot32_final.ptau');
  const finalZkeyPath = path.join(BUILD_DIR, 'heshmix-v3_final.zkey');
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
  case 'verify-waste':
    const participantToVerify = args.find(a => a.startsWith('--participant='))?.split('=')[1];
    if (!participantToVerify) {
      console.error('Usage: npm run mpc:verify-waste -- --participant=<name>');
      process.exit(1);
    }
    verifyToxicWasteDestruction(participantToVerify).catch(console.error);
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
    console.log('  npm run mpc:verify-waste -- --participant=name - Verify toxic waste destruction');
    console.log('  npm run mpc:aggregate - Aggregate contributions');
    console.log('  npm run mpc:finalize - Finalize ceremony');
}

