import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { db } from "../db/client.js";
import {
  formatDateVi,
  getOptionalPortalUser,
  normalizePhone,
  relativeTimeVi,
  requirePortalUser,
} from "../lib/authHelpers.js";

export async function registerCommunityMarketRoutes(app: FastifyInstance) {
  // ---- Community Posts ----
  app.get<{ Querystring: { group?: string } }>(
    "/api/community/posts",
    async (request) => {
      const user = await getOptionalPortalUser(request);
      const group = (request.query.group ?? "").trim();
      const filterGroup = group && group !== "Tất cả hoạt động";

      const params: unknown[] = [user?.id ?? null];
      let where = "(p.status='approved' OR ($1::uuid IS NOT NULL AND p.user_id=$1))";
      if (filterGroup) {
        params.push(group);
        where += ` AND p.group_name=$${params.length}`;
      }

      const postsRes = await db.query(
        `SELECT p.*,
                (SELECT count(*)::int FROM community_likes l WHERE l.target_type='post' AND l.target_id=p.id) AS extra_likes,
                EXISTS(SELECT 1 FROM community_likes l WHERE l.target_type='post' AND l.target_id=p.id AND l.user_id=$1) AS liked_by_me
         FROM community_posts p
         WHERE ${where}
         ORDER BY p.pinned DESC, p.created_at DESC
         LIMIT 50`,
        params,
      );

      const postIds = postsRes.rows.map((r) => r.id);
      const commentsByPost = new Map<
        string,
        Array<{ id: string; userId: string | null; authorName: string; authorAvatar: string; content: string; timeLabel: string }>
      >();

      if (postIds.length > 0) {
        const cmRes = await db.query(
          `SELECT id,target_id,user_id,author_name,author_avatar,content,created_at
           FROM community_comments
           WHERE target_type='post' AND target_id = ANY($1::uuid[])
           ORDER BY created_at ASC`,
          [postIds],
        );
        for (const c of cmRes.rows) {
          const list = commentsByPost.get(c.target_id) ?? [];
          list.push({
            id: c.id,
            userId: c.user_id,
            authorName: c.author_name,
            authorAvatar: c.author_avatar || "",
            content: c.content,
            timeLabel: relativeTimeVi(c.created_at),
          });
          commentsByPost.set(c.target_id, list);
        }
      }

      return {
        items: postsRes.rows.map((p) => ({
          id: p.id,
          userId: p.user_id,
          authorName: p.author_name,
          authorUnit: p.author_unit,
          authorAvatar: p.author_avatar || "",
          groupName: p.group_name,
          content: p.content,
          tags: p.tags || "",
          imgs: (p.media_urls as string[]) ?? [],
          hue: p.hue,
          likes: Number(p.base_likes) + Number(p.extra_likes),
          liked: Boolean(p.liked_by_me),
          pinned: Boolean(p.pinned),
          status: p.status,
          timeLabel: relativeTimeVi(p.created_at, p.display_time),
          comments: commentsByPost.get(p.id) ?? [],
        })),
      };
    },
  );

  app.post("/api/community/posts", async (request, reply) => {
    const user = await requirePortalUser(request, reply);
    if (!user) return;

    const input = z
      .object({
        content: z.string().trim().max(4000).default(""),
        groupName: z.string().trim().max(120).default("Tất cả hoạt động"),
        tags: z.string().trim().max(200).default(""),
        mediaUrls: z.array(z.string().trim().min(1)).max(12).default([]),
      })
      .parse(request.body);

    if (!input.content && input.mediaUrls.length === 0) {
      return reply
        .code(400)
        .send({ error: "Vui lòng nhập nội dung hoặc đính kèm ít nhất 1 ảnh" });
    }

    const isPrivileged = user.role === "admin" || user.role === "officer" || user.verified;
    const status = isPrivileged ? "approved" : "pending";
    const unitLabel = user.unionUnit.startsWith("CĐCS")
      ? user.unionUnit
      : `CĐCS ${user.unionUnit}`;

    const created = await db.query(
      `INSERT INTO community_posts(user_id,author_name,author_unit,author_avatar,group_name,content,tags,media_urls,hue,base_likes,status,display_time)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,215,0,$9,'')
       RETURNING *`,
      [
        user.id,
        user.fullName,
        unitLabel,
        user.avatarUrl,
        input.groupName,
        input.content,
        input.tags,
        JSON.stringify(input.mediaUrls),
        status,
      ],
    );

    const p = created.rows[0];
    return reply.code(201).send({
      id: p.id,
      userId: p.user_id,
      authorName: p.author_name,
      authorUnit: p.author_unit,
      authorAvatar: p.author_avatar || "",
      groupName: p.group_name,
      content: p.content,
      tags: p.tags || "",
      imgs: (p.media_urls as string[]) ?? [],
      hue: p.hue,
      likes: 0,
      liked: false,
      pinned: false,
      status: p.status,
      timeLabel: "Vừa xong",
      comments: [],
    });
  });

  app.delete<{ Params: { id: string } }>(
    "/api/community/posts/:id",
    async (request, reply) => {
      const user = await requirePortalUser(request, reply);
      if (!user) return;
      const isOfficer = user.role === "admin" || user.role === "officer";
      const res = isOfficer
        ? await db.query("DELETE FROM community_posts WHERE id=$1 RETURNING id", [
            request.params.id,
          ])
        : await db.query(
            "DELETE FROM community_posts WHERE id=$1 AND user_id=$2 RETURNING id",
            [request.params.id, user.id],
          );
      if (!res.rowCount) {
        return reply
          .code(404)
          .send({ error: "Không tìm thấy bài viết hoặc bạn không có quyền xóa" });
      }
      await db.query(
        "DELETE FROM community_comments WHERE target_type='post' AND target_id=$1",
        [request.params.id],
      );
      await db.query(
        "DELETE FROM community_likes WHERE target_type='post' AND target_id=$1",
        [request.params.id],
      );
      return { ok: true };
    },
  );

  app.post<{ Params: { id: string } }>(
    "/api/community/posts/:id/like",
    async (request, reply) => {
      const user = await requirePortalUser(request, reply);
      if (!user) return;

      const existing = await db.query(
        "SELECT id FROM community_likes WHERE target_type='post' AND target_id=$1 AND user_id=$2",
        [request.params.id, user.id],
      );
      let liked = false;
      if (existing.rowCount) {
        await db.query("DELETE FROM community_likes WHERE id=$1", [
          existing.rows[0].id,
        ]);
        liked = false;
      } else {
        await db.query(
          "INSERT INTO community_likes(target_type,target_id,user_id) VALUES('post',$1,$2) ON CONFLICT DO NOTHING",
          [request.params.id, user.id],
        );
        liked = true;
      }

      const countRes = await db.query(
        `SELECT p.base_likes,
                (SELECT count(*)::int FROM community_likes l WHERE l.target_type='post' AND l.target_id=p.id) AS extra_likes
         FROM community_posts p WHERE p.id=$1`,
        [request.params.id],
      );
      const row = countRes.rows[0];
      return {
        liked,
        likes: row ? Number(row.base_likes) + Number(row.extra_likes) : 0,
      };
    },
  );

  app.post<{ Params: { id: string } }>(
    "/api/community/posts/:id/comments",
    async (request, reply) => {
      const user = await requirePortalUser(request, reply);
      if (!user) return;
      const input = z
        .object({ content: z.string().trim().min(1).max(1000) })
        .parse(request.body);

      const created = await db.query(
        `INSERT INTO community_comments(target_type,target_id,user_id,author_name,author_avatar,content)
         VALUES('post',$1,$2,$3,$4,$5)
         RETURNING id,user_id,author_name,author_avatar,content,created_at`,
        [request.params.id, user.id, user.fullName, user.avatarUrl, input.content],
      );

      // Notify post author if commenting on someone else's post
      const postOwner = await db.query<{ user_id: string | null }>(
        "SELECT user_id FROM community_posts WHERE id=$1",
        [request.params.id],
      );
      const ownerId = postOwner.rows[0]?.user_id;
      if (ownerId && ownerId !== user.id) {
        await db.query(
          `INSERT INTO notifications(user_id,title,icon,display_time,is_read)
           VALUES($1,$2,'chat','Vừa xong',false)`,
          [ownerId, `${user.fullName} đã bình luận bài viết của bạn`],
        );
      }

      const c = created.rows[0];
      return reply.code(201).send({
        id: c.id,
        userId: c.user_id,
        authorName: c.author_name,
        authorAvatar: c.author_avatar || "",
        content: c.content,
        timeLabel: "Vừa xong",
      });
    },
  );

  // ---- Community Reels ----
  app.get("/api/community/reels", async (request) => {
    const user = await getOptionalPortalUser(request);
    const res = await db.query(
      `SELECT r.*,
              (SELECT count(*)::int FROM community_likes l WHERE l.target_type='reel' AND l.target_id=r.id) AS extra_likes,
              EXISTS(SELECT 1 FROM community_likes l WHERE l.target_type='reel' AND l.target_id=r.id AND l.user_id=$1) AS liked_by_me
       FROM community_reels r
       WHERE r.status='approved' OR ($1::uuid IS NOT NULL AND r.user_id=$1)
       ORDER BY r.created_at DESC
       LIMIT 30`,
      [user?.id ?? null],
    );

    const reelIds = res.rows.map((r) => r.id);
    const commentsByReel = new Map<
      string,
      Array<{ id: string; authorName: string; content: string; timeLabel: string }>
    >();

    if (reelIds.length > 0) {
      const cmRes = await db.query(
        `SELECT id,target_id,author_name,content,created_at
         FROM community_comments
         WHERE target_type='reel' AND target_id = ANY($1::uuid[])
         ORDER BY created_at ASC`,
        [reelIds],
      );
      for (const c of cmRes.rows) {
        const list = commentsByReel.get(c.target_id) ?? [];
        list.push({
          id: c.id,
          authorName: c.author_name,
          content: c.content,
          timeLabel: relativeTimeVi(c.created_at),
        });
        commentsByReel.set(c.target_id, list);
      }
    }

    return {
      items: res.rows.map((r) => ({
        id: r.id,
        userId: r.user_id,
        authorName: r.author_name,
        authorUnit: r.author_unit,
        authorAvatar: r.author_avatar || "",
        groupName: r.group_name,
        caption: r.caption,
        hashtag: r.hashtag || "",
        mediaUrl: r.media_url,
        isVideo: Boolean(r.is_video),
        durationLabel: r.duration_label || "",
        likes: Number(r.base_likes) + Number(r.extra_likes),
        liked: Boolean(r.liked_by_me),
        status: r.status,
        comments: commentsByReel.get(r.id) ?? [],
      })),
    };
  });

  app.post("/api/community/reels", async (request, reply) => {
    const user = await requirePortalUser(request, reply);
    if (!user) return;

    const input = z
      .object({
        caption: z.string().trim().min(1).max(1000),
        hashtag: z.string().trim().max(120).default(""),
        groupName: z.string().trim().max(120).default("Tất cả đoàn viên phường"),
        mediaUrl: z.string().trim().min(1),
        isVideo: z.boolean().default(false),
      })
      .parse(request.body);

    const status = user.role === "admin" || user.role === "officer" || user.verified ? "approved" : "pending";
    const unitLabel = user.unionUnit.startsWith("CĐCS")
      ? user.unionUnit
      : `CĐCS ${user.unionUnit}`;

    const created = await db.query(
      `INSERT INTO community_reels(user_id,author_name,author_unit,author_avatar,group_name,caption,hashtag,media_url,is_video,status)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [
        user.id,
        user.fullName,
        unitLabel,
        user.avatarUrl,
        input.groupName,
        input.caption,
        input.hashtag,
        input.mediaUrl,
        input.isVideo,
        status,
      ],
    );

    const r = created.rows[0];
    return reply.code(201).send({
      id: r.id,
      userId: r.user_id,
      authorName: r.author_name,
      authorUnit: r.author_unit,
      authorAvatar: r.author_avatar || "",
      groupName: r.group_name,
      caption: r.caption,
      hashtag: r.hashtag || "",
      mediaUrl: r.media_url,
      isVideo: Boolean(r.is_video),
      durationLabel: "",
      likes: 0,
      liked: false,
      status: r.status,
      comments: [],
    });
  });

  app.delete<{ Params: { id: string } }>(
    "/api/community/reels/:id",
    async (request, reply) => {
      const user = await requirePortalUser(request, reply);
      if (!user) return;
      const isOfficer = user.role === "admin" || user.role === "officer";
      const res = isOfficer
        ? await db.query("DELETE FROM community_reels WHERE id=$1 RETURNING id", [
            request.params.id,
          ])
        : await db.query(
            "DELETE FROM community_reels WHERE id=$1 AND user_id=$2 RETURNING id",
            [request.params.id, user.id],
          );
      if (!res.rowCount) {
        return reply.code(404).send({ error: "Không tìm thấy video/ảnh" });
      }
      return { ok: true };
    },
  );

  app.post<{ Params: { id: string } }>(
    "/api/community/reels/:id/like",
    async (request, reply) => {
      const user = await requirePortalUser(request, reply);
      if (!user) return;

      const existing = await db.query(
        "SELECT id FROM community_likes WHERE target_type='reel' AND target_id=$1 AND user_id=$2",
        [request.params.id, user.id],
      );
      let liked = false;
      if (existing.rowCount) {
        await db.query("DELETE FROM community_likes WHERE id=$1", [
          existing.rows[0].id,
        ]);
      } else {
        await db.query(
          "INSERT INTO community_likes(target_type,target_id,user_id) VALUES('reel',$1,$2) ON CONFLICT DO NOTHING",
          [request.params.id, user.id],
        );
        liked = true;
      }

      const countRes = await db.query(
        `SELECT r.base_likes,
                (SELECT count(*)::int FROM community_likes l WHERE l.target_type='reel' AND l.target_id=r.id) AS extra_likes
         FROM community_reels r WHERE r.id=$1`,
        [request.params.id],
      );
      const row = countRes.rows[0];
      return {
        liked,
        likes: row ? Number(row.base_likes) + Number(row.extra_likes) : 0,
      };
    },
  );

  app.post<{ Params: { id: string } }>(
    "/api/community/reels/:id/comments",
    async (request, reply) => {
      const user = await requirePortalUser(request, reply);
      if (!user) return;
      const input = z
        .object({ content: z.string().trim().min(1).max(1000) })
        .parse(request.body);

      const created = await db.query(
        `INSERT INTO community_comments(target_type,target_id,user_id,author_name,author_avatar,content)
         VALUES('reel',$1,$2,$3,$4,$5)
         RETURNING id,author_name,content,created_at`,
        [request.params.id, user.id, user.fullName, user.avatarUrl, input.content],
      );

      const c = created.rows[0];
      return reply.code(201).send({
        id: c.id,
        authorName: c.author_name,
        content: c.content,
        timeLabel: "Vừa xong",
      });
    },
  );

  // ---- Notifications ----
  app.get("/api/notifications", async (request) => {
    const user = await getOptionalPortalUser(request);
    const res = await db.query(
      `SELECT id,title,icon,display_time,is_read,created_at
       FROM notifications
       WHERE user_id IS NULL OR user_id=$1
       ORDER BY created_at DESC LIMIT 40`,
      [user?.id ?? null],
    );
    return {
      items: res.rows.map((n) => ({
        id: n.id,
        t: n.title,
        i: n.icon,
        d: n.display_time || formatDateVi(new Date(n.created_at)),
        isRead: Boolean(n.is_read),
      })),
    };
  });

  app.post("/api/notifications/read-all", async (request) => {
    const user = await getOptionalPortalUser(request);
    if (user) {
      await db.query(
        "UPDATE notifications SET is_read=true WHERE user_id=$1 OR user_id IS NULL",
        [user.id],
      );
    } else {
      await db.query("UPDATE notifications SET is_read=true WHERE user_id IS NULL");
    }
    return { ok: true };
  });

  // ---- Market (Chợ Công đoàn) ----
  app.get("/api/market", async (request) => {
    const user = await getOptionalPortalUser(request);
    const res = await db.query(
      `SELECT * FROM market_items
       WHERE status='approved' OR ($1::uuid IS NOT NULL AND user_id=$1 AND status IN ('pending','sold'))
       ORDER BY created_at DESC`,
      [user?.id ?? null],
    );
    return {
      items: res.rows.map((it) => ({
        id: it.id,
        userId: it.user_id,
        t: it.title,
        p: it.price_label,
        c: it.category,
        description: it.description,
        s: it.seller_name,
        u: it.seller_unit,
        phone: it.seller_phone,
        h: it.hue,
        imageUrl: it.image_url,
        status: it.status,
      })),
    };
  });

  app.post("/api/market", async (request, reply) => {
    const user = await requirePortalUser(request, reply);
    if (!user) return;
    const input = z
      .object({
        title: z.string().trim().min(2).max(160),
        priceLabel: z.string().trim().min(1).max(60),
        category: z.string().trim().min(2).max(80),
        description: z.string().trim().max(1000).default(""),
        sellerPhone: z.string().trim().max(25).optional(),
        imageUrl: z.string().trim().max(500).default(""),
      })
      .parse(request.body);

    const status = user.role === "admin" || user.role === "officer" || user.verified ? "approved" : "pending";
    const created = await db.query(
      `INSERT INTO market_items(user_id,title,price_label,category,description,seller_name,seller_unit,seller_phone,image_url,hue,status)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,140,$10)
       RETURNING *`,
      [
        user.id,
        input.title,
        input.priceLabel,
        input.category,
        input.description,
        user.fullName,
        user.unionUnit,
        input.sellerPhone || user.phone || "0909 000 111",
        input.imageUrl,
        status,
      ],
    );
    const it = created.rows[0];
    return reply.code(201).send({
      id: it.id,
      userId: it.user_id,
      t: it.title,
      p: it.price_label,
      c: it.category,
      description: it.description,
      s: it.seller_name,
      u: it.seller_unit,
      phone: it.seller_phone,
      h: it.hue,
      imageUrl: it.image_url,
      status: it.status,
    });
  });

  app.delete<{ Params: { id: string } }>("/api/market/:id", async (request, reply) => {
    const user = await requirePortalUser(request, reply);
    if (!user) return;
    const isOfficer = user.role === "admin" || user.role === "officer";
    const res = isOfficer
      ? await db.query("DELETE FROM market_items WHERE id=$1 RETURNING id", [request.params.id])
      : await db.query("DELETE FROM market_items WHERE id=$1 AND user_id=$2 RETURNING id", [
          request.params.id,
          user.id,
        ]);
    if (!res.rowCount) return reply.code(404).send({ error: "Không tìm thấy tin đăng" });
    return { ok: true };
  });

  // ---- Jobs ----
  app.get("/api/jobs", async (request) => {
    const user = await getOptionalPortalUser(request);
    const [jobsRes, appsRes] = await Promise.all([
      db.query(
        "SELECT * FROM job_postings WHERE status='approved' ORDER BY created_at DESC",
      ),
      user
        ? db.query<{ job_id: string }>(
            "SELECT job_id FROM job_applications WHERE user_id=$1",
            [user.id],
          )
        : Promise.resolve({ rows: [] as Array<{ job_id: string }> }),
    ]);
    const appliedSet = new Set(appsRes.rows.map((r) => r.job_id));
    return {
      items: jobsRes.rows.map((j) => ({
        id: j.id,
        t: j.title,
        co: j.company,
        a: j.address,
        sal: j.salary,
        ty: j.work_type,
        c: j.category,
        d: j.display_date || formatDateVi(new Date(j.created_at)),
        tag: j.tag,
        applied: appliedSet.has(j.id),
      })),
    };
  });

  app.post("/api/jobs", async (request, reply) => {
    const user = await getOptionalPortalUser(request);
    const input = z
      .object({
        title: z.string().trim().min(2).max(160),
        company: z.string().trim().min(2).max(160),
        salary: z.string().trim().min(1).max(100),
        address: z.string().trim().max(160).default("Phường Sài Gòn"),
        workType: z.string().trim().max(60).default("Toàn thời gian"),
        category: z.string().trim().max(80).default("Dịch vụ"),
      })
      .parse(request.body);

    const status = user && (user.role === "admin" || user.role === "officer") ? "approved" : "pending";
    const created = await db.query(
      `INSERT INTO job_postings(user_id,title,company,address,salary,work_type,category,tag,display_date,status)
       VALUES($1,$2,$3,$4,$5,$6,$7,'Đăng bởi đoàn viên','Hôm nay',$8)
       RETURNING *`,
      [
        user?.id ?? null,
        input.title,
        input.company,
        input.address,
        input.salary,
        input.workType,
        input.category,
        status,
      ],
    );
    return reply.code(201).send({ id: created.rows[0].id, status });
  });

  app.post<{ Params: { id: string } }>("/api/jobs/:id/apply", async (request, reply) => {
    const user = await requirePortalUser(request, reply);
    if (!user) return;
    const input = z
      .object({
        fullName: z.string().trim().min(2).max(120),
        phone: z.string().trim().min(8).max(20),
        cvUrl: z.string().trim().max(500).default(""),
        intro: z.string().trim().max(2000).default(""),
      })
      .parse(request.body);

    await db.query(
      `INSERT INTO job_applications(job_id,user_id,full_name,phone,cv_url,intro)
       VALUES($1,$2,$3,$4,$5,$6)
       ON CONFLICT(job_id,user_id) DO UPDATE SET phone=EXCLUDED.phone,cv_url=EXCLUDED.cv_url,intro=EXCLUDED.intro`,
      [request.params.id, user.id, input.fullName, normalizePhone(input.phone), input.cvUrl, input.intro],
    );

    return reply.code(201).send({ ok: true });
  });

  // ---- Vouchers ----
  app.get("/api/vouchers", async () => {
    const res = await db.query("SELECT * FROM vouchers ORDER BY sort_order ASC");
    return {
      items: res.rows.map((v) => ({
        id: v.id,
        g: v.discount_badge,
        t: v.title,
        x: v.description,
        c: v.code,
        e: v.expiry_date,
      })),
    };
  });
}
