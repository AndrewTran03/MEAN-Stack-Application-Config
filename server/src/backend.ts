import "reflect-metadata";
import "./env-resolution.js";

import http from "node:http";

import config from "config";
import cors from "cors";
import express, { NextFunction, Request, Response } from "express";
import { Server } from "socket.io";
import type { DataSource } from "typeorm";

import { closeDBConnection, startDBConnection } from "./database/typeorm-connection-helper.js";
import router from "./routes/index.js";
import { createExpressResponse, handleControllerError, HTTP_STATUS_CODE } from "./shared/api-response.js";
import { LogField, LOGGER } from "./shared/logging/index.js";

type ShutdownDeps = {
  httpServer: http.Server;
  dbConnection: DataSource;
};

let isShuttingDown = false;

function isJsonSyntaxError(err: unknown): err is SyntaxError & { status: number } {
  return err instanceof SyntaxError && "status" in err && err.status === 400 && "body" in err;
}

function closeHttpServer(server: http.Server): Promise<void> {
  return new Promise((resolve) => {
    server.close(() => {
      resolve();
    });
  });
}

async function gracefulShutdown(reason: string, deps: ShutdownDeps): Promise<void> {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;

  LOGGER.info(`Received ${reason}. Shutting down gracefully...`);
  await closeHttpServer(deps.httpServer);
  await closeDBConnection(deps.dbConnection);
  process.exit(0);
}

function handleSignalFromOS(signal: string, deps: ShutdownDeps) {
  gracefulShutdown(signal, deps).catch((err: unknown) => {
    LOGGER.error(
      `Error during ${signal} shutdown`,
      LogField.error(err instanceof Error ? err : new Error(String(err)))
    );
    process.exit(1);
  });
}

async function main() {
  const dbConnection = await startDBConnection();

  const frontendClientUrl = config.get<string>("frontendClientUrl");
  const corsOptions: cors.CorsOptions = {
    origin: [frontendClientUrl],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"],
    credentials: true
  };

  const app = express();
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));
  app.use(cors(corsOptions));
  app.use(router);

  app.use((req: Request, res: Response) =>
    createExpressResponse(res, {
      status: HTTP_STATUS_CODE.NOT_FOUND,
      message: `Route ${req.method} ${req.originalUrl} not found`
    })
  );

  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
      next(err);
      return;
    }

    if (isJsonSyntaxError(err)) {
      return createExpressResponse(res, {
        status: HTTP_STATUS_CODE.BAD_REQUEST,
        message: "Invalid JSON request body"
      });
    }

    return handleControllerError(res, "Unhandled Express error", err);
  });

  // Socket.io Setup (Server):
  const httpServer = http.createServer(app);
  const ioSocket = new Server(httpServer, {
    cors: {
      origin: [frontendClientUrl],
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"]
    }
  });

  // Tracks incoming connections to Socket.IO server
  ioSocket.on("connection", (socket) => {
    LOGGER.debug("User connected to Socket.io", LogField.string("socketId", socket.id));

    socket.conn.on("close", (reason) => {
      LOGGER.debug("Socket.io user disconnected", LogField.string("reason", reason));
    });
  });

  const backendServerPort = config.get<number>("backendServerPort");
  const backendServerUrl = config.get<string>("backendServerUrl");

  httpServer.listen(backendServerPort, () => {
    LOGGER.info("Server started", LogField.string("url", backendServerUrl), LogField.int("port", backendServerPort));
  });

  const shutdownDeps: ShutdownDeps = {
    httpServer,
    dbConnection
  };

  process.on("SIGINT", () => handleSignalFromOS("SIGINT", shutdownDeps));
  process.on("SIGTERM", () => handleSignalFromOS("SIGTERM", shutdownDeps));
  shutdownDeps.httpServer.on("error", (err: Error) => {
    LOGGER.error("HTTP server error", LogField.error(err));
    handleSignalFromOS("HTTP_SERVER_ERROR", shutdownDeps);
  });
}

await main();
