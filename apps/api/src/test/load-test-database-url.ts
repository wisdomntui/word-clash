import {existsSync, readFileSync} from 'node:fs';
import {testDatabaseUrlFile} from './test-database-url-file.ts';

export const hasIntegrationDatabase = (): boolean => {
  if (process.env.DATABASE_URL?.trim()) {
    return true;
  }

  if (!existsSync(testDatabaseUrlFile)) {
    return false;
  }

  const fromFile = readFileSync(testDatabaseUrlFile, 'utf8').trim();
  if (fromFile) {
    process.env.DATABASE_URL = fromFile;
    return true;
  }

  return false;
};

hasIntegrationDatabase();