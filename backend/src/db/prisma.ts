import { PrismaClient } from '../generated/prisma/client';
import { env } from '../config/env';

process.env.DATABASE_URL = env.DATABASE_URL;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const prisma = new (PrismaClient as any)();

export default prisma;
