import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { db } from "../db/client.js";
import {
  formatDateVi,
  getOptionalPortalUser,
  makeShortCode,
  normalizePhone,
  requirePortalUser,
} from "../lib/authHelpers.js";

const GOV_LINKS = [
  { n: "Cổng Dịch vụ công quốc gia", u: "https://dichvucong.gov.vn", m: "DVC" },
  { n: "Cổng TTĐT Chính phủ", u: "https://chinhphu.vn", m: "CP" },
  { n: "Tổng Liên đoàn Lao động Việt Nam", u: "https://congdoan.vn", m: "TLĐ" },
  { n: "Công đoàn TP. Hồ Chí Minh", u: "https://congdoantphochiminh.org.vn", m: "CĐ" },
  { n: "Bảo hiểm xã hội Việt Nam", u: "https://baohiemxahoi.gov.vn", m: "BHXH" },
  { n: "CSDL quốc gia về văn bản pháp luật", u: "https://vbpl.vn", m: "VB" },
];

const STOP_WORDS = new Set([
  "công", "đoàn", "thế", "nào", "được", "không", "bao", "nhiêu", "của",
  "tôi", "cho", "và", "là", "khi", "có", "gì", "những", "làm", "sao",
  "này", "với", "các", "một",
]);

export async function registerUnionRoutes(app: FastifyInstance) {
  // Bootstrap homepage & global shared data
  app.get("/api/bootstrap", async (request) => {
    const user = await getOptionalPortalUser(request);

    const [
      pins,
      activities,
      sponsors,
      units,
      bch,
      events,
      userEventRegs,
      memberCount,
      notis,
    ] = await Promise.all([
      db.query(
        `SELECT id,title,content,author_unit,display_date,created_at
         FROM announcements WHERE pinned=true ORDER BY created_at DESC LIMIT 8`,
      ),
      db.query(
        `SELECT id,title,category,display_date,image_url
         FROM union_activities ORDER BY sort_order ASC, created_at DESC`,
      ),
      db.query(
        `SELECT id,name,support_desc,tier,brand_color
         FROM sponsors ORDER BY sort_order ASC`,
      ),
      db.query(
        `SELECT id,name,area,member_count,chair_name,ranking_points
         FROM union_units ORDER BY ranking_points DESC, name ASC`,
      ),
      db.query(
        `SELECT id,full_name,position FROM bch_members ORDER BY sort_order ASC`,
      ),
      db.query(
        `SELECT e.*, count(er.id)::int AS extra_regs
         FROM events e LEFT JOIN event_registrations er ON er.event_id=e.id
         GROUP BY e.id ORDER BY e.sort_order ASC, e.created_at DESC`,
      ),
      user
        ? db.query<{ event_id: string }>(
            "SELECT event_id FROM event_registrations WHERE user_id=$1",
            [user.id],
          )
        : Promise.resolve({ rows: [] as Array<{ event_id: string }> }),
      db.query<{ count: string }>("SELECT count(*) FROM portal_users"),
      db.query(
        `SELECT id,title,icon,display_time,is_read,created_at
         FROM notifications
         WHERE user_id IS NULL OR user_id=$1
         ORDER BY created_at DESC LIMIT 30`,
        [user?.id ?? null],
      ),
    ]);

    const regSet = new Set(userEventRegs.rows.map((r) => r.event_id));
    const totalMembers = 3232 + Number(memberCount.rows[0]?.count ?? 0);

    return {
      user,
      pins: pins.rows.map((p) => ({
        id: p.id,
        t: p.title,
        content: p.content,
        by: p.author_unit,
        d: p.display_date || formatDateVi(new Date(p.created_at)),
      })),
      highlights: [
        [totalMembers.toLocaleString("vi-VN"), "đoàn viên", "+412 so với 2025"],
        ["48", "công đoàn cơ sở", "6 CĐCS thành lập mới"],
        ["1.860", "lượt thăm hỏi, trợ cấp", "ốm đau, hiếu hỉ, khó khăn"],
        ["12", "Mái ấm Công đoàn", "trao tặng trong năm"],
        ["5.100", "suất quà Tết 2026", "và 320 vé xe về quê"],
        ["126", "đối tác ưu đãi", "giảm 10 – 30% cho đoàn viên"],
      ],
      activities: activities.rows.map((a) => ({
        id: a.id,
        t: a.title,
        c: a.category,
        d: a.display_date,
        imageUrl: a.image_url,
      })),
      govLinks: GOV_LINKS,
      sponsors: sponsors.rows.map((s) => ({
        id: s.id,
        n: s.name,
        s: s.support_desc,
        t: s.tier,
        c: s.brand_color,
      })),
      unionUnits: units.rows.map((u) => ({
        id: u.id,
        name: u.name,
        area: u.area,
        memberCount: u.member_count,
        chairName: u.chair_name,
        rankingPoints: u.ranking_points,
      })),
      bch: bch.rows.map((b) => ({
        id: b.id,
        fullName: b.full_name,
        position: b.position,
      })),
      events: events.rows.map((e) => ({
        id: e.id,
        t: e.title,
        w: e.weekday,
        d: e.day_num,
        m: e.month_label,
        at: e.location,
        cap: e.capacity,
        reg: Number(e.base_registered) + Number(e.extra_regs),
        registered: regSet.has(e.id),
      })),
      notifications: notis.rows.map((n) => ({
        id: n.id,
        t: n.title,
        i: n.icon,
        d: n.display_time || formatDateVi(new Date(n.created_at)),
        isRead: Boolean(n.is_read),
      })),
    };
  });

  // Global live search across PostgreSQL tables
  app.get<{ Querystring: { q?: string } }>("/api/search", async (request) => {
    const q = (request.query.q ?? "").trim();
    if (!q) return { items: [] };
    const like = `%${q}%`;

    const [news, docs, laws, courses, services, jobs, market] =
      await Promise.all([
        db.query(
          "SELECT title FROM portal_news WHERE published=true AND (title ILIKE $1 OR excerpt ILIKE $1) LIMIT 3",
          [like],
        ),
        db.query(
          "SELECT doc_number, title FROM documents WHERE doc_number ILIKE $1 OR title ILIKE $1 LIMIT 3",
          [like],
        ),
        db.query(
          "SELECT question FROM law_qas WHERE question ILIKE $1 OR answer ILIKE $1 LIMIT 3",
          [like],
        ),
        db.query(
          "SELECT name FROM courses WHERE name ILIKE $1 OR category ILIKE $1 LIMIT 2",
          [like],
        ),
        db.query(
          "SELECT name, scope FROM services WHERE name ILIKE $1 OR category ILIKE $1 LIMIT 2",
          [like],
        ),
        db.query(
          "SELECT title FROM job_postings WHERE status='approved' AND (title ILIKE $1 OR company ILIKE $1) LIMIT 2",
          [like],
        ),
        db.query(
          "SELECT title FROM market_items WHERE status='approved' AND title ILIKE $1 LIMIT 2",
          [like],
        ),
      ]);

    const items = [
      ...news.rows.map((r) => ({ label: r.title, tag: "Tin tức", page: "tin-tuc" })),
      ...docs.rows.map((r) => ({ label: `${r.doc_number} — ${r.title}`, tag: "Văn bản", page: "van-ban" })),
      ...laws.rows.map((r) => ({ label: r.question, tag: "Pháp luật", page: "tu-van-luat" })),
      ...courses.rows.map((r) => ({ label: r.name, tag: "Chứng chỉ", page: "hoc-chung-chi" })),
      ...services.rows.map((r) => ({
        label: r.name,
        tag: r.scope === "union" ? "DV Công đoàn" : "Đặt dịch vụ",
        page: r.scope === "union" ? "dv-congdoan" : "dich-vu",
      })),
      ...jobs.rows.map((r) => ({ label: r.title, tag: "Việc làm", page: "viec-lam" })),
      ...market.rows.map((r) => ({ label: r.title, tag: "Chợ CĐ", page: "cho" })),
    ];

    return { items: items.slice(0, 10) };
  });

  // Portal news
  app.get<{ Querystring: { category?: string } }>("/api/portal/news", async (request) => {
    const cat = request.query.category;
    const res =
      cat && cat !== "Tất cả"
        ? await db.query(
            "SELECT * FROM portal_news WHERE published=true AND category=$1 ORDER BY created_at DESC",
            [cat],
          )
        : await db.query(
            "SELECT * FROM portal_news WHERE published=true ORDER BY created_at DESC",
          );
    return {
      items: res.rows.map((n) => ({
        id: n.id,
        c: n.category,
        t: n.title,
        x: n.excerpt,
        content: n.content,
        imageUrl: n.image_url,
        h: n.hue,
        d: n.display_date || formatDateVi(new Date(n.created_at)),
      })),
    };
  });

  // Documents list & downloadable text/file
  app.get<{ Querystring: { kind?: string } }>("/api/documents", async (request) => {
    const kind = request.query.kind;
    const res =
      kind && kind !== "Tất cả"
        ? await db.query("SELECT * FROM documents WHERE kind=$1 ORDER BY created_at DESC", [kind])
        : await db.query("SELECT * FROM documents ORDER BY created_at DESC");
    return {
      items: res.rows.map((d) => ({
        id: d.id,
        s: d.doc_number,
        t: d.title,
        k: d.kind,
        d: d.issued_date,
        summary: d.summary,
        fileUrl: d.file_url,
      })),
    };
  });

  app.get<{ Params: { id: string } }>("/api/documents/:id/download", async (request, reply) => {
    const res = await db.query("SELECT * FROM documents WHERE id=$1", [request.params.id]);
    if (!res.rowCount) return reply.code(404).send({ error: "Không tìm thấy văn bản" });
    const d = res.rows[0];
    const body = [
      "CÔNG ĐOÀN PHƯỜNG SÀI GÒN - TP. HỒ CHÍ MINH",
      "==========================================",
      `Số hiệu: ${d.doc_number}`,
      `Loại văn bản: ${d.kind}`,
      `Ngày ban hành: ${d.issued_date}`,
      `Trích yếu: ${d.title}`,
      "",
      d.summary || d.title,
      "",
      "Văn phòng Công đoàn phường Sài Gòn · 45-47 Lê Duẩn, phường Sài Gòn, TP.HCM",
    ].join("\n");

    const safeName = `${String(d.doc_number).replace(/[^a-zA-Z0-9_-]/g, "_")}.txt`;
    return reply
      .header("Content-Type", "text/plain; charset=utf-8")
      .header("Content-Disposition", `attachment; filename="${safeName}"`)
      .send(body);
  });

  // Events list + toggle register
  app.get("/api/events", async (request) => {
    const user = await getOptionalPortalUser(request);
    const [events, regs] = await Promise.all([
      db.query(
        `SELECT e.*, count(er.id)::int AS extra_regs
         FROM events e LEFT JOIN event_registrations er ON er.event_id=e.id
         GROUP BY e.id ORDER BY e.sort_order ASC, e.created_at DESC`,
      ),
      user
        ? db.query<{ event_id: string }>(
            "SELECT event_id FROM event_registrations WHERE user_id=$1",
            [user.id],
          )
        : Promise.resolve({ rows: [] as Array<{ event_id: string }> }),
    ]);
    const regSet = new Set(regs.rows.map((r) => r.event_id));
    return {
      items: events.rows.map((e) => ({
        id: e.id,
        t: e.title,
        w: e.weekday,
        d: e.day_num,
        m: e.month_label,
        at: e.location,
        cap: e.capacity,
        reg: Number(e.base_registered) + Number(e.extra_regs),
        registered: regSet.has(e.id),
      })),
    };
  });

  app.post<{ Params: { id: string } }>("/api/events/:id/toggle-register", async (request, reply) => {
    const user = await requirePortalUser(request, reply);
    if (!user) return;

    const existing = await db.query(
      "SELECT id FROM event_registrations WHERE event_id=$1 AND user_id=$2",
      [request.params.id, user.id],
    );
    let registered = false;
    if (existing.rowCount) {
      await db.query("DELETE FROM event_registrations WHERE id=$1", [existing.rows[0].id]);
      registered = false;
    } else {
      await db.query(
        "INSERT INTO event_registrations(event_id,user_id) VALUES($1,$2) ON CONFLICT DO NOTHING",
        [request.params.id, user.id],
      );
      registered = true;
    }

    const updated = await db.query(
      `SELECT e.base_registered, count(er.id)::int AS extra_regs
       FROM events e LEFT JOIN event_registrations er ON er.event_id=e.id
       WHERE e.id=$1 GROUP BY e.id`,
      [request.params.id],
    );
    const row = updated.rows[0];
    return {
      registered,
      reg: row ? Number(row.base_registered) + Number(row.extra_regs) : 0,
    };
  });

  // Welfare programs & requests
  app.get("/api/welfare", async (request) => {
    const user = await getOptionalPortalUser(request);
    const programs = await db.query("SELECT * FROM welfare_programs ORDER BY sort_order ASC");
    const myReqs = user
      ? await db.query(
          "SELECT * FROM welfare_requests WHERE user_id=$1 ORDER BY created_at DESC",
          [user.id],
        )
      : { rows: [] };

    return {
      programs: programs.rows.map((w) => ({
        id: w.id,
        n: w.icon,
        t: w.title,
        x: w.description,
        v: w.amount_label,
      })),
      myRequests: myReqs.rows.map((r) => ({
        id: r.id,
        t: r.program_title,
        content: r.content,
        d: r.display_date || formatDateVi(new Date(r.created_at)),
        s: r.status,
        k: r.status_tag,
        attachmentUrl: r.attachment_url,
      })),
    };
  });

  app.post("/api/welfare/requests", async (request, reply) => {
    const user = await requirePortalUser(request, reply);
    if (!user) return;

    const input = z
      .object({
        programTitle: z.string().trim().min(2).max(150),
        content: z.string().trim().min(5, "Vui lòng mô tả hoàn cảnh cụ thể").max(2000),
        attachmentUrl: z.string().trim().max(500).optional(),
      })
      .parse(request.body);

    const created = await db.query(
      `INSERT INTO welfare_requests(user_id,applicant_name,union_unit,program_title,content,attachment_url,status,status_tag,display_date)
       VALUES($1,$2,$3,$4,$5,$6,'Mới gửi','b',$7)
       RETURNING *`,
      [
        user.id,
        user.fullName,
        user.unionUnit,
        input.programTitle,
        input.content,
        input.attachmentUrl || "",
        formatDateVi(),
      ],
    );

    const r = created.rows[0];
    return reply.code(201).send({
      id: r.id,
      t: r.program_title,
      content: r.content,
      d: r.display_date,
      s: r.status,
      k: r.status_tag,
      attachmentUrl: r.attachment_url,
    });
  });

  // Feedback & Surveys
  app.post("/api/feedback", async (request, reply) => {
    const user = await getOptionalPortalUser(request);
    const input = z
      .object({
        kind: z.string().trim().min(2).max(150),
        content: z.string().trim().min(5, "Vui lòng nhập nội dung phản ánh").max(3000),
        anonymous: z.boolean().default(false),
      })
      .parse(request.body);

    const code = makeShortCode("PA", 5);
    await db.query(
      `INSERT INTO feedback_reports(code,user_id,author_name,union_unit,kind,content,anonymous,status)
       VALUES($1,$2,$3,$4,$5,$6,$7,'pending')`,
      [
        code,
        input.anonymous ? null : user?.id ?? null,
        input.anonymous ? "Ẩn danh" : user?.fullName ?? "Đoàn viên",
        input.anonymous ? "Phường Sài Gòn" : user?.unionUnit ?? "Phường Sài Gòn",
        input.kind,
        input.content,
        input.anonymous,
      ],
    );

    return reply.code(201).send({ code, anonymous: input.anonymous });
  });

  app.get("/api/surveys/active", async (request) => {
    const user = await getOptionalPortalUser(request);
    const res = await db.query(
      "SELECT * FROM surveys WHERE active=true ORDER BY created_at DESC LIMIT 1",
    );
    if (!res.rowCount) return { survey: null };
    const survey = res.rows[0];
    const votes = await db.query<{ option_index: number; count: string }>(
      "SELECT option_index, count(*) FROM survey_votes WHERE survey_id=$1 GROUP BY option_index",
      [survey.id],
    );
    const baseCounts = (survey.base_counts as number[]) ?? [];
    const counts = [...baseCounts];
    for (const v of votes.rows) {
      if (v.option_index >= 0 && v.option_index < counts.length) {
        counts[v.option_index] = (counts[v.option_index] ?? 0) + Number(v.count);
      }
    }

    let userVote: number | null = null;
    if (user) {
      const mv = await db.query<{ option_index: number }>(
        "SELECT option_index FROM survey_votes WHERE survey_id=$1 AND user_id=$2 LIMIT 1",
        [survey.id, user.id],
      );
      if (mv.rowCount) userVote = mv.rows[0]!.option_index;
    }

    return {
      survey: {
        id: survey.id,
        question: survey.question,
        options: survey.options as string[],
        counts,
        total: counts.reduce((a, b) => a + b, 0),
        userVote,
      },
    };
  });

  app.post<{ Params: { id: string } }>("/api/surveys/:id/vote", async (request, reply) => {
    const user = await getOptionalPortalUser(request);
    const input = z
      .object({
        optionIndex: z.number().int().min(0).max(10),
        voterKey: z.string().trim().min(4).max(120).optional(),
      })
      .parse(request.body);

    const voterKey = user ? `user:${user.id}` : `guest:${input.voterKey || request.ip}`;
    await db.query(
      `INSERT INTO survey_votes(survey_id,user_id,voter_key,option_index)
       VALUES($1,$2,$3,$4)
       ON CONFLICT(survey_id,voter_key) DO UPDATE SET option_index=EXCLUDED.option_index`,
      [request.params.id, user?.id ?? null, voterKey, input.optionIndex],
    );

    const res = await db.query("SELECT * FROM surveys WHERE id=$1", [request.params.id]);
    if (!res.rowCount) return reply.code(404).send({ error: "Không tìm thấy khảo sát" });
    const survey = res.rows[0];
    const votes = await db.query<{ option_index: number; count: string }>(
      "SELECT option_index, count(*) FROM survey_votes WHERE survey_id=$1 GROUP BY option_index",
      [survey.id],
    );
    const counts = [...((survey.base_counts as number[]) ?? [])];
    for (const v of votes.rows) {
      if (v.option_index >= 0 && v.option_index < counts.length) {
        counts[v.option_index] = (counts[v.option_index] ?? 0) + Number(v.count);
      }
    }

    return {
      id: survey.id,
      question: survey.question,
      options: survey.options as string[],
      counts,
      total: counts.reduce((a, b) => a + b, 0),
      userVote: input.optionIndex,
    };
  });

  // Laws & legal Q&A
  app.get("/api/laws", async (request) => {
    const user = await getOptionalPortalUser(request);
    const [docs, qas, myQuestions] = await Promise.all([
      db.query("SELECT * FROM law_documents ORDER BY sort_order ASC"),
      db.query("SELECT * FROM law_qas ORDER BY sort_order ASC"),
      user
        ? db.query(
            "SELECT * FROM law_questions WHERE user_id=$1 ORDER BY created_at DESC",
            [user.id],
          )
        : db.query(
            "SELECT * FROM law_questions WHERE status='Đã trả lời' ORDER BY created_at DESC LIMIT 3",
          ),
    ]);

    return {
      laws: docs.rows.map((l) => ({
        k: l.code,
        n: l.name,
        doc: l.doc_title,
        st: l.status_note,
      })),
      qas: qas.rows.map((q) => ({
        id: q.id,
        k: q.law_code,
        q: q.question,
        a: q.answer,
        cite: q.citation,
      })),
      myQuestions: myQuestions.rows.map((q) => ({
        id: q.id,
        category: q.category,
        q: q.question,
        answer: q.answer,
        s: q.status,
        k: q.status_tag,
      })),
    };
  });

  app.post("/api/laws/questions", async (request, reply) => {
    const user = await getOptionalPortalUser(request);
    const input = z
      .object({
        category: z.string().trim().min(2).max(100),
        question: z.string().trim().min(5, "Vui lòng nhập câu hỏi").max(2000),
        anonymous: z.boolean().default(false),
      })
      .parse(request.body);

    const created = await db.query(
      `INSERT INTO law_questions(user_id,author_name,category,question,anonymous,status,status_tag)
       VALUES($1,$2,$3,$4,$5,'Đang chờ trả lời','w')
       RETURNING *`,
      [
        user?.id ?? null,
        input.anonymous ? "Ẩn danh" : user?.fullName ?? "Đoàn viên",
        input.category,
        input.question,
        input.anonymous,
      ],
    );
    const q = created.rows[0];
    return reply.code(201).send({
      id: q.id,
      category: q.category,
      q: q.question,
      answer: q.answer,
      s: q.status,
      k: q.status_tag,
    });
  });

  // Union membership registration & lookup
  app.get("/api/memberships/mine", async (request) => {
    const user = await getOptionalPortalUser(request);
    if (!user) return { application: null };
    const res = await db.query(
      "SELECT * FROM membership_applications WHERE user_id=$1 ORDER BY created_at DESC LIMIT 1",
      [user.id],
    );
    if (!res.rowCount) return { application: null };
    const r = res.rows[0];
    return {
      application: {
        id: r.id,
        code: r.code,
        p: r.phone,
        fullName: r.full_name,
        unionUnit: r.union_unit,
        s: r.step,
        status: r.status,
      },
    };
  });

  app.post("/api/memberships", async (request, reply) => {
    const user = await getOptionalPortalUser(request);
    const input = z
      .object({
        fullName: z.string().trim().min(2).max(120),
        birthDate: z.string().trim().min(4).max(30),
        gender: z.string().trim().default("Nữ"),
        cccd: z.string().trim().min(9).max(20),
        phone: z.string().trim().min(9).max(20),
        email: z.string().trim().max(150).default(""),
        workerType: z.string().trim().min(2).max(200),
        workplace: z.string().trim().min(2).max(200),
        occupation: z.string().trim().max(120).default(""),
        unionUnit: z.string().trim().default("Để Công đoàn phường bố trí"),
        cccdUrls: z.array(z.string()).default([]),
      })
      .parse(request.body);

    const code = makeShortCode("HS", 6);
    const created = await db.query(
      `INSERT INTO membership_applications(code,user_id,full_name,birth_date,gender,cccd,phone,email,worker_type,workplace,occupation,union_unit,cccd_urls,step,status)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,0,'pending')
       RETURNING *`,
      [
        code,
        user?.id ?? null,
        input.fullName,
        input.birthDate,
        input.gender,
        input.cccd,
        normalizePhone(input.phone),
        input.email,
        input.workerType,
        input.workplace,
        input.occupation,
        input.unionUnit,
        JSON.stringify(input.cccdUrls),
      ],
    );

    const r = created.rows[0];
    return reply.code(201).send({
      id: r.id,
      code: r.code,
      p: r.phone,
      fullName: r.full_name,
      unionUnit: r.union_unit,
      s: r.step,
      status: r.status,
    });
  });

  app.get<{ Querystring: { q?: string } }>("/api/memberships/lookup", async (request, reply) => {
    const q = (request.query.q ?? "").trim();
    if (!q) return reply.code(400).send({ error: "Vui lòng nhập mã hồ sơ hoặc số điện thoại" });
    const norm = normalizePhone(q);

    const res = await db.query(
      `SELECT * FROM membership_applications
       WHERE upper(code)=upper($1) OR phone=$2
       ORDER BY created_at DESC LIMIT 1`,
      [q, norm],
    );
    if (!res.rowCount) {
      return reply.code(404).send({
        error: "Không tìm thấy hồ sơ với mã hoặc số điện thoại đã nhập",
      });
    }
    const r = res.rows[0];
    return {
      code: r.code,
      fullName: r.full_name,
      unionUnit: r.union_unit,
      s: r.step,
      status: r.status,
    };
  });

  // Honorees & nominations
  app.get("/api/honorees", async () => {
    const res = await db.query("SELECT * FROM honorees ORDER BY year DESC, sort_order ASC");
    return {
      items: res.rows.map((x) => ({
        id: x.id,
        n: x.full_name,
        u: x.union_unit,
        r: x.role_title,
        c: x.category,
        y: x.year,
        a: x.achievement,
        aw: x.award_title,
      })),
    };
  });

  app.post("/api/honorees/nominations", async (request, reply) => {
    const user = await getOptionalPortalUser(request);
    const input = z
      .object({
        nomineeName: z.string().trim().min(2).max(120),
        unionUnit: z.string().trim().min(2).max(150),
        achievement: z.string().trim().min(5).max(2000),
      })
      .parse(request.body);

    await db.query(
      "INSERT INTO honoree_nominations(submitted_by,nominee_name,union_unit,achievement) VALUES($1,$2,$3,$4)",
      [user?.id ?? null, input.nomineeName, input.unionUnit, input.achievement],
    );
    return reply.code(201).send({ ok: true });
  });

  // Courses & registrations
  app.get("/api/courses", async (request) => {
    const user = await getOptionalPortalUser(request);
    const [courses, myRegs] = await Promise.all([
      db.query("SELECT * FROM courses ORDER BY sort_order ASC"),
      user
        ? db.query(
            `SELECT cr.id,cr.code,cr.schedule,cr.status,c.code AS course_code,c.name AS course_name
             FROM course_registrations cr JOIN courses c ON c.id=cr.course_id
             WHERE cr.user_id=$1 ORDER BY cr.created_at DESC`,
            [user.id],
          )
        : Promise.resolve({ rows: [] }),
    ]);

    return {
      courses: courses.rows.map((c) => ({
        id: c.id,
        k: c.code,
        n: c.name,
        c: c.category,
        cert: c.certificate,
        dur: c.duration,
        sch: c.schedules as string[],
        st: c.start_date,
        fee: c.fee,
        off: c.discount_pct,
        seat: c.seats_left,
        ico: c.icon,
        hue: c.hue,
      })),
      myCourses: myRegs.rows.map((m) => ({
        id: m.id,
        k: m.course_code,
        courseName: m.course_name,
        sch: m.schedule,
        code: m.code,
        status: m.status,
      })),
    };
  });

  app.post<{ Params: { id: string } }>("/api/courses/:id/register", async (request, reply) => {
    const user = await requirePortalUser(request, reply);
    if (!user) return;

    const input = z
      .object({
        schedule: z.string().trim().min(2).max(200),
        fullName: z.string().trim().min(2).max(120),
        phone: z.string().trim().min(9).max(20),
        note: z.string().trim().max(500).default(""),
      })
      .parse(request.body);

    const courseRes = await db.query("SELECT * FROM courses WHERE id=$1 OR code=$1 LIMIT 1", [
      request.params.id,
    ]);
    if (!courseRes.rowCount) {
      return reply.code(404).send({ error: "Không tìm thấy khóa học" });
    }
    const course = courseRes.rows[0];
    const code = makeShortCode("KH", 4);

    const created = await db.query(
      `INSERT INTO course_registrations(code,course_id,user_id,schedule,full_name,phone,note)
       VALUES($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT(course_id,user_id) DO UPDATE SET schedule=EXCLUDED.schedule,phone=EXCLUDED.phone,note=EXCLUDED.note
       RETURNING *`,
      [code, course.id, user.id, input.schedule, input.fullName, normalizePhone(input.phone), input.note],
    );

    await db.query(
      "UPDATE courses SET seats_left = GREATEST(0, seats_left - 1) WHERE id=$1",
      [course.id],
    );

    return reply.code(201).send({
      id: created.rows[0].id,
      k: course.code,
      courseName: course.name,
      sch: created.rows[0].schedule,
      code: created.rows[0].code,
      status: created.rows[0].status,
    });
  });

  // Services, booked slots, bookings & provider applications
  app.get<{ Querystring: { scope?: string } }>("/api/services", async (request) => {
    const scope = request.query.scope;
    const res = scope
      ? await db.query("SELECT * FROM services WHERE scope=$1 ORDER BY sort_order ASC", [scope])
      : await db.query("SELECT * FROM services ORDER BY scope, sort_order ASC");
    return {
      items: res.rows.map((s) => ({
        id: s.id,
        scope: s.scope,
        n: s.name,
        k: s.provider_kind,
        c: s.category,
        x: s.description,
        g: s.discount_label,
        r: Number(s.rating),
        f: s.price_from,
        h: s.hue,
        i: s.icon,
        imageUrl: s.image_url,
      })),
    };
  });

  app.get<{ Params: { id: string }; Querystring: { date?: string } }>(
    "/api/services/:id/slots",
    async (request) => {
      const date = (request.query.date ?? "").trim();
      const res = await db.query<{ time_slot: string }>(
        "SELECT time_slot FROM service_bookings WHERE service_id=$1 AND booking_date=$2",
        [request.params.id, date],
      );
      return { bookedSlots: res.rows.map((r) => r.time_slot) };
    },
  );

  app.post<{ Params: { id: string } }>("/api/services/:id/book", async (request, reply) => {
    const user = await getOptionalPortalUser(request);
    const input = z
      .object({
        bookingDate: z.string().trim().min(3).max(30),
        timeSlot: z.string().trim().min(3).max(20),
        note: z.string().trim().max(500).default(""),
      })
      .parse(request.body);

    const svcRes = await db.query("SELECT * FROM services WHERE id=$1", [request.params.id]);
    if (!svcRes.rowCount) {
      return reply.code(404).send({ error: "Không tìm thấy dịch vụ" });
    }
    const dup = await db.query(
      "SELECT id FROM service_bookings WHERE service_id=$1 AND booking_date=$2 AND time_slot=$3",
      [request.params.id, input.bookingDate, input.timeSlot],
    );
    if (dup.rowCount) {
      return reply.code(409).send({ error: "Khung giờ này đã có người đặt. Vui lòng chọn giờ khác." });
    }

    const code = makeShortCode("DV", 4);
    await db.query(
      `INSERT INTO service_bookings(code,service_id,user_id,customer_name,booking_date,time_slot,note)
       VALUES($1,$2,$3,$4,$5,$6,$7)`,
      [
        code,
        request.params.id,
        user?.id ?? null,
        user?.fullName ?? "Đoàn viên",
        input.bookingDate,
        input.timeSlot,
        input.note,
      ],
    );

    if (user) {
      await db.query(
        `INSERT INTO notifications(user_id,title,icon,display_time,is_read)
         VALUES($1,$2,'cal','Vừa xong',false)`,
        [user.id, `Đặt lịch thành công: ${svcRes.rows[0].name} (${input.timeSlot}, ngày ${input.bookingDate}) · Mã ${code}`],
      );
    }

    return reply.code(201).send({
      code,
      serviceName: svcRes.rows[0].name,
      day: input.bookingDate,
      slot: input.timeSlot,
    });
  });

  app.post("/api/services/provider-requests", async (request, reply) => {
    const user = await getOptionalPortalUser(request);
    const input = z
      .object({
        serviceName: z.string().trim().min(2).max(150),
        phone: z.string().trim().min(8).max(20),
      })
      .parse(request.body);

    await db.query(
      "INSERT INTO service_provider_requests(user_id,service_name,phone) VALUES($1,$2,$3)",
      [user?.id ?? null, input.serviceName, normalizePhone(input.phone)],
    );
    return reply.code(201).send({ ok: true });
  });

  // Sponsor inquiry
  app.post("/api/sponsors/inquiries", async (request, reply) => {
    const input = z
      .object({
        orgName: z.string().trim().min(2).max(150),
        contactInfo: z.string().trim().min(4).max(200),
        supportType: z.string().trim().min(2).max(150),
      })
      .parse(request.body);

    await db.query(
      "INSERT INTO sponsor_inquiries(org_name,contact_info,support_type) VALUES($1,$2,$3)",
      [input.orgName, input.contactInfo, input.supportType],
    );
    return reply.code(201).send({ ok: true });
  });

  // Live PostgreSQL-backed AI Assistant endpoint
  app.post("/api/ai/chat", async (request) => {
    const input = z.object({ question: z.string().trim().min(1).max(1000) }).parse(request.body);
    const t = input.question.toLowerCase();

    if (/đăng ký|gia nhập|kết nạp|vào công đoàn/.test(t) && /công đoàn|đoàn viên/.test(t)) {
      return {
        answer:
          "Bạn vào mục **Đăng ký tham gia Công đoàn**, điền phiếu trực tuyến (họ tên, CCCD, nơi làm việc, CĐCS muốn sinh hoạt). Hồ sơ được lưu trên hệ thống, xử lý trong 7 – 15 ngày làm việc và tra cứu trực tiếp bằng mã hồ sơ.\n**Căn cứ:** Điều 5 Luật Công đoàn 2024.",
      };
    }

    if (/ốm đau|nằm viện|thăm hỏi|hiếu|hỉ|mái ấm|phúc lợi|hỗ trợ/.test(t)) {
      const wel = await db.query("SELECT title, description, amount_label FROM welfare_programs ORDER BY sort_order ASC");
      const lines = wel.rows.map((w) => `• **${w.title}**: ${w.description} (${w.amount_label})`).join("\n");
      return {
        answer: `Các chế độ phúc lợi đoàn viên hiện có:\n${lines}\nBạn vào mục **Phúc lợi**, chọn loại hỗ trợ và gửi đề nghị trực tuyến kèm hồ sơ.`,
      };
    }

    if (/tết|sum vầy|quà tết|vé xe/.test(t)) {
      const ev = await db.query("SELECT title, weekday, day_num, month_label, location FROM events ORDER BY sort_order ASC");
      const tetEv = ev.rows.find((e) => String(e.title).toLowerCase().includes("tết"));
      return {
        answer:
          'Dịp Tết 2027, Công đoàn phường tổ chức:\n' +
          '• **Tết sum vầy 2027**: tặng quà Tết và vé xe về quê cho đoàn viên (đăng ký trước **25/12**).\n' +
          (tetEv ? `• **${tetEv.title}**: ${tetEv.weekday} ${tetEv.day_num}/${tetEv.month_label}, ${tetEv.location}.\n` : "") +
          '• Mã ưu đãi **CDSG-TET15** giảm 15% vé xe khách Miền Tây Xanh tại mục **Quà tặng & ưu đãi**.',
      };
    }

    if (/khóa|học|chứng chỉ|giảm phí/.test(t)) {
      const courses = await db.query("SELECT name, fee, discount_pct, seats_left FROM courses ORDER BY sort_order ASC");
      const list = courses.rows
        .map((c) => `${c.name}${c.fee ? ` (giảm ${c.discount_pct}%, còn ${c.seats_left} chỗ)` : " (miễn phí)"}`)
        .join("; ");
      return {
        answer: `Mục **Đăng ký học chứng chỉ** hiện có ${courses.rowCount} khóa: ${list}. Học phí đóng trực tiếp tại cơ sở đào tạo.`,
      };
    }

    if (/sự kiện|hiến máu|giải chạy|tập huấn/.test(t)) {
      const ev = await db.query("SELECT title, weekday, day_num, month_label, location FROM events ORDER BY sort_order ASC");
      const lines = ev.rows.map((e) => `• **${e.title}** (${e.weekday} ${e.day_num}/${e.month_label}, ${e.location})`).join("\n");
      return {
        answer: `Các sự kiện sắp tới của Công đoàn phường:\n${lines}\nBạn có thể bấm **Đăng ký** trực tiếp tại mục **Sự kiện**.`,
      };
    }

    const qas = await db.query(
      `SELECT q.question, q.answer, q.citation, d.doc_title
       FROM law_qas q JOIN law_documents d ON d.code=q.law_code`,
    );

    if (/sinh viên|đại học/.test(t) && /hoãn|nhập ngũ/.test(t)) {
      const found = qas.rows.find((r) => String(r.question).toLowerCase().includes("đại học"));
      if (found) return { answer: `${found.answer}\n**Căn cứ:** ${found.citation}, ${found.doc_title}.` };
    }
    if (/làm thêm|tăng ca/.test(t)) {
      const isWage = /lương|trả|ngày lễ|tiền/.test(t);
      const found = qas.rows.find((r) =>
        String(r.question).toLowerCase().includes(isWage ? "trả lương" : "tối đa"),
      );
      if (found) return { answer: `${found.answer}\n**Căn cứ:** ${found.citation}, ${found.doc_title}.` };
    }

    const words = t.split(/[\s,?.!;:()]+/).filter((x) => x.length > 1 && !STOP_WORDS.has(x));
    let best: (typeof qas.rows)[number] | null = null;
    let bestScore = 0;
    for (const row of qas.rows) {
      const hay = `${row.question} ${row.answer}`.toLowerCase();
      const score = words.filter((w) => hay.includes(w)).length;
      if (score > bestScore) {
        bestScore = score;
        best = row;
      }
    }

    if (best && bestScore >= 2) {
      return { answer: `${best.answer}\n**Căn cứ:** ${best.citation}, ${best.doc_title}.` };
    }

    return {
      answer:
        "Câu này mình chưa có câu trả lời sẵn trong cơ sở dữ liệu. Bạn hãy gửi câu hỏi ở mục **Tư vấn pháp luật** để luật sư cộng tác viên phản hồi trong 3 ngày làm việc nhé.",
    };
  });
}
