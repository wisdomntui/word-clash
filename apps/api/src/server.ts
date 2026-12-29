import {createApp} from './app.ts';
import {loadEnv} from './config/env.ts';
import {createLogger} from './logging/logger.ts';

const env = loadEnv();
const logger = createLogger(env);
const app = createApp({env, logger});

app.listen(env.PORT, () => {
  logger.info(
    {port: env.PORT},
    `Word Clash API running at http://localhost:${env.PORT}`,
  );
});
