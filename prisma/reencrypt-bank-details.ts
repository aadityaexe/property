/**
 * Re-encrypts Profile.bankDetails and PayoutRequest.bankDetails from OLD_ENCRYPTION_KEY
 * to NEW_ENCRYPTION_KEY using AES-256-GCM (format: ivHex:authTagHex:cipherHex).
 *
 * DRY-RUN by default. Never prints keys, secrets, or bank detail values.
 *
 * Usage:
 *   OLD_ENCRYPTION_KEY=... NEW_ENCRYPTION_KEY=... npx tsx prisma/reencrypt-bank-details.ts
 *   OLD_ENCRYPTION_KEY=... NEW_ENCRYPTION_KEY=... npx tsx prisma/reencrypt-bank-details.ts --execute --confirm-target
 *   OLD_ENCRYPTION_KEY=... NEW_ENCRYPTION_KEY=... npx tsx prisma/reencrypt-bank-details.ts --reverse --execute --confirm-target
 */
import crypto from 'crypto';
import { PrismaClient } from '@prisma/client';

const ALGORITHM = 'aes-256-gcm';
const isExecute = process.argv.includes('--execute');
const isReverse = process.argv.includes('--reverse');
const encryptPlaintext = process.argv.includes('--encrypt-plaintext');
const confirmTarget = process.argv.includes('--confirm-target');

function deriveKey(raw: string): Buffer {
  return crypto.createHash('sha256').update(raw).digest();
}

function tryDecrypt(value: string, key: Buffer): { ok: true; plaintext: string } | { ok: false; reason: 'invalid_format' | 'decrypt_failed' } {
  const parts = value.split(':');
  if (parts.length !== 3) return { ok: false, reason: 'invalid_format' };
  try {
    const iv = Buffer.from(parts[0], 'hex');
    const authTag = Buffer.from(parts[1], 'hex');
    const encrypted = parts[2];
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return { ok: true, plaintext: decrypted };
  } catch {
    return { ok: false, reason: 'decrypt_failed' };
  }
}

function encryptWithKey(plaintext: string, key: Buffer): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(plaintext, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');
  return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}

function assertSafeTarget(dbUrl: string) {
  if (!isExecute) return;
  if (!confirmTarget) {
    throw new Error('Refusing to write without --confirm-target.');
  }
  const lower = dbUrl.toLowerCase();
  if (!lower.includes('property_test') && !lower.includes('localhost') && !confirmTarget) {
    throw new Error('Refusing to execute on non-test DB.');
  }
}

type Stats = {
  total: number;
  alreadyOnTarget: number;
  reencrypted: number;
  legacyPlaintext: string[];
  unreadable: string[];
};

async function processRecords(
  label: string,
  rows: Array<{ id: string; bankDetails: string | null }>,
  sourceKey: Buffer,
  targetKey: Buffer,
  updateFn: (id: string, nextVal: string) => Promise<void>
): Promise<Stats> {
  const stats: Stats = { total: rows.length, alreadyOnTarget: 0, reencrypted: 0, legacyPlaintext: [], unreadable: [] };

  for (const row of rows) {
    const val = row.bankDetails;
    if (!val) continue;

    // 1. Idempotency / resume check: if already readable with targetKey, skip
    const targetCheck = tryDecrypt(val, targetKey);
    if (targetCheck.ok) {
      stats.alreadyOnTarget++;
      continue;
    }

    // 2. Decrypt with sourceKey (if not 3-part format, handle legacy plaintext)
    const sourceCheck = tryDecrypt(val, sourceKey);
    if (!sourceCheck.ok) {
      if (sourceCheck.reason === 'invalid_format') {
        if (encryptPlaintext && !isReverse) {
          const nextCipher = encryptWithKey(val, targetKey);
          const verify = tryDecrypt(nextCipher, targetKey);
          if (!verify.ok || verify.plaintext !== val) {
            stats.unreadable.push(row.id);
            continue;
          }
          if (isExecute) {
            await updateFn(row.id, nextCipher);
          }
          stats.reencrypted++;
          continue;
        }
        stats.legacyPlaintext.push(row.id);
      } else {
        stats.unreadable.push(row.id);
      }
      continue;
    }

    // 3. Re-encrypt with targetKey and round-trip verify BEFORE writing
    const nextCipher = encryptWithKey(sourceCheck.plaintext, targetKey);
    const verify = tryDecrypt(nextCipher, targetKey);
    if (!verify.ok || verify.plaintext !== sourceCheck.plaintext) {
      stats.unreadable.push(row.id);
      continue;
    }

    if (isExecute) {
      await updateFn(row.id, nextCipher);
    }
    stats.reencrypted++;
  }

  console.log(`[reencrypt] ${label}:`, stats);
  return stats;
}

async function main() {
  const oldRaw = process.env.OLD_ENCRYPTION_KEY;
  const newRaw = process.env.NEW_ENCRYPTION_KEY;
  if (!oldRaw || !newRaw) {
    throw new Error('Both OLD_ENCRYPTION_KEY and NEW_ENCRYPTION_KEY env vars are required.');
  }
  if (oldRaw === newRaw) {
    throw new Error('OLD_ENCRYPTION_KEY and NEW_ENCRYPTION_KEY must be different.');
  }
  assertSafeTarget(process.env.DATABASE_URL || '');

  const sourceKey = deriveKey(isReverse ? newRaw : oldRaw);
  const targetKey = deriveKey(isReverse ? oldRaw : newRaw);
  const targetVersion = isReverse ? 1 : 2;

  console.log('[reencrypt] mode:', isExecute ? 'EXECUTE' : 'DRY-RUN', 'direction:', isReverse ? 'REVERSE (new->old)' : 'FORWARD (old->new)');

  const prisma = new PrismaClient();
  try {
    const profiles = await prisma.profile.findMany({
      where: { bankDetails: { not: null } },
      select: { id: true, bankDetails: true },
    });
    const payouts = await prisma.payoutRequest.findMany({
      where: { bankDetails: { not: null } },
      select: { id: true, bankDetails: true },
    });

    await processRecords('Profile', profiles, sourceKey, targetKey, async (id, nextVal) => {
      await prisma.profile.update({
        where: { id },
        data: { bankDetails: nextVal, bankKeyVersion: targetVersion },
      });
    });

    await processRecords('PayoutRequest', payouts, sourceKey, targetKey, async (id, nextVal) => {
      await prisma.payoutRequest.update({
        where: { id },
        data: { bankDetails: nextVal },
      });
    });
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('[reencrypt] FAILED:', err.message);
  process.exit(1);
});
