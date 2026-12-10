import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import jwt from "@fastify/jwt";
import multipart from "@fastify/multipart";
import rateLimit from "@fastify/rate-limit";
import Fastify from "fastify";
import { ZodError } from "zod";
import { config } from "./config.js";
import { db } from "./db/client.js";
import { registerAdminPortalRoutes } from "./routes/adminPortalRoutes.js";
import { registerAuthRoutes } from "./routes/authRoutes.js";
import { registerCommunityMarketRoutes } from "./routes/communityMarketRoutes.js";
import { registerUnionRoutes } from "./routes/unionRoutes.js";

function isAllowedOrigin(origin: string | undefined, configured: string[]): boolean {
  if (!origin) return true;
  if (configured.includes(origin)) return true;
  try {
    const u = new URL(origin);
    if (
      u.hostname === "localhost" ||
      u.hostname === "127.0.0.1" ||
      u.hostname === "vetuc.edu.vn" ||
      u.hostname.endsWith(".vetuc.edu.vn") ||
      u.hostname.endsWith(".tafidev.online") ||
      u.hostname.endsWith(".sslip.io")
    ) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

export async function buildApp() {
  const app = Fastify({
    logger: true,
    trustProxy: true,
    bodyLimit: 32 * 1024 * 1024,
  });

  await app.register(helmet, {
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
  });

  const configuredOrigins = config.PUBLIC_APP_URL.split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  await app.register(cors, {
    origin: (origin, cb) => {
      cb(null, isAllowedOrigin(origin, configuredOrigins));
    },
    credentials: false,
  });

  await app.register(jwt, { secret: config.JWT_SECRET });

  await app.register(rateLimit, {
    max: 300,
    timeWindow: "1 minute",
    allowList: (req) =>
      req.url.startsWith("/api/health") || req.url.startsWith("/api/media/"),
  });

  await app.register(multipart, {
    limits: { files: 10, fileSize: 25 * 1024 * 1024, fields: 20, parts: 30 },
  });

  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof ZodError) {
      const firstMsg = error.issues[0]?.message || "Dữ liệu không hợp lệ";
      return reply
        .code(400)
        .send({ error: firstMsg, details: error.issues });
    }
    const errObj = error as { code?: string; statusCode?: number; message?: string };
    if (errObj.code === "23505") {
      return reply.code(409).send({ error: "Dữ liệu đã tồn tại" });
    }
    if (errObj.statusCode === 429) {
      return reply.code(429).send({ error: "Quá nhiều yêu cầu, vui lòng thử lại sau ít giây" });
    }
    app.log.error(error);
    return reply
      .code(errObj.statusCode ?? 500)
      .send({ error: "Hệ thống chưa thể xử lý yêu cầu" });
  });

  app.get("/api/health", async () => {
    await db.query("SELECT 1");
    return { status: "ok", service: "congdoan-phuong-sai-gon", timestamp: new Date().toISOString() };
  });

  await registerAuthRoutes(app);
  await registerUnionRoutes(app);
  await registerCommunityMarketRoutes(app);
  await registerAdminPortalRoutes(app);

  app.addHook("onClose", async () => {
    await db.end();
  });

  return app;
}
