import bcrypt from "bcryptjs";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { db } from "../db/client.js";
import {
  mapPortalUser,
  normalizePhone,
  relativeTimeVi,
  requirePortalUser,
} from "../lib/authHelpers.js";

const ACCEPTED_MEDIA_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "application/pdf",
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

export async function registerAuthRoutes(app: FastifyInstance) {
  // Register new account
  app.post("/api/auth/register", async (request, reply) => {
    const input = z
      .object({
        fullName: z.string().trim().min(2, "Họ tên tối thiểu 2 ký tự").max(120),
        identifier: z.string().trim().min(4, "Nhập số điện thoại hoặc email"),
        password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự").max(128),
        unionUnit: z.string().trim().max(150).optional(),
        jobTitle: z.string().trim().max(120).optional(),
        memberCardNo: z.string().trim().max(60).optional(),
      })
      .parse(request.body);

    const isEmail = input.identifier.includes("@");
    const email = isEmail ? input.identifier.toLowerCase() : null;
    const phone = isEmail ? null : normalizePhone(input.identifier);

    if (!isEmail && !/^[0-9+]{9,15}$/.test(phone ?? "")) {
      return reply
        .code(400)
        .send({ error: "Số điện thoại hoặc email không hợp lệ" });
    }

    const existing = await db.query(
      "SELECT id FROM portal_users WHERE ($1::text IS NOT NULL AND phone=$1) OR ($2::text IS NOT NULL AND lower(email)=$2)",
      [phone, email],
    );
    if (existing.rowCount) {
      return reply
        .code(409)
        .send({ error: "Số điện thoại hoặc email này đã được đăng ký" });
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    const created = await db.query(
      `INSERT INTO portal_users(phone,email,password_hash,full_name,union_unit,job_title,member_card_no,role,status,verified)
       VALUES($1,$2,$3,$4,$5,$6,$7,'member','active',false)
       RETURNING *`,
      [
        phone,
        email,
        passwordHash,
        input.fullName,
        input.unionUnit || "Chưa có CĐCS (đoàn viên tự do)",
        input.jobTitle || "",
        input.memberCardNo || "",
      ],
    );

    const user = mapPortalUser(created.rows[0]);
    const token = await reply.jwtSign(
      {
        sub: user.id,
        username: user.phone || user.email || user.id,
        role: user.role,
        kind: "portal",
      },
      { expiresIn: "30d" },
    );

    await db.query(
      `INSERT INTO notifications(user_id,title,icon,display_time,is_read)
       VALUES($1,$2,'shield','Vừa xong',false)`,
      [
        user.id,
        `Chào mừng ${user.fullName} tham gia Cổng thông tin Công đoàn phường Sài Gòn!`,
      ],
    );

    return reply.code(201).send({ token, user });
  });

  // Login with phone / email / username + password
  app.post("/api/auth/login", async (request, reply) => {
    const input = z
      .object({
        identifier: z.string().trim().min(2),
        password: z.string().min(1),
      })
      .parse(request.body);

    const raw = input.identifier.trim();
    const normPhone = normalizePhone(raw);
    const lower = raw.toLowerCase();

    const res = await db.query(
      `SELECT * FROM portal_users
       WHERE lower(username)=$1 OR lower(email)=$1 OR phone=$2
       LIMIT 1`,
      [lower, normPhone],
    );

    const row = res.rows[0];
    if (!row || !(await bcrypt.compare(input.password, String(row.password_hash)))) {
      return reply
        .code(401)
        .send({ error: "Tài khoản hoặc mật khẩu không chính xác" });
    }
    if (row.status === "suspended") {
      return reply
        .code(403)
        .send({ error: "Tài khoản đang bị tạm dừng. Liên hệ Văn phòng Công đoàn." });
    }

    const user = mapPortalUser(row);
    const token = await reply.jwtSign(
      {
        sub: user.id,
        username: user.username || user.phone || user.email || user.id,
        role: user.role,
        kind: "portal",
      },
      { expiresIn: "30d" },
    );

    return { token, user };
  });

  // Current authenticated user
  app.get("/api/auth/me", async (request, reply) => {
    const user = await requirePortalUser(request, reply);
    if (!user) return;
    return { user };
  });

  // Update profile
  app.put("/api/profile", async (request, reply) => {
    const user = await requirePortalUser(request, reply);
    if (!user) return;

    const input = z
      .object({
        fullName: z.string().trim().min(2).max(120),
        phone: z.string().trim().max(20).optional().nullable(),
        email: z.string().trim().max(150).optional().nullable(),
        unionUnit: z.string().trim().max(150).optional(),
        jobTitle: z.string().trim().max(120).optional(),
        memberCardNo: z.string().trim().max(60).optional(),
        bio: z.string().trim().max(500).optional(),
        avatarUrl: z.string().trim().max(500).optional(),
      })
      .parse(request.body);

    const phone = input.phone ? normalizePhone(input.phone) : null;
    const email = input.email ? input.email.toLowerCase() : null;

    const updated = await db.query(
      `UPDATE portal_users
       SET full_name=$1,
           phone=COALESCE($2, phone),
           email=COALESCE($3, email),
           union_unit=COALESCE($4, union_unit),
           job_title=COALESCE($5, job_title),
           member_card_no=COALESCE($6, member_card_no),
           bio=COALESCE($7, bio),
           avatar_url=COALESCE($8, avatar_url),
           updated_at=now()
       WHERE id=$9
       RETURNING *`,
      [
        input.fullName,
        phone,
        email,
        input.unionUnit ?? user.unionUnit,
        input.jobTitle ?? user.jobTitle,
        input.memberCardNo ?? user.memberCardNo,
        input.bio ?? user.bio,
        input.avatarUrl ?? user.avatarUrl,
        user.id,
      ],
    );

    // Sync avatar & author name onto user's posts and reels
    const nextUser = mapPortalUser(updated.rows[0]);
    await db.query(
      "UPDATE community_posts SET author_name=$1, author_avatar=$2 WHERE user_id=$3",
      [nextUser.fullName, nextUser.avatarUrl, user.id],
    );
    await db.query(
      "UPDATE community_reels SET author_name=$1, author_avatar=$2 WHERE user_id=$3",
      [nextUser.fullName, nextUser.avatarUrl, user.id],
    );

    return { user: nextUser };
  });

  // Change password
  app.put("/api/profile/password", async (request, reply) => {
    const user = await requirePortalUser(request, reply);
    if (!user) return;

    const input = z
      .object({
        currentPassword: z.string().min(1),
        newPassword: z.string().min(6, "Mật khẩu mới tối thiểu 6 ký tự").max(128),
      })
      .parse(request.body);

    const res = await db.query<{ password_hash: string }>(
      "SELECT password_hash FROM portal_users WHERE id=$1",
      [user.id],
    );
    if (!res.rowCount || !(await bcrypt.compare(input.currentPassword, res.rows[0]!.password_hash))) {
      return reply.code(400).send({ error: "Mật khẩu hiện tại không đúng" });
    }

    const nextHash = await bcrypt.hash(input.newPassword, 10);
    await db.query(
      "UPDATE portal_users SET password_hash=$1, updated_at=now() WHERE id=$2",
      [nextHash, user.id],
    );
    return { ok: true };
  });

  // Member verification submission
  app.post("/api/profile/verify", async (request, reply) => {
    const user = await requirePortalUser(request, reply);
    if (!user) return;

    const input = z
      .object({
        fullName: z.string().trim().min(2).max(120),
        unionUnit: z.string().trim().min(2).max(150),
        memberCardNo: z.string().trim().max(60).optional(),
        verificationDocUrl: z.string().trim().max(500).optional(),
      })
      .parse(request.body);

    const updated = await db.query(
      `UPDATE portal_users
       SET full_name=$1,
           union_unit=$2,
           member_card_no=COALESCE($3, member_card_no),
           verification_doc_url=COALESCE($4, verification_doc_url),
           status='pending',
           updated_at=now()
       WHERE id=$5
       RETURNING *`,
      [
        input.fullName,
        input.unionUnit,
        input.memberCardNo ?? "",
        input.verificationDocUrl ?? user.verificationDocUrl,
        user.id,
      ],
    );

    await db.query(
      `INSERT INTO notifications(user_id,title,icon,display_time,is_read)
       VALUES($1,'Đã gửi yêu cầu xác thực đoàn viên. Cán bộ CĐCS sẽ đối chiếu và duyệt sớm.','shield','Vừa xong',false)`,
      [user.id],
    );

    return { user: mapPortalUser(updated.rows[0]) };
  });

  // Profile complete activity overview
  app.get("/api/profile/activity", async (request, reply) => {
    const user = await requirePortalUser(request, reply);
    if (!user) return;

    const [
      posts,
      reels,
      events,
      welfare,
      lawQuestions,
      courses,
      bookings,
      market,
      jobs,
      memberships,
    ] = await Promise.all([
      db.query(
        `SELECT id,group_name,content,media_urls,status,display_time,created_at
         FROM community_posts WHERE user_id=$1 ORDER BY created_at DESC LIMIT 30`,
        [user.id],
      ),
      db.query(
        `SELECT id,group_name,caption,hashtag,media_url,is_video,status,created_at
         FROM community_reels WHERE user_id=$1 ORDER BY created_at DESC LIMIT 30`,
        [user.id],
      ),
      db.query(
        `SELECT e.id,e.title,e.weekday,e.day_num,e.month_label,e.location,er.created_at
         FROM event_registrations er JOIN events e ON e.id=er.event_id
         WHERE er.user_id=$1 ORDER BY er.created_at DESC`,
        [user.id],
      ),
      db.query(
        `SELECT id,program_title,content,status,status_tag,display_date,created_at
         FROM welfare_requests WHERE user_id=$1 ORDER BY created_at DESC`,
        [user.id],
      ),
      db.query(
        `SELECT id,category,question,answer,status,status_tag,created_at
         FROM law_questions WHERE user_id=$1 ORDER BY created_at DESC`,
        [user.id],
      ),
      db.query(
        `SELECT cr.id,cr.code,cr.schedule,cr.status,cr.created_at,c.name AS course_name,c.start_date
         FROM course_registrations cr JOIN courses c ON c.id=cr.course_id
         WHERE cr.user_id=$1 ORDER BY cr.created_at DESC`,
        [user.id],
      ),
      db.query(
        `SELECT sb.id,sb.code,sb.booking_date,sb.time_slot,sb.note,sb.status,sb.created_at,s.name AS service_name,s.scope
         FROM service_bookings sb JOIN services s ON s.id=sb.service_id
         WHERE sb.user_id=$1 ORDER BY sb.created_at DESC`,
        [user.id],
      ),
      db.query(
        `SELECT id,title,price_label,category,image_url,status,created_at
         FROM market_items WHERE user_id=$1 ORDER BY created_at DESC`,
        [user.id],
      ),
      db.query(
        `SELECT ja.id,ja.status,ja.created_at,j.title,j.company,j.salary
         FROM job_applications ja JOIN job_postings j ON j.id=ja.job_id
         WHERE ja.user_id=$1 ORDER BY ja.created_at DESC`,
        [user.id],
      ),
      db.query(
        `SELECT id,code,full_name,phone,union_unit,step,status,created_at
         FROM membership_applications WHERE user_id=$1 ORDER BY created_at DESC`,
        [user.id],
      ),
    ]);

    return {
      posts: posts.rows.map((p) => ({
        id: p.id,
        groupName: p.group_name,
        content: p.content,
        mediaUrls: p.media_urls ?? [],
        status: p.status,
        timeLabel: relativeTimeVi(p.created_at, p.display_time),
      })),
      reels: reels.rows.map((r) => ({
        id: r.id,
        groupName: r.group_name,
        caption: r.caption,
        hashtag: r.hashtag,
        mediaUrl: r.media_url,
        isVideo: r.is_video,
        status: r.status,
        createdAt: r.created_at,
      })),
      events: events.rows,
      welfare: welfare.rows,
      lawQuestions: lawQuestions.rows,
      courses: courses.rows,
      bookings: bookings.rows,
      market: market.rows,
      jobs: jobs.rows,
      memberships: memberships.rows,
    };
  });

  // Unified media upload (images, videos, PDFs stored in PostgreSQL media_assets)
  app.post("/api/media/upload", async (request, reply) => {
    const file = await request.file({ limits: { fileSize: 25 * 1024 * 1024 } });
    if (!file) return reply.code(400).send({ error: "Vui lòng chọn tệp" });
    if (!ACCEPTED_MEDIA_TYPES.has(file.mimetype)) {
      return reply
        .code(400)
        .send({ error: `Định dạng tệp ${file.mimetype} chưa được hỗ trợ` });
    }
    const content = await file.toBuffer();
    if (!content.length) {
      return reply.code(400).send({ error: "Tệp tải lên trống" });
    }
    const result = await db.query<{
      id: string;
      original_name: string;
      mime_type: string;
      size_bytes: number;
    }>(
      `INSERT INTO media_assets(original_name,mime_type,size_bytes,content)
       VALUES($1,$2,$3,$4)
       RETURNING id,original_name,mime_type,size_bytes`,
      [file.filename, file.mimetype, content.length, content],
    );
    const asset = result.rows[0]!;
    return reply.code(201).send({
      id: asset.id,
      url: `/api/media/${asset.id}`,
      name: asset.original_name,
      mimeType: asset.mime_type,
      sizeBytes: asset.size_bytes,
      isVideo: asset.mime_type.startsWith("video/"),
    });
  });

  // Media serving with HTTP Range support for videos
  app.get<{ Params: { id: string } }>("/api/media/:id", async (request, reply) => {
    if (!/^[0-9a-f-]{36}$/i.test(request.params.id)) {
      return reply.code(404).send({ error: "Không tìm thấy tệp" });
    }
    const result = await db.query<{
      original_name: string;
      mime_type: string;
      content: Buffer;
    }>(
      "SELECT original_name,mime_type,content FROM media_assets WHERE id=$1",
      [request.params.id],
    );
    if (!result.rowCount) {
      return reply.code(404).send({ error: "Không tìm thấy tệp" });
    }
    const file = result.rows[0]!;
    const total = file.content.length;
    const range = request.headers.range;

    if (range && file.mime_type.startsWith("video/")) {
      const match = /bytes=(\d*)-(\d*)/.exec(range);
      if (match) {
        const start = match[1] ? Number(match[1]) : 0;
        const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
        const chunk = file.content.subarray(start, end + 1);
        return reply
          .code(206)
          .header("Content-Range", `bytes ${start}-${end}/${total}`)
          .header("Accept-Ranges", "bytes")
          .header("Content-Length", String(chunk.length))
          .header("Content-Type", file.mime_type)
          .header("Cache-Control", "public, max-age=31536000, immutable")
          .send(chunk);
      }
    }

    return reply
      .header("Content-Type", file.mime_type)
      .header("Accept-Ranges", "bytes")
      .header("Cache-Control", "public, max-age=31536000, immutable")
      .send(file.content);
  });
}
