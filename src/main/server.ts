import 'dotenv/config';
import { connectMongo, disconnectMongo } from '../infrastructure/database/mongoose/connection.js';
import { createApp } from '../presentation/http/app.js';
import { StorageDriver, buildContainer } from './container.js';

/**
 * Application Entry Point (Main Layer).
 * Reads environment configuration, connects infrastructure (MongoDB if selected),
 * builds the dependency container, and starts the Express HTTP server.
 */
async function bootstrap(): Promise<void> {
  const port = Number(process.env.PORT ?? 3000);
  const mongoUri = process.env.MONGO_URI ?? 'mongodb://localhost:27017/clean_arch_tasks';
  const driver: StorageDriver =
    process.env.STORAGE_DRIVER === 'memory' ? 'memory' : 'mongo';

  if (driver === 'mongo') {
    await connectMongo(mongoUri);
  } else {
    console.log('Running with InMemoryTaskRepository (no MongoDB connection required)');
  }

  const { taskController } = buildContainer(driver);
  const app = createApp(taskController);

  const server = app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      if (driver === 'mongo') {
        await disconnectMongo();
      }
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
