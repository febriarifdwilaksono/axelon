import { Pool } from "pg";

const g = globalThis as unknown as { __axelonPool?: Pool };

export const pool =
  g.__axelonPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
  });

if (process.env.NODE_ENV !== "production") g.__axelonPool = pool;
