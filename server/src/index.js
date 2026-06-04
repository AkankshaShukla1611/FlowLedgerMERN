require('dotenv').config();

process.on('unhandledRejection', (reason, promise) => {
  console.error('[unhandledRejection]', {
    reason:
      reason instanceof Error
        ? { name: reason.name, message: reason.message, stack: reason.stack }
        : reason,
    promise: String(promise),
  });
});

process.on('uncaughtException', (error) => {
  console.error('[uncaughtException]', {
    name: error.name,
    message: error.message,
    stack: error.stack,
  });
  process.exit(1);
});

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const disconnectDB = require('./config/db').disconnectDB;
const apiRoutes = require('./routes');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

let server = null;
let isShuttingDown = false;

if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    credentials: true,
  })
);

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Flowledger API',
    health: '/api/health',
  });
});
app.use(express.json());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.use('/api', apiRoutes);

app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  if (server) {
    console.warn('Server is already running — skipping duplicate app.listen()');
    return server;
  }

  await connectDB();

  return new Promise((resolve, reject) => {
    server = app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      resolve(server);
    });

    server.on('error', (error) => {
      server = null;

      if (error.code === 'EADDRINUSE') {
        console.error(
          `[server error] Port ${PORT} is already in use. Stop the other process or set a different PORT.`
        );
      } else {
        console.error('[server error]', {
          name: error.name,
          message: error.message,
          code: error.code,
          stack: error.stack,
        });
      }

      reject(error);
    });
  });
};

const shutdown = async (signal) => {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;
  console.log(`\n[shutdown] ${signal} received — closing server...`);

  const closeServer = () =>
    new Promise((resolve) => {
      if (!server) {
        resolve();
        return;
      }

      server.close((error) => {
        if (error) {
          console.error('[shutdown] Error closing HTTP server:', error.message);
        } else {
          console.log('[shutdown] HTTP server closed');
        }
        server = null;
        resolve();
      });
    });

  try {
    await closeServer();
    await disconnectDB();
    console.log('[shutdown] Graceful shutdown complete');
  } catch (error) {
    console.error('[shutdown] Error during shutdown:', error.message);
  }
};

const handleShutdownSignal = (signal) => {
  shutdown(signal)
    .then(() => {
      process.exit(0);
    })
    .catch(() => {
      process.exit(1);
    });
};

process.on('SIGTERM', () => handleShutdownSignal('SIGTERM'));
process.on('SIGINT', () => handleShutdownSignal('SIGINT'));

// Nodemon sends SIGUSR2 on restart — release port before the new process starts.
process.once('SIGUSR2', () => {
  shutdown('SIGUSR2')
    .then(() => {
      process.kill(process.pid, 'SIGUSR2');
    })
    .catch(() => {
      process.kill(process.pid, 'SIGUSR2');
    });
});

startServer().catch((error) => {
  console.error('Failed to start server:', error.message);
  process.exit(1);
});
