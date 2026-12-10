import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { db } from "../db/client.js";
import { formatDateVi, requireOfficerUser } from "../lib/authHelpers.js";

export async function registerAdminPortalRoutes(app: FastifyInstance) {
  // Dashboard KPIs + 6-month activity bars + unified moderation queue
  app.get("/api/admin/portal/overview", async (request, reply) => {
    const officer = await requireOfficerUser(request, reply);
    if (!officer) return;

    const [
      membersCount,
      pendingPosts,
      pendingReels,
      pendingMarket,
      pendingJobs,
      pendingFeedback,
      pendingWelfare,
      pendingMemberships,
      bookingsCount,
      newsCount,
      communityCount,
    ] = await Promise.all([
      db.query<{ count: string }>("SELECT count(*) FROM portal_users"),
      db.query(
        "SELECT id,author_name,author_unit,content,created_at FROM community_posts WHERE status='pending' ORDER BY created_at DESC",
      ),
      db.query(
        "SELECT id,author_name,author_unit,caption,created_at FROM community_reels WHERE status='pending' ORDER BY created_at DESC",
      ),
      db.query(
        "SELECT id,seller_name,seller_unit,title,price_label,created_at FROM market_items WHERE status='pending' ORDER BY created_at DESC",
      ),
      db.query(
        "SELECT id,company,title,salary,created_at FROM job_postings WHERE status='pending' ORDER BY created_at DESC",
      ),
      db.query(
        "SELECT id,code,author_name,union_unit,content,created_at FROM feedback_reports WHERE status='pending' ORDER BY created_at DESC",
      ),
      db.query(
        "SELECT id,applicant_name,union_unit,program_title,content,created_at FROM welfare_requests WHERE status IN ('Mới gửi','Đang xét') ORDER BY created_at DESC",
      ),
      db.query(
        "SELECT id,code,full_name,union_unit,phone,step,created_at FROM membership_applications WHERE status='pending' ORDER BY created_at DESC",
      ),
      db.query<{ count: string }>("SELECT count(*) FROM service_bookings"),
      db.query<{ count: string }>("SELECT count(*) FROM portal_news"),
      db.query<{ count: string }>("SELECT count(*) FROM community_posts"),
    ]);

    const queue = [
      ...pendingPosts.rows.map((r) => ({
        id: r.id,
        entity: "post",
        kindLabel: "Bài viết",
        author: r.author_name,
        unit: r.author_unit,
        summary: r.content,
        createdAt: r.created_at,
      })),
      ...pendingReels.rows.map((r) => ({
        id: r.id,
        entity: "reel",
        kindLabel: "Video/ảnh",
        author: r.author_name,
        unit: r.author_unit,
        summary: r.caption,
        createdAt: r.created_at,
      })),
      ...pendingMarket.rows.map((r) => ({
        id: r.id,
        entity: "market",
        kindLabel: "Tin Chợ",
        author: r.seller_name,
        unit: r.seller_unit,
        summary: `${r.title} (${r.price_label})`,
        createdAt: r.created_at,
      })),
      ...pendingJobs.rows.map((r) => ({
        id: r.id,
        entity: "job",
        kindLabel: "Tuyển dụng",
        author: r.company,
        unit: "Việc làm",
        summary: `${r.title} · ${r.salary}`,
        createdAt: r.created_at,
      })),
      ...pendingFeedback.rows.map((r) => ({
        id: r.id,
        entity: "feedback",
        kindLabel: "Phản ánh",
        author: r.author_name,
        unit: r.union_unit,
        summary: `[${r.code}] ${r.content}`,
        createdAt: r.created_at,
      })),
      ...pendingWelfare.rows.map((r) => ({
        id: r.id,
        entity: "welfare",
        kindLabel: "Phúc lợi",
        author: r.applicant_name,
        unit: r.union_unit,
        summary: `${r.program_title}: ${r.content}`,
        createdAt: r.created_at,
      })),
      ...pendingMemberships.rows.map((r) => ({
        id: r.id,
        entity: "membership",
        kindLabel: "Kết nạp ĐV",
        author: r.full_name,
        unit: r.union_unit,
        summary: `Hồ sơ ${r.code} · SĐT ${r.phone}`,
        createdAt: r.created_at,
      })),
    ].sort(
      (a, b) =>
        new Date(String(b.createdAt)).getTime() -
        new Date(String(a.createdAt)).getTime(),
    );

    const extraCd = Math.max(0, Number(newsCount.rows[0]?.count ?? 6) - 6);
    const extraCg = Math.max(0, Number(communityCount.rows[0]?.count ?? 4) - 4);

    return {
      kpis: {
        totalMembers: 3232 + Number(membersCount.rows[0]?.count ?? 0),
        pendingQueue: queue.length,
        unresolvedFeedback: 11 + pendingFeedback.rows.length,
        totalBookings: 184 + Number(bookingsCount.rows[0]?.count ?? 0),
      },
      monthlyStats: [
        ["Th7", 14, 120],
        ["Th8", 18, 165],
        ["Th9", 16, 210],
        ["Th10", 22, 260],
        ["Th11", 19, 318],
        ["Th12", 12 + extraCd, 240 + extraCg],
      ],
      queue,
    };
  });

  // Approve or reject moderation queue item
  app.post<{ Params: { entity: string; id: string } }>(
    "/api/admin/portal/queue/:entity/:id/decide",
    async (request, reply) => {
      const officer = await requireOfficerUser(request, reply);
      if (!officer) return;

      const { decision } = z
        .object({ decision: z.enum(["approve", "reject"]) })
        .parse(request.body);
      const { entity, id } = request.params;
      const approve = decision === "approve";

      let notifyUserId: string | null = null;
      let notifyMsg = "";

      if (entity === "post") {
        const res = await db.query(
          "UPDATE community_posts SET status=$1 WHERE id=$2 RETURNING user_id",
          [approve ? "approved" : "rejected", id],
        );
        notifyUserId = res.rows[0]?.user_id ?? null;
        notifyMsg = approve
          ? "Bài viết Cộng đồng của bạn đã được cán bộ duyệt hiển thị."
          : "Bài viết Cộng đồng của bạn chưa được duyệt.";
      } else if (entity === "reel") {
        const res = await db.query(
          "UPDATE community_reels SET status=$1 WHERE id=$2 RETURNING user_id",
          [approve ? "approved" : "rejected", id],
        );
        notifyUserId = res.rows[0]?.user_id ?? null;
        notifyMsg = approve
          ? "Video/ảnh của bạn đã được duyệt lên Bảng tin."
          : "Video/ảnh của bạn chưa được duyệt.";
      } else if (entity === "market") {
        const res = await db.query(
          "UPDATE market_items SET status=$1 WHERE id=$2 RETURNING user_id, title",
          [approve ? "approved" : "rejected", id],
        );
        notifyUserId = res.rows[0]?.user_id ?? null;
        notifyMsg = approve
          ? `Tin Chợ "${res.rows[0]?.title ?? ""}" đã được duyệt hiển thị.`
          : `Tin Chợ "${res.rows[0]?.title ?? ""}" bị từ chối.`;
      } else if (entity === "job") {
        const res = await db.query(
          "UPDATE job_postings SET status=$1 WHERE id=$2 RETURNING user_id, title",
          [approve ? "approved" : "rejected", id],
        );
        notifyUserId = res.rows[0]?.user_id ?? null;
        notifyMsg = approve
          ? `Tin tuyển dụng "${res.rows[0]?.title ?? ""}" đã được duyệt.`
          : `Tin tuyển dụng "${res.rows[0]?.title ?? ""}" chưa được duyệt.`;
      } else if (entity === "feedback") {
        const res = await db.query(
          "UPDATE feedback_reports SET status=$1 WHERE id=$2 RETURNING user_id, code",
          [approve ? "resolved" : "rejected", id],
        );
        notifyUserId = res.rows[0]?.user_id ?? null;
        notifyMsg = `Phản ánh ${res.rows[0]?.code ?? ""} đã được cán bộ tiếp nhận xử lý.`;
      } else if (entity === "welfare") {
        const res = await db.query(
          "UPDATE welfare_requests SET status=$1, status_tag=$2 WHERE id=$3 RETURNING user_id, program_title",
          [approve ? "Đã chi" : "Từ chối", approve ? "ok" : "", id],
        );
        notifyUserId = res.rows[0]?.user_id ?? null;
        notifyMsg = approve
          ? `Hồ sơ phúc lợi "${res.rows[0]?.program_title ?? ""}" đã được duyệt chi.`
          : `Hồ sơ phúc lợi "${res.rows[0]?.program_title ?? ""}" chưa đạt điều kiện.`;
      } else if (entity === "membership") {
        const res = await db.query(
          "UPDATE membership_applications SET step=$1, status=$2 WHERE id=$3 RETURNING user_id, code",
          [approve ? 3 : 0, approve ? "approved" : "rejected", id],
        );
        notifyUserId = res.rows[0]?.user_id ?? null;
        if (approve && notifyUserId) {
          await db.query(
            "UPDATE portal_users SET verified=true, status='active' WHERE id=$1",
            [notifyUserId],
          );
        }
        notifyMsg = approve
          ? `Hồ sơ kết nạp đoàn viên ${res.rows[0]?.code ?? ""} đã được phê duyệt!`
          : `Hồ sơ kết nạp đoàn viên ${res.rows[0]?.code ?? ""} cần bổ sung thông tin.`;
      } else {
        return reply.code(400).send({ error: "Loại mục kiểm duyệt không hợp lệ" });
      }

      if (notifyUserId && notifyMsg) {
        await db.query(
          "INSERT INTO notifications(user_id,title,icon,display_time,is_read) VALUES($1,$2,'bell','Vừa xong',false)",
          [notifyUserId, notifyMsg],
        );
      }

      return { ok: true };
    },
  );

  // Members list + search
  app.get<{ Querystring: { q?: string } }>(
    "/api/admin/portal/members",
    async (request, reply) => {
      const officer = await requireOfficerUser(request, reply);
      if (!officer) return;

      const q = (request.query.q ?? "").trim();
      const res = q
        ? await db.query(
            `SELECT id,full_name,union_unit,phone,email,member_card_no,role,status,verified,created_at
             FROM portal_users
             WHERE full_name ILIKE $1 OR COALESCE(phone,'') ILIKE $1 OR union_unit ILIKE $1
             ORDER BY created_at DESC`,
            [`%${q}%`],
          )
        : await db.query(
            `SELECT id,full_name,union_unit,phone,email,member_card_no,role,status,verified,created_at
             FROM portal_users ORDER BY created_at DESC`,
          );

      return {
        items: res.rows.map((m) => ({
          id: m.id,
          fullName: m.full_name,
          unionUnit: m.union_unit,
          phone: m.phone || m.email || "—",
          email: m.email || "",
          memberCardNo: m.member_card_no || "",
          role: m.role,
          status: m.status,
          verified: Boolean(m.verified),
          createdAt: m.created_at,
        })),
      };
    },
  );

  // Update member status / verification / role
  app.patch<{ Params: { id: string } }>(
    "/api/admin/portal/members/:id",
    async (request, reply) => {
      const officer = await requireOfficerUser(request, reply);
      if (!officer) return;

      const input = z
        .object({
          status: z.enum(["active", "pending", "suspended"]).optional(),
          verified: z.boolean().optional(),
          role: z.enum(["member", "officer", "admin"]).optional(),
        })
        .parse(request.body);

      const updated = await db.query(
        `UPDATE portal_users
         SET status=COALESCE($1, status),
             verified=COALESCE($2, verified),
             role=COALESCE($3, role),
             updated_at=now()
         WHERE id=$4
         RETURNING id,full_name,union_unit,phone,email,role,status,verified`,
        [
          input.status ?? null,
          input.verified ?? null,
          input.role ?? null,
          request.params.id,
        ],
      );
      if (!updated.rowCount) {
        return reply.code(404).send({ error: "Không tìm thấy đoàn viên" });
      }
      if (input.verified === true) {
        await db.query(
          "INSERT INTO notifications(user_id,title,icon,display_time,is_read) VALUES($1,'Tài khoản đoàn viên của bạn đã được cán bộ xác thực thành công!','shield','Vừa xong',false)",
          [request.params.id],
        );
      }
      return updated.rows[0];
    },
  );

  // Export members CSV
  app.get("/api/admin/portal/members/export", async (request, reply) => {
    const officer = await requireOfficerUser(request, reply);
    if (!officer) return;

    const res = await db.query(
      "SELECT full_name,union_unit,phone,email,member_card_no,role,status,verified FROM portal_users ORDER BY full_name ASC",
    );
    const header = ["Họ tên", "CĐCS", "Điện thoại", "Email", "Số thẻ ĐV", "Vai trò", "Trạng thái", "Xác thực"];
    const rows = res.rows.map((m) => [
      m.full_name,
      m.union_unit,
      m.phone || "",
      m.email || "",
      m.member_card_no || "",
      m.role,
      m.status,
      m.verified ? "Đã xác thực" : "Chưa xác thực",
    ]);
    const csv =
      "\ufeff" +
      [header, ...rows]
        .map((row) =>
          row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","),
        )
        .join("\n");

    return reply
      .header("Content-Type", "text/csv; charset=utf-8")
      .header("Content-Disposition", 'attachment; filename="danh-sach-doan-vien.csv"')
      .send(csv);
  });

  // Send announcement / pin & broadcast notification
  app.post("/api/admin/portal/announcements", async (request, reply) => {
    const officer = await requireOfficerUser(request, reply);
    if (!officer) return;

    const input = z
      .object({
        title: z.string().trim().min(3).max(240),
        content: z.string().trim().max(3000).default(""),
        audience: z.string().trim().max(120).default("Tất cả đoàn viên"),
        pinned: z.boolean().default(true),
      })
      .parse(request.body);

    const displayDate = formatDateVi();
    const created = await db.query(
      `INSERT INTO announcements(title,content,author_unit,audience,pinned,display_date,created_by)
       VALUES($1,$2,'Văn phòng',$3,$4,$5,$6)
       RETURNING *`,
      [input.title, input.content, input.audience, input.pinned, displayDate, officer.id],
    );

    await db.query(
      `INSERT INTO notifications(user_id,title,icon,display_time,is_read)
       VALUES(NULL,$1,'bell','Vừa xong',false)`,
      [`Công đoàn phường thông báo: ${input.title}`],
    );

    return reply.code(201).send({
      id: created.rows[0].id,
      t: created.rows[0].title,
      content: created.rows[0].content,
      by: created.rows[0].author_unit,
      d: created.rows[0].display_date,
    });
  });

  // Publish official news article
  app.post("/api/admin/portal/news", async (request, reply) => {
    const officer = await requireOfficerUser(request, reply);
    if (!officer) return;

    const input = z
      .object({
        category: z.string().trim().min(2).max(60),
        title: z.string().trim().min(4).max(240),
        excerpt: z.string().trim().min(4).max(500),
        content: z.string().trim().max(8000).default(""),
        imageUrl: z.string().trim().max(500).default(""),
      })
      .parse(request.body);

    const created = await db.query(
      `INSERT INTO portal_news(category,title,excerpt,content,image_url,hue,display_date,published,created_by)
       VALUES($1,$2,$3,$4,$5,350,$6,true,$7)
       RETURNING *`,
      [
        input.category,
        input.title,
        input.excerpt,
        input.content || input.excerpt,
        input.imageUrl,
        formatDateVi(),
        officer.id,
      ],
    );
    return reply.code(201).send(created.rows[0]);
  });

  // Create new event
  app.post("/api/admin/portal/events", async (request, reply) => {
    const officer = await requireOfficerUser(request, reply);
    if (!officer) return;

    const input = z
      .object({
        title: z.string().trim().min(3).max(200),
        weekday: z.string().trim().min(2).max(40),
        dayNum: z.number().int().min(1).max(31),
        monthLabel: z.string().trim().min(2).max(20),
        location: z.string().trim().min(3).max(200),
        capacity: z.number().int().min(10).max(10000).default(200),
      })
      .parse(request.body);

    const created = await db.query(
      `INSERT INTO events(title,weekday,day_num,month_label,location,capacity,base_registered)
       VALUES($1,$2,$3,$4,$5,$6,0) RETURNING *`,
      [input.title, input.weekday, input.dayNum, input.monthLabel, input.location, input.capacity],
    );
    return reply.code(201).send(created.rows[0]);
  });
}
