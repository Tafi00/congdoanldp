import { randomInt } from "node:crypto";
import type { FastifyReply, FastifyRequest } from "fastify";
import { db } from "../db/client.js";

export interface PortalUserPublic {
  id: string;
  fullName: string;
  phone: string | null;
  email: string | null;
  username: string | null;
  avatarUrl: string;
  unionUnit: string;
  jobTitle: string;
  memberCardNo: string;
  verificationDocUrl: string;
  bio: string;
  role: "member" | "officer" | "admin";
  status: "active" | "pending" | "suspended";
  verified: boolean;
  createdAt: string;
}

export function mapPortalUser(row: Record<string, unknown>): PortalUserPublic {
  return {
    id: String(row.id),
    fullName: String(row.full_name ?? ""),
    phone: row.phone ? String(row.phone) : null,
    email: row.email ? String(row.email) : null,
    username: row.username ? String(row.username) : null,
    avatarUrl: String(row.avatar_url ?? ""),
    unionUnit: String(row.union_unit ?? ""),
    jobTitle: String(row.job_title ?? ""),
    memberCardNo: String(row.member_card_no ?? ""),
    verificationDocUrl: String(row.verification_doc_url ?? ""),
    bio: String(row.bio ?? ""),
    role: (row.role as PortalUserPublic["role"]) ?? "member",
    status: (row.status as PortalUserPublic["status"]) ?? "active",
    verified: Boolean(row.verified),
    createdAt: String(row.created_at ?? ""),
  };
}

export function normalizePhone(value: string): string {
  return value.replace(/\s+/g, "").trim();
}

export function makeShortCode(prefix: string, digits = 4): string {
  const min = 10 ** (digits - 1);
  const max = 10 ** digits;
  return `${prefix}-${randomInt(min, max)}`;
}

export function formatDateVi(date = new Date()): string {
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function relativeTimeVi(input: string | Date, fallback = ""): string {
  if (fallback) return fallback;
  const date = typeof input === "string" ? new Date(input) : input;
  const diffMs = Date.now() - date.getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return "Vừa xong";
  if (mins < 60) return `${mins} phút trước`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Hôm qua";
  if (days < 7) return `${days} ngày trước`;
  return formatDateVi(date);
}

export async function getOptionalPortalUser(
  request: FastifyRequest,
): Promise<PortalUserPublic | null> {
  const auth = request.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) return null;
  try {
    await request.jwtVerify();
    const res = await db.query(
      "SELECT * FROM portal_users WHERE id=$1 AND status <> 'suspended'",
      [request.user.sub],
    );
    if (!res.rowCount) return null;
    return mapPortalUser(res.rows[0]);
  } catch {
    return null;
  }
}

export async function requirePortalUser(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<PortalUserPublic | null> {
  try {
    await request.jwtVerify();
  } catch {
    reply.code(401).send({ error: "Vui lòng đăng nhập để tiếp tục" });
    return null;
  }
  const res = await db.query("SELECT * FROM portal_users WHERE id=$1", [
    request.user.sub,
  ]);
  if (!res.rowCount) {
    reply.code(401).send({ error: "Phiên đăng nhập không hợp lệ" });
    return null;
  }
  const user = mapPortalUser(res.rows[0]);
  if (user.status === "suspended") {
    reply.code(403).send({ error: "Tài khoản đang bị tạm dừng" });
    return null;
  }
  return user;
}

export async function requireOfficerUser(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<PortalUserPublic | null> {
  const user = await requirePortalUser(request, reply);
  if (!user) return null;
  if (user.role !== "admin" && user.role !== "officer") {
    reply
      .code(403)
      .send({ error: "Chỉ cán bộ quản trị Công đoàn mới có quyền truy cập" });
    return null;
  }
  return user;
}
