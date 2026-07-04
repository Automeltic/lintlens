import crypto from 'crypto';

export function hashSHA256(content: string): string {
  return crypto.createHash('sha256').update(content).digest('hex');
}

export function generateApiKey(): string {
  return `ll_${crypto.randomBytes(32).toString('hex')}`;
}

export function hashApiKey(apiKey: string): string {
  return hashSHA256(apiKey);
}

export function maskApiKey(apiKey: string): string {
  if (apiKey.length < 8) {
    return '***';
  }
  return `${apiKey.slice(0, 4)}...${apiKey.slice(-4)}`;
}
