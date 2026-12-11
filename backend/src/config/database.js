import fs from 'fs';
import path from 'path';
import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

// Tests use an in-memory database, so running them can never touch development data.
function resolveStorage() {
  if (process.env.NODE_ENV === 'test') return ':memory:';
  const file = path.resolve(process.env.DB_FILE || './data/dev.sqlite');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  return file;
}

export const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: resolveStorage(),
  logging: false,
});
