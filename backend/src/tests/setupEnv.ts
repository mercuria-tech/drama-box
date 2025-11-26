process.env.DATABASE_URL ||= 'postgresql://postgres:postgres@localhost:5432/dramabox_test';
process.env.JWT_ACCESS_SECRET ||= 'test-access-secret-test-access-secret';
process.env.JWT_REFRESH_SECRET ||= 'test-refresh-secret-test-refresh-secret';
process.env.JWT_ACCESS_TTL ||= '15m';
process.env.JWT_REFRESH_TTL ||= '30d';
process.env.WALLET_ENCRYPTION_KEY ||= 'test-wallet-encryption-key-123456';
process.env.PORT ||= '4000';
process.env.NODE_ENV ||= 'test';

