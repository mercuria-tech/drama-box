const UNIT_IN_SECONDS: Record<string, number> = {
  s: 1,
  m: 60,
  h: 3600,
  d: 86400,
};

export const ttlInSeconds = (ttl: string): number => {
  const match = ttl.trim().match(/^(\d+)([smhd])$/i);
  if (!match) {
    return 0;
  }
  const [, value, unit] = match;
  if (!unit || !value) return 0;
  const unitKey = unit.toLowerCase() as keyof typeof UNIT_IN_SECONDS;
  return parseInt(value, 10) * (UNIT_IN_SECONDS[unitKey] ?? 1);
};

