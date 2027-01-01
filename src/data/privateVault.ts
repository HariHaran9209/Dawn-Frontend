export type VaultEventKind = 'SLIP' | 'URGE_RESISTED';

export interface PrivateVaultEvent {
  id: string;
  kind: VaultEventKind;
  timestampEpochMillis: number;
  dateIso: string;
  hourOfDay: number;
  trigger: string;
  note: string;
}

export interface PrivateVaultData {
  streakStartedAtEpochMillis: number;
  longestStreakSeconds: number;
  urgesResistedCount: number;
  events: PrivateVaultEvent[];
  syncEncryptedToCloud: boolean;
  updatedAtEpochMillis: number;
}

interface StoredVaultEnvelope {
  pinSalt: string;
  pinHash: string;
  salt: string;
  iv: string;
  ciphertext: string;
  updatedAtEpochMillis: number;
}

const VAULT_STORAGE_KEY = 'dawn_private_vault_v1';

export const VAULT_TRIGGERS = [
  'Late Night',
  'Phone in Bed',
  'Boredom',
  'Stress',
  'Alone',
  'Tired',
  'Social Media',
] as const;

export const URGE_RESCUE_PROMPTS = [
  'Put your phone on the desk across the room right now.',
  'Stand up and do 15 pushups or splash cold water on your face.',
  'Walk out of your room for 2 minutes or grab a glass of water.',
  'Slow breathing: inhale 4s, hold 4s, exhale 6s until the timer ends.',
] as const;

// --- Compact pure-JS SHA-256 (works over HTTP LAN + HTTPS + Node tests) ---
const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function sha256Bytes(input: Uint8Array): Uint8Array {
  const len = input.length;
  const bitLen = len * 8;
  const totalLen = Math.ceil((len + 9) / 64) * 64;
  const padded = new Uint8Array(totalLen);
  padded.set(input);
  padded[len] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(totalLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(totalLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < totalLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  [h0, h1, h2, h3, h4, h5, h6, h7].forEach((val, idx) => outView.setUint32(idx * 4, val, false));
  return out;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

function randomHex(byteCount = 16): string {
  const arr = new Uint8Array(byteCount);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < byteCount; i += 1) {
      arr[i] = Math.floor(Math.random() * 256);
    }
  }
  return bytesToHex(arr);
}

export function hashPin(pin: string, salt: string): string {
  const enc = new TextEncoder();
  return bytesToHex(sha256Bytes(enc.encode(`dawn-vault-pin:${salt}:${pin}`)));
}

function xorStreamCrypt(data: Uint8Array, pin: string, salt: string, iv: string): Uint8Array {
  const enc = new TextEncoder();
  const baseKey = sha256Bytes(enc.encode(`dawn-vault-key:${salt}:${iv}:${pin}`));
  const out = new Uint8Array(data.length);
  let block = baseKey;
  for (let i = 0; i < data.length; i += 1) {
    const pos = i % 32;
    if (i > 0 && pos === 0) {
      const counterInput = new Uint8Array(block.length + 4);
      counterInput.set(block);
      const blockIdx = Math.floor(i / 32);
      counterInput[32] = (blockIdx >>> 24) & 0xff;
      counterInput[33] = (blockIdx >>> 16) & 0xff;
      counterInput[34] = (blockIdx >>> 8) & 0xff;
      counterInput[35] = blockIdx & 0xff;
      block = sha256Bytes(counterInput);
    }
    out[i] = data[i] ^ block[pos];
  }
  return out;
}

export function encryptVaultPayload(
  data: PrivateVaultData,
  pin: string,
  salt: string = randomHex(12),
  iv: string = randomHex(12)
): { salt: string; iv: string; ciphertext: string; updatedAtEpochMillis: number } {
  const plainBytes = new TextEncoder().encode(JSON.stringify(data));
  const cipherBytes = xorStreamCrypt(plainBytes, pin, salt, iv);
  return {
    salt,
    iv,
    ciphertext: bytesToBase64(cipherBytes),
    updatedAtEpochMillis: data.updatedAtEpochMillis,
  };
}

export function decryptVaultPayload(
  envelope: { salt: string; iv: string; ciphertext: string },
  pin: string
): PrivateVaultData | null {
  try {
    const cipherBytes = base64ToBytes(envelope.ciphertext);
    const plainBytes = xorStreamCrypt(cipherBytes, pin, envelope.salt, envelope.iv);
    const parsed = JSON.parse(new TextDecoder().decode(plainBytes)) as Partial<PrivateVaultData>;
    if (typeof parsed.streakStartedAtEpochMillis !== 'number') return null;
    return {
      streakStartedAtEpochMillis: parsed.streakStartedAtEpochMillis,
      longestStreakSeconds: Number(parsed.longestStreakSeconds) || 0,
      urgesResistedCount: Number(parsed.urgesResistedCount) || 0,
      events: Array.isArray(parsed.events) ? parsed.events : [],
      syncEncryptedToCloud: Boolean(parsed.syncEncryptedToCloud),
      updatedAtEpochMillis: Number(parsed.updatedAtEpochMillis) || Date.now(),
    };
  } catch {
    return null;
  }
}

export function createInitialVaultData(nowMs: number = Date.now()): PrivateVaultData {
  return {
    streakStartedAtEpochMillis: nowMs,
    longestStreakSeconds: 0,
    urgesResistedCount: 0,
    events: [],
    syncEncryptedToCloud: false,
    updatedAtEpochMillis: nowMs,
  };
}

export function hasConfiguredVaultPin(): boolean {
  try {
    const raw = localStorage.getItem(VAULT_STORAGE_KEY);
    if (!raw) return false;
    const env = JSON.parse(raw) as Partial<StoredVaultEnvelope>;
    return Boolean(env.pinHash && env.pinSalt);
  } catch {
    return false;
  }
}

export function createOrResetVaultWithPin(pin: string): PrivateVaultData {
  const pinSalt = randomHex(12);
  const pinHash = hashPin(pin, pinSalt);
  const fresh = createInitialVaultData();
  const enc = encryptVaultPayload(fresh, pin);
  const envelope: StoredVaultEnvelope = {
    pinSalt,
    pinHash,
    ...enc,
  };
  localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(envelope));
  return fresh;
}

export function unlockVaultWithPin(pin: string): PrivateVaultData | null {
  try {
    const raw = localStorage.getItem(VAULT_STORAGE_KEY);
    if (!raw) return null;
    const env = JSON.parse(raw) as StoredVaultEnvelope;
    if (hashPin(pin, env.pinSalt) !== env.pinHash) return null;
    return decryptVaultPayload(env, pin);
  } catch {
    return null;
  }
}

export function saveVaultWithPin(data: PrivateVaultData, pin: string): StoredVaultEnvelope {
  const raw = localStorage.getItem(VAULT_STORAGE_KEY);
  const existing = raw ? (JSON.parse(raw) as Partial<StoredVaultEnvelope>) : {};
  const pinSalt = existing.pinSalt || randomHex(12);
  const pinHash = hashPin(pin, pinSalt);
  const updated: PrivateVaultData = {
    ...data,
    updatedAtEpochMillis: Date.now(),
  };
  const enc = encryptVaultPayload(updated, pin);
  const envelope: StoredVaultEnvelope = {
    pinSalt,
    pinHash,
    ...enc,
  };
  localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(envelope));
  return envelope;
}

export function changeVaultPin(data: PrivateVaultData, newPin: string): void {
  const pinSalt = randomHex(12);
  const pinHash = hashPin(newPin, pinSalt);
  const enc = encryptVaultPayload(data, newPin);
  const envelope: StoredVaultEnvelope = {
    pinSalt,
    pinHash,
    ...enc,
  };
  localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(envelope));
}

export function wipeLocalVault(): void {
  localStorage.removeItem(VAULT_STORAGE_KEY);
}

export async function syncEncryptedVaultWithBackend(
  backendUrl: string,
  appSecret: string,
  localData: PrivateVaultData,
  pin: string
): Promise<{ ok: boolean; data?: PrivateVaultData; message: string }> {
  const base = backendUrl.trim().replace(/\/+$/, '');
  if (!base || !appSecret.trim()) {
    return { ok: false, message: 'Configure Cloud URL and App Secret in Settings first.' };
  }
  try {
    const getRes = await fetch(`${base}/vault`, {
      headers: { 'x-app-secret': appSecret.trim() },
    });
    if (getRes.ok) {
      const getBody = (await getRes.json()) as {
        vault?: { salt: string; iv: string; ciphertext: string; updatedAtEpochMillis: number } | null;
      };
      if (getBody.vault && getBody.vault.updatedAtEpochMillis > localData.updatedAtEpochMillis) {
        const decrypted = decryptVaultPayload(getBody.vault, pin);
        if (decrypted) {
          saveVaultWithPin(decrypted, pin);
          return { ok: true, data: decrypted, message: 'Synced newer encrypted vault from cloud.' };
        }
      }
    }

    const enc = encryptVaultPayload(localData, pin);
    const postRes = await fetch(`${base}/vault`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-app-secret': appSecret.trim(),
      },
      body: JSON.stringify(enc),
    });
    if (!postRes.ok) {
      return { ok: false, message: `Encrypted sync failed (HTTP ${postRes.status}).` };
    }
    return { ok: true, data: localData, message: 'Encrypted vault synced with cloud.' };
  } catch {
    return { ok: false, message: 'Backend unreachable — vault remains safely encrypted on device.' };
  }
}

export function computeVaultInsights(data: PrivateVaultData, nowMs: number = Date.now()) {
  const currentCleanSeconds = Math.max(
    0,
    Math.floor((nowMs - data.streakStartedAtEpochMillis) / 1000)
  );
  const longestSeconds = Math.max(data.longestStreakSeconds, currentCleanSeconds);
  const slips = data.events.filter((e) => e.kind === 'SLIP');
  const triggerCounts = new Map<string, number>();
  const hourBuckets = new Map<number, number>();

  for (const s of slips) {
    const trig = s.trigger || 'Unspecified';
    triggerCounts.set(trig, (triggerCounts.get(trig) ?? 0) + 1);
    hourBuckets.set(s.hourOfDay, (hourBuckets.get(s.hourOfDay) ?? 0) + 1);
  }

  let topTrigger: string | null = null;
  let topTriggerCount = 0;
  for (const [k, v] of triggerCounts) {
    if (v > topTriggerCount) {
      topTrigger = k;
      topTriggerCount = v;
    }
  }

  let peakRiskHour: number | null = null;
  let peakHourCount = 0;
  for (const [h, v] of hourBuckets) {
    if (v > peakHourCount) {
      peakRiskHour = h;
      peakHourCount = v;
    }
  }

  return {
    currentCleanSeconds,
    longestSeconds,
    totalSlips: slips.length,
    urgesResistedCount: data.urgesResistedCount,
    topTrigger,
    peakRiskHour,
  };
}
