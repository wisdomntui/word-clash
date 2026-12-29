import {execSync} from 'node:child_process';
import {existsSync, unlinkSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {
  PostgreSqlContainer,
  type StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import {testDatabaseUrlFile} from './test-database-url-file.ts';

const apiRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../..',
);

function runMigrations(databaseUrl: string): void {
  execSync('pnpm exec prisma migrate deploy', {
    cwd: apiRoot,
    env: {...process.env, DATABASE_URL: databaseUrl},
    stdio: 'pipe',
  });
}

export default async function globalSetup() {
  if (process.env.VITEST_SKIP_DB_SETUP === '1') {
    return async () => {};
  }

  if (existsSync(testDatabaseUrlFile)) {
    unlinkSync(testDatabaseUrlFile);
  }

  let databaseUrl =
    process.env.TEST_DATABASE_URL?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    '';
  let ownedContainer: StartedPostgreSqlContainer | undefined;

  if (!databaseUrl) {
    try {
      ownedContainer = await new PostgreSqlContainer(
        'postgres:16-alpine',
      ).start();
      databaseUrl = ownedContainer.getConnectionUri();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Testcontainers failed';
      throw new Error(
        `API tests require PostgreSQL. Start Docker or set DATABASE_URL / TEST_DATABASE_URL. (${message})`,
      );
    }
  } else {
    runMigrations(databaseUrl);
  }

  writeFileSync(testDatabaseUrlFile, databaseUrl, 'utf8');
  if (ownedContainer) {
    runMigrations(databaseUrl);
  }

  return async () => {
    await ownedContainer?.stop();
    if (existsSync(testDatabaseUrlFile)) {
      unlinkSync(testDatabaseUrlFile);
    }
  };
}