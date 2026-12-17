import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import readline from 'node:readline';
import { User } from '../server/models.js';

if (!process.env.MONGODB_URI) {
  console.error('Set MONGODB_URI in .env before creating an admin.');
  process.exit(1);
}

if (process.env.NODE_ENV === 'production' && process.env.ALLOW_ADMIN_PROVISION !== 'true') {
  console.error('Refusing to provision admin in production without ALLOW_ADMIN_PROVISION=true.');
  process.exit(1);
}

if (process.argv.length > 3) {
  console.error(
    'Do not pass passwords as command-line arguments (they leak in shell history and process lists).\n' +
    'Run: node scripts/create-admin.mjs [email] (you will be prompted securely) or set ADMIN_EMAIL / ADMIN_PASSWORD.'
  );
  process.exit(1);
}

function promptLine(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: Boolean(process.stdin.isTTY),
    });

    if (hidden && process.stdin.isTTY) {
      const originalWrite = rl._writeToOutput;
      rl._writeToOutput = function writeMasked(str) {
        if (str.includes(question)) originalWrite.call(this, question);
      };
    }

    rl.question(question, (answer) => {
      rl.close();
      if (hidden && process.stdin.isTTY) process.stdout.write('\n');
      resolve(answer);
    });
  });
}

const rawEmail = process.argv[2] || process.env.ADMIN_EMAIL || (await promptLine('Admin email: '));
const email = String(rawEmail || '').trim().toLowerCase();

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('A valid email address is required.');
  process.exit(1);
}

const password = process.env.ADMIN_PASSWORD || (await promptLine('Admin password (min 12 chars): ', { hidden: true }));

if (typeof password !== 'string' || password.length < 12 || Buffer.byteLength(password) > 72) {
  console.error('Password must be 12–72 bytes.');
  process.exit(1);
}

try {
  await mongoose.connect(process.env.MONGODB_URI);
  const passwordHash = await bcrypt.hash(password, 12);
  await User.updateOne(
    { email },
    { $set: { email, passwordHash, role: 'admin', isVerified: true } },
    { upsert: true }
  );
  console.log(`Admin user ${email} created or updated successfully.`);
} catch (err) {
  console.error('Error creating admin:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
