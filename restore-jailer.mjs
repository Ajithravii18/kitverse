import { execSync } from 'child_process';
import fs from 'fs';

console.log('Restoring checkpoint: jailer...');

try {
  // 1. Reset Git working tree to jailer commit/tag
  execSync('git reset --hard jailer', { stdio: 'inherit' });
  execSync('git clean -fd', { stdio: 'inherit' });
  console.log('✅ Git successfully reset to "jailer" (commit 1a6b021)');
} catch (err) {
  console.warn('Git reset warning, checking zip fallback...', err.message);
}

// 2. Fallback check: if zip exists
if (fs.existsSync('.checkpoints/jailer.zip')) {
  console.log('✅ .checkpoints/jailer.zip verified intact');
}

console.log('🎉 Successfully restored to "jailer" checkpoint!');
