import bcrypt from "bcryptjs";
import { config } from "../config.js";
import { db } from "./client.js";

async function seedPortal() {
  const adminHash = await bcrypt.hash(config.ADMIN_PASSWORD, 10);
  const demoMemberHash = await bcrypt.hash("CongDoan@2026", 10);

  // Legacy admin account
  await db.query(
    `INSERT INTO users(username,password_hash,display_name,role)
     VALUES($1,$2,'Quản trị viên','admin')
     ON CONFLICT(username) DO UPDATE SET password_hash=EXCLUDED.password_hash,active=true`,
    [config.ADMIN_USERNAME, adminHash],
  );

  // Portal admin account (from env ADMIN_USERNAME / ADMIN_PASSWORD)
  await db.query(
    `INSERT INTO portal_users(username,email,phone,password_hash,full_name,union_unit,job_title,member_card_no,role,status,verified,bio)
     VALUES($1,'vanphong@congdoansaigon.vn','02838221100',$2,'Trần Văn Hùng','Văn phòng Công đoàn phường','Chủ tịch Công đoàn phường','CD-SG-0001','admin','active',true,'Ban Thường vụ Công đoàn phường Sài Gòn')
     ON CONFLICT(username) DO UPDATE SET password_hash=EXCLUDED.password_hash,role='admin',status='active',verified=true`,
    [config.ADMIN_USERNAME, adminHash],
  );

  // Seed sample members (idempotent by phone)
  const sampleMembers: Array<[string, string, string, string, string, string, string, boolean]> = [
    ["0901234567", "lan.nguyen@congdoansaigon.vn", "Nguyễn Thị Lan", "Bệnh viện Q.1", "Điều dưỡng", "CD-SG-1024", "active", true],
    ["0908111222", "ha.ly@congdoansaigon.vn", "Lý Thu Hà", "Khách sạn Bến Thành", "Chủ tịch CĐCS", "CD-SG-1042", "active", true],
    ["0912333444", "tai.nguyen@congdoansaigon.vn", "Nguyễn Văn Tài", "Công ty Dịch vụ Đô thị", "Chủ tịch CĐCS", "CD-SG-1088", "active", true],
    ["0933555666", "linh.trinh@congdoansaigon.vn", "Trịnh Mỹ Linh", "Chợ Bến Thành", "Tiểu thương", "CD-SG-1102", "pending", false],
    ["0977888999", "son.bui@congdoansaigon.vn", "Bùi Thanh Sơn", "Trường THCS Văn Lang", "Giáo viên", "CD-SG-1125", "active", true],
    ["0909000111", "nam.phan@congdoansaigon.vn", "Phan Hoàng Nam", "Ngân hàng ABC chi nhánh Sài Gòn", "Chuyên viên", "CD-SG-1150", "active", true],
    ["0938222333", "hong.tran@congdoansaigon.vn", "Trần Thị Hồng", "Chợ Bến Thành", "Tiểu thương", "", "pending", false],
    ["0965444555", "tri.le@congdoansaigon.vn", "Lê Minh Trí", "Công ty Dịch vụ Đô thị", "Nhân viên kỹ thuật", "CD-SG-1199", "suspended", false],
  ];

  for (const [phone, email, fullName, unit, jobTitle, cardNo, status, verified] of sampleMembers) {
    await db.query(
      `INSERT INTO portal_users(phone,email,password_hash,full_name,union_unit,job_title,member_card_no,role,status,verified)
       VALUES($1,$2,$3,$4,$5,$6,$7,'member',$8,$9)
       ON CONFLICT(phone) DO NOTHING`,
      [phone, email, demoMemberHash, fullName, unit, jobTitle, cardNo, status, verified],
    );
  }

  // Union units (CĐCS)
  const units: Array<[string, string, number, string, number]> = [
    ["Bệnh viện Q.1", "Khu 1", 312, "Ngô Văn Phúc", 1105],
    ["Khách sạn Bến Thành", "Khu 2", 268, "Lý Thu Hà", 980],
    ["Trường THCS Văn Lang", "Khu 1", 96, "Bùi Thanh Sơn", 610],
    ["Công ty Dịch vụ Đô thị", "Khu 3", 405, "Nguyễn Văn Tài", 1240],
    ["Chợ Bến Thành", "Khu 2", 188, "Trịnh Mỹ Linh", 760],
    ["Ngân hàng ABC chi nhánh Sài Gòn", "Khu 3", 142, "Phan Hoàng Nam", 540],
  ];
  for (const [name, area, members, chair, points] of units) {
    await db.query(
      `INSERT INTO union_units(name,area,member_count,chair_name,ranking_points)
       VALUES($1,$2,$3,$4,$5)
       ON CONFLICT(name) DO NOTHING`,
      [name, area, members, chair, points],
    );
  }

  // BCH members
  const bch: Array<[string, string, number]> = [
    ["Trần Văn Hùng", "Chủ tịch", 1],
    ["Lê Thị Mai", "Phó Chủ tịch", 2],
    ["Phạm Quốc Bảo", "Ủy viên Thường vụ", 3],
    ["Võ Thanh Tâm", "Trưởng ban Nữ công", 4],
    ["Đỗ Minh Khoa", "Ủy viên, phụ trách pháp luật", 5],
    ["Huỳnh Ngọc Hân", "Ủy viên, phụ trách tài chính", 6],
  ];
  for (const [name, pos, order] of bch) {
    await db.query(
      `INSERT INTO bch_members(full_name,position,sort_order)
       VALUES($1,$2,$3) ON CONFLICT(full_name) DO NOTHING`,
      [name, pos, order],
    );
  }

  // Announcements / Pins (only seed if empty)
  const annCount = await db.query<{ count: string }>("SELECT count(*) FROM announcements");
  if (Number(annCount.rows[0]?.count ?? 0) === 0) {
    const pins = [
      ["Thông báo tổ chức Hội nghị đoàn viên năm 2027", "Ban Thường vụ Công đoàn phường thông báo kế hoạch tổ chức Hội nghị đoàn viên năm 2027 tại Hội trường UBND phường.", "Ban Thường vụ", "08/12/2026"],
      ['Chương trình "Tết sum vầy 2027": đăng ký nhận quà trước 25/12', "Các CĐCS tổng hợp danh sách đoàn viên khó khăn nhận quà Tết và vé xe về quê trước ngày 25/12/2026.", "Ban Nữ công", "05/12/2026"],
      ["Lịch tiếp đoàn viên và tư vấn pháp luật tháng 12", "Tư vấn pháp luật miễn phí vào Thứ Năm hằng tuần, 14:00 – 16:30 tại Văn phòng Công đoàn phường.", "Văn phòng", "01/12/2026"],
    ];
    for (const [title, content, unit, displayDate] of pins) {
      await db.query(
        `INSERT INTO announcements(title,content,author_unit,pinned,display_date) VALUES($1,$2,$3,true,$4)`,
        [title, content, unit, displayDate],
      );
    }
  }

  // Portal news
  const newsCount = await db.query<{ count: string }>("SELECT count(*) FROM portal_news");
  if (Number(newsCount.rows[0]?.count ?? 0) === 0) {
    const newsItems: Array<[string, string, string, string, string, number, string]> = [
      ["Thông báo", 'Hướng dẫn xét chọn đoàn viên được hỗ trợ "Mái ấm Công đoàn" năm 2027', "Mỗi CĐCS đề xuất tối đa 2 trường hợp, hồ sơ gửi về Văn phòng trước 31/12.", "Ban Thường vụ Công đoàn phường triển khai chương trình hỗ trợ xây dựng, sửa chữa nhà ở Mái ấm Công đoàn năm 2027 với mức hỗ trợ đến 50 triệu đồng. Các CĐCS rà soát, xác minh hoàn cảnh và gửi hồ sơ về Văn phòng trước ngày 31/12/2026.", "/img/33354218.webp", 350, "09/12/2026"],
      ["Hoạt động", "Hơn 400 đoàn viên tham gia Ngày hội sức khỏe tại Công viên 23/9", "Khám tầm soát miễn phí, tư vấn dinh dưỡng và các trò chơi vận động cho gia đình đoàn viên.", "Ngày hội sức khỏe đoàn viên diễn ra sôi nổi với sự đồng hành của Bệnh viện Q.1 và Phòng khám Đa khoa Sài Gòn Xanh, cung cấp hơn 400 lượt khám tổng quát, đo huyết áp, tư vấn dinh dưỡng miễn phí.", "/img/19146676.webp", 200, "07/12/2026"],
      ["Chính sách", "Những điểm mới về lương tối thiểu vùng người lao động cần biết", "Tổng hợp nhanh các thay đổi và cách đối chiếu với hợp đồng lao động của bạn.", "Tổ tư vấn pháp luật tổng hợp các quy định mới nhất về mức lương tối thiểu vùng, phụ cấp làm thêm giờ và cách rà soát bảng lương hằng tháng để bảo vệ quyền lợi người lao động.", "/img/15610916.webp", 30, "04/12/2026"],
      ["Hoạt động", "CĐCS Khách sạn Bến Thành trao 50 suất học bổng cho con đoàn viên", "Các em học sinh đạt thành tích tốt được trao học bổng và dụng cụ học tập.", "50 suất học bổng Nguyễn Đức Cảnh trị giá 2.000.000đ/suất cùng balo và sách vở đã được trao tận tay các em học sinh vượt khó học giỏi.", "/img/35747008.webp", 160, "02/12/2026"],
      ["Thông báo", "Kế hoạch tập huấn nghiệp vụ cho cán bộ CĐCS quý I/2027", "Ba lớp tập huấn về thương lượng tập thể, tài chính công đoàn và kỹ năng tuyên truyền.", "Công đoàn phường tổ chức 3 chuyên đề bồi dưỡng kỹ năng thực tiễn cho toàn thể Ủy viên BCH các CĐCS trực thuộc trong tháng 1/2027.", "/img/5103610.webp", 220, "28/11/2026"],
      ["Chính sách", "Hỏi đáp: Nghỉ phép năm chưa dùng hết có được trả tiền?", "Luật sư cộng tác viên giải đáp các trường hợp thường gặp.", "Theo Điều 113 Bộ luật Lao động, trường hợp thôi việc, bị mất việc làm mà chưa nghỉ hằng năm hoặc chưa nghỉ hết số ngày nghỉ hằng năm thì được người sử dụng lao động thanh toán tiền lương cho những ngày chưa nghỉ.", "/img/33665972.webp", 260, "25/11/2026"],
    ];
    for (const [cat, title, excerpt, content, img, hue, date] of newsItems) {
      await db.query(
        `INSERT INTO portal_news(category,title,excerpt,content,image_url,hue,display_date) VALUES($1,$2,$3,$4,$5,$6,$7)`,
        [cat, title, excerpt, content, img, hue, date],
      );
    }
  }

  // Union activities (photo mosaic & album strip)
  const actCount = await db.query<{ count: string }>("SELECT count(*) FROM union_activities");
  if (Number(actCount.rows[0]?.count ?? 0) === 0) {
    const acts: Array<[string, string, string, string, number]> = [
      ['Hội nghị tổng kết phong trào CNVCLĐ và hoạt động Công đoàn năm 2026, nhận cờ "Đơn vị xuất sắc"', "Phong trào", "Năm 2026", "/img/cd-tongket.webp", 1],
      ["Trao quyết định kết nạp đoàn viên và thành lập công đoàn cơ sở", "Phong trào", "15/10/2026", "/img/cd-ketnap.webp", 2],
      ['Chương trình "Vui Tết Trung thu" tặng quà thiếu nhi là con đoàn viên', "Chăm lo", "Tháng 9/2026", "/img/cd-trungthu.webp", 3],
      ["Hội nghị tuyên truyền, phổ biến Luật Bảo hiểm xã hội", "Phong trào", "", "/img/cd-bhxh.webp", 4],
      ['Hội thi cắm hoa "Khéo tay phụ nữ"', "Văn hóa – thể thao", "Tháng 10/2026", "/img/cd-camhoa1.webp", 5],
      ["Chương trình họp mặt kỷ niệm Ngày Phụ nữ Việt Nam 20/10", "Văn hóa – thể thao", "Tháng 10/2026", "/img/cd-hopmat2010.webp", 6],
      ["Sự kiện của phường tại Đường sách", "Văn hóa – thể thao", "", "/img/cd-duongsach.webp", 7],
      ["Các đội thi cắm hoa cùng tác phẩm dự thi", "Văn hóa – thể thao", "Tháng 10/2026", "/img/cd-camhoa2.webp", 8],
    ];
    for (const [title, cat, date, img, order] of acts) {
      await db.query(
        `INSERT INTO union_activities(title,category,display_date,image_url,sort_order) VALUES($1,$2,$3,$4,$5)`,
        [title, cat, date, img, order],
      );
    }
  }

  // Documents
  const docs: Array<[string, string, string, string, string]> = [
    ["125/KH-CĐP", "Kế hoạch tổ chức Hội nghị đoàn viên năm 2027", "Kế hoạch", "08/12/2026", "Kế hoạch chi tiết về thời gian, địa điểm, thành phần đại biểu và chương trình nghị sự Hội nghị đoàn viên năm 2027."],
    ["118/HD-CĐP", "Hướng dẫn xét hỗ trợ Mái ấm Công đoàn", "Hướng dẫn", "01/12/2026", "Tiêu chuẩn, hồ sơ, quy trình đề xuất và thẩm định hỗ trợ xây dựng, sửa chữa nhà ở Mái ấm Công đoàn."],
    ["Mẫu 03", "Đơn đề nghị trợ cấp khó khăn đột xuất", "Biểu mẫu", "15/11/2026", "Biểu mẫu đơn đề nghị trợ cấp dành cho đoàn viên gặp hoàn cảnh khó khăn đột xuất, tai nạn, ốm đau."],
    ["Mẫu 01", "Phiếu đăng ký kết nạp đoàn viên", "Biểu mẫu", "15/11/2026", "Biểu mẫu đăng ký tự nguyện gia nhập tổ chức Công đoàn Việt Nam theo Điều lệ Công đoàn."],
    ["102/QĐ-CĐP", "Quyết định khen thưởng CĐCS vững mạnh năm 2026", "Quyết định", "30/10/2026", "Danh sách tập thể và cá nhân hoàn thành xuất sắc phong trào CNVCLĐ năm 2026."],
    ["97/CV-CĐP", "Công văn về thu, nộp kinh phí công đoàn năm 2027", "Công văn", "20/10/2026", "Hướng dẫn thực hiện trích nộp kinh phí công đoàn 2% và đoàn phí công đoàn năm 2027."],
  ];
  for (const [num, title, kind, issued, summary] of docs) {
    await db.query(
      `INSERT INTO documents(doc_number,title,kind,issued_date,summary) VALUES($1,$2,$3,$4,$5) ON CONFLICT(doc_number) DO NOTHING`,
      [num, title, kind, issued, summary],
    );
  }

  // Events
  const evCount = await db.query<{ count: string }>("SELECT count(*) FROM events");
  if (Number(evCount.rows[0]?.count ?? 0) === 0) {
    const events: Array<[string, string, number, string, string, number, number, number]> = [
      ["Tập huấn Bộ luật Lao động cho cán bộ CĐCS", "Thứ Tư", 16, "Th12", "8:00 – 11:30 · Hội trường UBND phường", 80, 61, 1],
      ['Giải chạy "Đoàn viên khỏe" ven sông Sài Gòn', "Chủ nhật", 20, "Th12", "5:30 · Công viên Bến Bạch Đằng", 500, 428, 2],
      ['Ngày hội hiến máu "Giọt hồng công đoàn"', "Thứ Bảy", 26, "Th12", "7:00 – 11:00 · Nhà văn hóa Lao động", 300, 147, 3],
      ["Hội chợ Tết đoàn viên 2027", "Thứ Bảy", 9, "Th1", "8:00 – 20:00 · Phố đi bộ Nguyễn Huệ", 1200, 530, 4],
    ];
    for (const [t, w, d, m, at, cap, reg, order] of events) {
      await db.query(
        `INSERT INTO events(title,weekday,day_num,month_label,location,capacity,base_registered,sort_order) VALUES($1,$2,$3,$4,$5,$6,$7,$8)`,
        [t, w, d, m, at, cap, reg, order],
      );
    }
  }

  // Welfare programs
  const welfarePrograms: Array<[string, string, string, string, number]> = [
    ["gift", "Thăm hỏi ốm đau", "Đoàn viên nằm viện từ 5 ngày trở lên", "500.000đ", 1],
    ["heart", "Hiếu, hỉ", "Đoàn viên kết hôn hoặc có tang sự tứ thân", "1.000.000đ", 2],
    ["home", "Mái ấm Công đoàn", "Hỗ trợ xây, sửa nhà cho đoàn viên khó khăn", "đến 50 triệu", 3],
    ["star", "Học bổng con đoàn viên", "Con đoàn viên học giỏi, hoàn cảnh khó khăn", "2.000.000đ", 4],
    ["gift", "Tết sum vầy", "Quà Tết và vé xe về quê cho đoàn viên", "Theo đợt", 5],
    ["users", "Sinh nhật đoàn viên", "Quà mừng sinh nhật tại CĐCS", "200.000đ", 6],
  ];
  for (const [icon, title, desc, amt, order] of welfarePrograms) {
    await db.query(
      `INSERT INTO welfare_programs(icon,title,description,amount_label,sort_order) VALUES($1,$2,$3,$4,$5) ON CONFLICT(title) DO NOTHING`,
      [icon, title, desc, amt, order],
    );
  }

  // Seed default welfare requests for Nguyễn Thị Lan
  const lanRes = await db.query<{ id: string }>("SELECT id FROM portal_users WHERE phone='0901234567' LIMIT 1");
  const lanId = lanRes.rows[0]?.id ?? null;
  const welReqCount = await db.query<{ count: string }>("SELECT count(*) FROM welfare_requests");
  if (Number(welReqCount.rows[0]?.count ?? 0) === 0 && lanId) {
    await db.query(
      `INSERT INTO welfare_requests(user_id,applicant_name,union_unit,program_title,content,status,status_tag,display_date)
       VALUES ($1,'Nguyễn Thị Lan','Bệnh viện Q.1','Thăm hỏi ốm đau','Nằm viện điều trị nội trú 6 ngày tại Bệnh viện Q.1','Đã chi','ok','02/12/2026'),
              ($1,'Nguyễn Thị Lan','Bệnh viện Q.1','Học bổng con đoàn viên','Đề nghị xét học bổng học sinh giỏi cấp quận năm học 2026','Đang xét','w','20/11/2026')`,
      [lanId],
    );
  }

  // Survey
  const svCount = await db.query<{ count: string }>("SELECT count(*) FROM surveys");
  if (Number(svCount.rows[0]?.count ?? 0) === 0) {
    await db.query(
      `INSERT INTO surveys(question,options,base_counts,active) VALUES($1,$2,$3,true)`,
      [
        "Bạn muốn công đoàn tổ chức hoạt động nào dịp Tết 2027?",
        JSON.stringify(["Chuyến xe về quê", "Hội chợ Tết", "Quà Tết tận nơi", "Chương trình văn nghệ"]),
        JSON.stringify([38, 27, 21, 14]),
      ],
    );
  }

  // Laws & QAs
  const lawDocs: Array<[string, string, string, string, number]> = [
    ["nvqs", "Nghĩa vụ quân sự", "Luật Nghĩa vụ quân sự số 78/2015/QH13", "Hợp nhất tháng 9/2026, gồm các sửa đổi của Luật Dân quân tự vệ 2019, Luật số 98/2025/QH15 (hiệu lực 01/7/2025) và Luật số 14/2026/QH16 (hiệu lực 01/9/2026).", 1],
    ["cd", "Công đoàn", "Luật Công đoàn số 50/2024/QH15", "Có hiệu lực từ 01/7/2025, thay thế Luật Công đoàn 2012.", 2],
    ["ld", "Lao động", "Bộ luật Lao động số 45/2019/QH14", "Đang áp dụng bản hợp nhất năm 2026. Luật sửa đổi được Quốc hội thông qua ngày 21/11/2026, có hiệu lực từ 01/3/2027.", 3],
    ["bh", "Bảo hiểm xã hội", "Luật Bảo hiểm xã hội số 41/2024/QH15", "Có hiệu lực từ 01/7/2025. Luật sửa đổi một số điều thông qua ngày 21/11/2026.", 4],
  ];
  for (const [code, name, doc, st, order] of lawDocs) {
    await db.query(
      `INSERT INTO law_documents(code,name,doc_title,status_note,sort_order) VALUES($1,$2,$3,$4,$5) ON CONFLICT(code) DO NOTHING`,
      [code, name, doc, st, order],
    );
  }

  const qaCount = await db.query<{ count: string }>("SELECT count(*) FROM law_qas");
  if (Number(qaCount.rows[0]?.count ?? 0) === 0) {
    const qas: Array<[string, string, string, string]> = [
      ["nvqs", "Bao nhiêu tuổi thì được gọi nhập ngũ?", "Công dân đủ 18 tuổi được gọi nhập ngũ. Độ tuổi gọi nhập ngũ từ đủ 18 đến hết 25 tuổi. Người được đào tạo trình độ cao đẳng, đại học đã được tạm hoãn thì độ tuổi gọi nhập ngũ đến hết 27 tuổi.", "Điều 30"],
      ["nvqs", "Đi nghĩa vụ quân sự bao lâu?", "Thời hạn phục vụ tại ngũ trong thời bình của hạ sĩ quan, binh sĩ là 24 tháng.", "Điều 21"],
      ["nvqs", "Con tôi 17 tuổi có phải đăng ký nghĩa vụ quân sự không?", "Có. Hằng năm cơ quan quân sự lập danh sách công dân nam đủ 17 tuổi trong năm để đăng ký nghĩa vụ quân sự lần đầu.", "Điều 16"],
      ["nvqs", "Lệnh gọi nhập ngũ thường vào lúc nào?", "Hằng năm gọi một lần vào tháng 2 hoặc tháng 3. Có thể gọi lần thứ hai khi có lý do quốc phòng, an ninh.", "Điều 33"],
      ["nvqs", "Đang học đại học có được tạm hoãn không?", "Được tạm hoãn khi đang học phổ thông, đang học đại học hệ chính quy, hoặc cao đẳng hệ chính quy tại cơ sở giáo dục nghề nghiệp, trong thời gian một khóa đào tạo của mỗi trình độ. Ngoài ra còn các trường hợp như chưa đủ sức khỏe, là lao động duy nhất nuôi người thân không còn khả năng lao động…", "Điều 41 khoản 1"],
      ["nvqs", "Đang đi làm ở công ty mà nhập ngũ, xuất ngũ có được nhận lại không?", "Có. Trước khi nhập ngũ đang làm việc ở tổ chức kinh tế thì khi xuất ngũ, tổ chức đó phải tiếp nhận lại và bảo đảm tiền lương, tiền công tương xứng với vị trí việc làm. Người xuất ngũ còn được cấp tiền tàu xe, phụ cấp đi đường, trợ cấp xuất ngũ và trợ cấp tạo việc làm.", "Điều 50 khoản 3"],
      ["nvqs", "Trốn tránh nghĩa vụ quân sự bị xử lý thế nào?", "Có thể bị xử phạt vi phạm hành chính theo Nghị định 218/2025/NĐ-CP, hoặc bị truy cứu trách nhiệm hình sự theo Điều 332 Bộ luật Hình sự nếu đã bị xử phạt mà còn vi phạm.", "NĐ 218/2025, BLHS Điều 332"],
      ["cd", "Ai được gia nhập công đoàn theo luật mới?", "Người lao động Việt Nam làm việc có quan hệ lao động, và cả người lao động không có quan hệ lao động. Người nước ngoài làm việc theo hợp đồng lao động từ 12 tháng trở lên được gia nhập và hoạt động công đoàn tại công đoàn cơ sở.", "Điều 5"],
      ["cd", "Kinh phí công đoàn 2% có bị trừ vào lương tôi không?", "Không. Kinh phí công đoàn do doanh nghiệp đóng bằng 2% quỹ tiền lương làm căn cứ đóng bảo hiểm xã hội cho người lao động. Khoản này khác với đoàn phí do đoàn viên tự đóng theo quy định của Tổng Liên đoàn.", "Luật Công đoàn 2024"],
      ["cd", "Công ty có được ép tôi rời công đoàn hoặc không ký hợp đồng vì tôi tham gia công đoàn?", "Không. Luật cấm phân biệt đối xử vì lý do thành lập, gia nhập, hoạt động công đoàn, như đặt điều kiện không tham gia công đoàn khi tuyển dụng, gia hạn hợp đồng, hoặc kỷ luật, cho thôi việc vì hoạt động công đoàn.", "Điều 10"],
      ["cd", "Công đoàn có quyền kiểm tra thang lương, bảng lương của công ty không?", "Có. Luật Công đoàn 2024 cho công đoàn quyền giám sát việc thực hiện thang lương, bảng lương, định mức lao động, quy chế trả lương, thưởng và nội quy lao động.", "Điều 11"],
      ["cd", "Doanh nghiệp khó khăn có được tạm dừng đóng kinh phí công đoàn?", "Doanh nghiệp phải tạm dừng hoạt động được tạm dừng đóng tối đa 12 tháng, sau đó đóng bù. Doanh nghiệp gặp khó khăn có thể được xét giảm; giải thể, phá sản có thể được xét miễn.", "Điều 30"],
      ["ld", "Một năm tôi được nghỉ phép bao nhiêu ngày?", "Làm đủ 12 tháng cho một người sử dụng lao động trong điều kiện bình thường được nghỉ 12 ngày làm việc hưởng nguyên lương. Công việc nặng nhọc, độc hại hoặc người chưa thành niên, người khuyết tật được nghỉ nhiều hơn.", "Điều 113"],
      ["ld", "Công ty được bắt làm thêm giờ tối đa bao nhiêu?", "Phải có sự đồng ý của người lao động. Không quá 50% số giờ làm việc bình thường trong một ngày, không quá 40 giờ trong một tháng và không quá 200 giờ trong một năm. Một số ngành, nghề được làm đến 300 giờ một năm.", "Điều 107"],
      ["ld", "Làm thêm giờ được trả lương thế nào?", "Ít nhất 150% vào ngày thường, 200% vào ngày nghỉ hằng tuần, 300% vào ngày lễ, Tết và ngày nghỉ có hưởng lương (chưa kể tiền lương ngày lễ).", "Điều 98"],
      ["ld", "Có thêm ngày nghỉ lễ mới không?", "Có. Luật sửa đổi thông qua ngày 21/11/2026 bổ sung hai ngày nghỉ lễ hưởng nguyên lương: 27/7 (Ngày Thương binh, liệt sĩ) và 24/11 (Ngày Văn hóa Việt Nam), áp dụng từ 01/3/2027.", "Luật sửa đổi BLLĐ 2026"],
      ["ld", "Lao động nữ được nghỉ thai sản bao lâu?", "Được nghỉ trước và sau khi sinh con 6 tháng; sinh đôi trở lên thì từ con thứ hai, mỗi con được nghỉ thêm 1 tháng.", "Điều 139"],
      ["bh", "Đóng bảo hiểm xã hội bao nhiêu năm thì được lương hưu?", "Từ 01/7/2025, người lao động đủ tuổi nghỉ hưu và có từ đủ 15 năm đóng bảo hiểm xã hội bắt buộc trở lên được hưởng lương hưu (trước đây là 20 năm).", "Điều 64"],
    ];
    for (const [idx, [code, q, a, cite]] of qas.entries()) {
      await db.query(
        `INSERT INTO law_qas(law_code,question,answer,citation,sort_order) VALUES($1,$2,$3,$4,$5)`,
        [code, q, a, cite, idx + 1],
      );
    }
  }

  // Sample user law question
  const myLawQCount = await db.query<{ count: string }>("SELECT count(*) FROM law_questions");
  if (Number(myLawQCount.rows[0]?.count ?? 0) === 0 && lanId) {
    await db.query(
      `INSERT INTO law_questions(user_id,author_name,category,question,answer,status,status_tag)
       VALUES($1,'Nguyễn Thị Lan','Lao động','Công ty trả lương chậm 15 ngày so với hợp đồng thì tôi làm gì?','Theo Điều 97 Bộ luật Lao động 2019, nếu trả lương chậm từ 15 ngày trở lên, người sử dụng lao động phải đền bù thêm ít nhất bằng lãi suất huy động tiền gửi có kỳ hạn 1 tháng. Bạn có thể gửi phản ánh đến Công đoàn phường để được hỗ trợ đối thoại.','Đã trả lời','ok')`,
      [lanId],
    );
  }

  // Honorees
  const honCount = await db.query<{ count: string }>("SELECT count(*) FROM honorees");
  if (Number(honCount.rows[0]?.count ?? 0) === 0) {
    const honorees: Array<[string, string, string, string, string, string, string]> = [
      ["Nguyễn Thị Mỹ Duyên", "CĐCS Bệnh viện Q.1", "Điều dưỡng", "Lao động giỏi", "2026", "15 năm liên tục hoàn thành xuất sắc nhiệm vụ; sáng kiến sắp xếp lịch trực giúp giảm 20% thời gian chờ của bệnh nhân.", "Bằng khen Công đoàn TP"],
      ["Lê Văn Phát", "CĐCS Công ty Dịch vụ Đô thị", "Công nhân vệ sinh", "Người tốt việc tốt", "2026", "Nhặt được túi xách có 45 triệu đồng và giấy tờ, chủ động tìm trả lại người đánh rơi.", "Giấy khen Công đoàn phường"],
      ["Trần Ngọc Bích", "CĐCS Chợ Bến Thành", "Tiểu thương", "Giỏi việc nước, đảm việc nhà", "2026", "Vận động 32 tiểu thương gia nhập công đoàn; nuôi hai con học giỏi nhiều năm liền.", "Giấy khen Công đoàn phường"],
      ["Phạm Minh Quân", "CĐCS Trường THCS Văn Lang", "Giáo viên, Chủ tịch CĐCS", "Cán bộ công đoàn tiêu biểu", "2026", "Tổ chức ký thỏa ước lao động tập thể có lợi hơn luật; CĐCS đạt vững mạnh xuất sắc.", "Bằng khen Công đoàn TP"],
      ["Đặng Thu Trang", "CĐCS Khách sạn Bến Thành", "Lễ tân", "Lao động giỏi", "2026", "Giải nhất hội thi tay nghề ngành du lịch cấp thành phố.", "Giấy khen Công đoàn phường"],
      ["Võ Hoàng Long", "CĐCS Ngân hàng ABC", "Chuyên viên", "Người tốt việc tốt", "2025", "Hiến máu tình nguyện 18 lần; tham gia đội hình hỗ trợ đoàn viên khó khăn.", "Giấy khen Công đoàn phường"],
      ["Huỳnh Thị Lệ", "CĐCS Công ty Dịch vụ Đô thị", "Tổ trưởng", "Giỏi việc nước, đảm việc nhà", "2025", "Tổ đạt danh hiệu tổ lao động xuất sắc 3 năm liền; chăm sóc mẹ già và ba con nhỏ.", "Bằng khen Công đoàn TP"],
      ["Ngô Đức Tín", "CĐCS Bệnh viện Q.1", "Bác sĩ, Phó Chủ tịch CĐCS", "Cán bộ công đoàn tiêu biểu", "2025", "Tư vấn sức khỏe miễn phí cho hơn 600 đoàn viên trong Ngày hội sức khỏe.", "Giấy khen Công đoàn phường"],
    ];
    for (const [idx, h] of honorees.entries()) {
      await db.query(
        `INSERT INTO honorees(full_name,union_unit,role_title,category,year,achievement,award_title,sort_order) VALUES($1,$2,$3,$4,$5,$6,$7,$8)`,
        [...h, idx + 1],
      );
    }
  }

  // Courses
  const courses: Array<[string, string, string, string, string, string[], string, number, number, number, string, number, number]> = [
    ["vt", "Bồi dưỡng nghiệp vụ Văn thư – Lưu trữ", "Nghiệp vụ", "Chứng chỉ bồi dưỡng nghiệp vụ văn thư, lưu trữ", "6 tuần · 48 tiết", ["Tối thứ 3, 5 (18:00 – 20:30)", "Sáng thứ 7, CN (8:00 – 11:30)"], "05/01/2027", 2400000, 30, 12, "doc", 350, 1],
    ["en", "Tiếng Anh giao tiếp và luyện thi VSTEP B1", "Ngoại ngữ", "Chứng chỉ ngoại ngữ bậc 3 (B1) theo Khung 6 bậc Việt Nam", "4 tháng · 120 tiết", ["Tối thứ 2, 4, 6 (18:30 – 20:30)", "Chiều thứ 7, CN (14:00 – 17:00)"], "11/01/2027", 6500000, 40, 8, "chat", 210, 2],
    ["kr", "Tiếng Hàn sơ cấp cho người lao động", "Ngoại ngữ", "Chứng nhận hoàn thành, định hướng thi TOPIK I", "3 tháng · 90 tiết", ["Tối thứ 3, 5 (18:30 – 20:30)"], "18/01/2027", 4200000, 30, 15, "chat", 190, 3],
    ["it", "Ứng dụng công nghệ thông tin cơ bản", "Tin học", "Chứng chỉ ứng dụng CNTT cơ bản", "5 tuần · 60 tiết", ["Tối thứ 2, 4 (18:00 – 20:30)", "Sáng CN (8:00 – 11:30)"], "06/01/2027", 1800000, 50, 20, "chart", 225, 4],
    ["ai", "Ứng dụng AI và chuyển đổi số trong công việc văn phòng", "Tin học", "Chứng nhận hoàn thành khóa học", "4 buổi", ["Sáng thứ 7 (8:00 – 11:30)"], "09/01/2027", 800000, 100, 30, "info", 265, 5],
    ["kt", "Kế toán công đoàn cơ sở", "Nghiệp vụ", "Chứng nhận bồi dưỡng nghiệp vụ tài chính công đoàn", "3 buổi", ["Thứ 4, 5, 6 (8:00 – 16:30)"], "20/01/2027", 0, 0, 25, "chart", 30, 6],
    ["ks", "Kỹ năng giao tiếp, thuyết trình và làm việc nhóm", "Kỹ năng mềm", "Chứng nhận hoàn thành", "6 buổi", ["Tối thứ 6 (18:30 – 21:00)"], "15/01/2027", 1200000, 50, 18, "users", 160, 7],
    ["at", "Huấn luyện an toàn, vệ sinh lao động", "Nghiệp vụ", "Giấy chứng nhận huấn luyện ATVSLĐ", "2 ngày", ["Thứ 7, CN (8:00 – 16:30)"], "23/01/2027", 600000, 100, 40, "shield", 10, 8],
  ];
  for (const [code, name, cat, cert, dur, sch, st, fee, off, seat, icon, hue, order] of courses) {
    await db.query(
      `INSERT INTO courses(code,name,category,certificate,duration,schedules,start_date,fee,discount_pct,seats_left,icon,hue,sort_order)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) ON CONFLICT(code) DO NOTHING`,
      [code, name, cat, cert, dur, JSON.stringify(sch), st, fee, off, seat, icon, hue, order],
    );
  }

  // Services (union & partner)
  const svcCount = await db.query<{ count: string }>("SELECT count(*) FROM services");
  if (Number(svcCount.rows[0]?.count ?? 0) === 0) {
    const unionSvcs: Array<[string, string, number, string, string, number]> = [
      ["Phòng họp tầng 3 (20 chỗ)", "Có máy chiếu, miễn phí cho CĐCS", 210, "users", "/img/5103610.webp", 1],
      ["Hội trường lớn (150 chỗ)", "Hội nghị, tập huấn, sinh hoạt chuyên đề", 350, "users", "/img/33354218.webp", 2],
      ["Khám sức khỏe định kỳ", "Phòng khám đối tác, giá ưu đãi đoàn viên", 170, "heart", "", 3],
      ["Tour nghỉ dưỡng Vũng Tàu 2N1Đ", "Công đoàn hỗ trợ 30% chi phí", 195, "star", "/img/35542344.webp", 4],
    ];
    for (const [name, desc, hue, icon, img, order] of unionSvcs) {
      await db.query(
        `INSERT INTO services(scope,name,provider_kind,category,description,hue,icon,image_url,sort_order)
         VALUES('union',$1,'Công đoàn','Công đoàn',$2,$3,$4,$5,$6)`,
        [name, desc, hue, icon, img, order],
      );
    }

    const partnerSvcs: Array<[string, string, string, string, number, string, number, string, number]> = [
      ["Salon Tóc Mộc", "Đối tác", "Làm đẹp", "Giảm 20%", 4.8, "từ 60.000đ", 320, "", 1],
      ["Sửa xe máy anh Tư", "Đoàn viên", "Sửa chữa", "Giảm 10%", 4.9, "từ 30.000đ", 25, "/img/12741638.webp", 2],
      ["Nha khoa Nụ Cười", "Đối tác", "Sức khỏe", "Khám miễn phí", 4.7, "từ 150.000đ", 190, "", 3],
      ["Giặt ủi Sạch Thơm", "Đoàn viên", "Gia đình", "Giảm 15%", 4.6, "từ 25.000đ/kg", 205, "/img/33946357.webp", 4],
      ["Gia sư Toán – Lý lớp 6–9", "Đoàn viên", "Giáo dục", "Học thử 2 buổi", 5.0, "từ 200.000đ/buổi", 260, "", 5],
      ["Spa Thư Giãn Bến Nghé", "Đối tác", "Làm đẹp", "Giảm 25%", 4.5, "từ 250.000đ", 340, "", 6],
    ];
    for (const [name, kind, cat, disc, rating, price, hue, img, order] of partnerSvcs) {
      await db.query(
        `INSERT INTO services(scope,name,provider_kind,category,discount_label,rating,price_from,hue,icon,image_url,sort_order)
         VALUES('partner',$1,$2,$3,$4,$5,$6,$7,'tool',$8,$9)`,
        [name, kind, cat, disc, rating, price, hue, img, order],
      );
    }
  }

  // Community posts + comments
  const postCount = await db.query<{ count: string }>("SELECT count(*) FROM community_posts");
  if (Number(postCount.rows[0]?.count ?? 0) === 0) {
    const p1 = await db.query<{ id: string }>(
      `INSERT INTO community_posts(author_name,author_unit,group_name,content,media_urls,hue,base_likes,status,display_time)
       VALUES('Lý Thu Hà','CĐCS Khách sạn Bến Thành','Nữ công phường','Tổ nữ công tụi mình tham gia hội thi cắm hoa và họp mặt 20/10. Vui ơi là vui, cảm ơn cả nhà đã cổ vũ!',$1,330,48,'approved','2 giờ trước') RETURNING id`,
      [JSON.stringify(["/img/cd-camhoa1.webp", "/img/cd-camhoa2.webp", "/img/cd-hopmat2010.webp"])],
    );
    await db.query(
      `INSERT INTO community_comments(target_type,target_id,author_name,content) VALUES('post',$1,'Võ Thanh Tâm','Hoạt động ý nghĩa quá, cảm ơn các chị!')`,
      [p1.rows[0]!.id],
    );

    const p2 = await db.query<{ id: string }>(
      `INSERT INTO community_posts(author_name,author_unit,group_name,content,media_urls,hue,base_likes,status,display_time)
       VALUES('Nguyễn Văn Tài','CĐCS Công ty Dịch vụ Đô thị','Tất cả hoạt động','Nhìn lại một năm hoạt động sôi nổi của Công đoàn phường: kết nạp đoàn viên, Trung thu cho các bé, tuyên truyền Luật BHXH, hội thi cắm hoa… Cảm ơn mọi người đã đồng hành!',$1,120,126,'approved','5 giờ trước') RETURNING id`,
      [JSON.stringify(["/img/cd-tongket.webp", "/img/cd-ketnap.webp", "/img/cd-trungthu.webp", "/img/cd-bhxh.webp", "/img/cd-camhoa1.webp", "/img/cd-hopmat2010.webp", "/img/cd-duongsach.webp"])],
    );
    await db.query(
      `INSERT INTO community_comments(target_type,target_id,author_name,content) VALUES('post',$1,'Phạm Quốc Bảo','Chúc mừng đội!'),('post',$1,'Đỗ Minh Khoa','Quá đỉnh 👏')`,
      [p2.rows[0]!.id],
    );

    await db.query(
      `INSERT INTO community_posts(author_name,author_unit,group_name,content,media_urls,hue,base_likes,status,display_time)
       VALUES('Bùi Thanh Sơn','CĐCS Trường THCS Văn Lang','Tất cả hoạt động','Thầy cô trường mình ghé Đường sách cùng chương trình của phường, góp thêm 120 cuốn cho tủ sách Nhà văn hóa Lao động. Ai có sách cũ muốn tặng cứ nhắn mình nhé.',$1,40,73,'approved','Hôm qua')`,
      [JSON.stringify(["/img/cd-duongsach.webp"])],
    );

    // One pending post for admin moderation queue
    await db.query(
      `INSERT INTO community_posts(author_name,author_unit,group_name,content,media_urls,hue,base_likes,status,display_time)
       VALUES('Ngô Văn Phúc','CĐCS Bệnh viện Q.1','CĐCS Bệnh viện Q.1','Ảnh hội thao khoa Nội, mời mọi người vào cổ vũ!','[]'::jsonb,210,0,'pending','Vừa xong')`,
    );
  }

  // Community reels + comments
  const reelCount = await db.query<{ count: string }>("SELECT count(*) FROM community_reels");
  if (Number(reelCount.rows[0]?.count ?? 0) === 0) {
    const r1 = await db.query<{ id: string }>(
      `INSERT INTO community_reels(author_name,author_unit,group_name,caption,hashtag,media_url,is_video,duration_label,base_likes,status)
       VALUES('Công đoàn phường Sài Gòn','Trang chính thức','Tất cả đoàn viên phường','Các bé con đoàn viên rạng rỡ nhận quà trong chương trình Vui Tết Trung thu. Cảm ơn các CĐCS đã đồng hành!','#VuiTetTrungThu','/img/cd-trungthu.webp',false,'0:24',312,'approved') RETURNING id`,
    );
    await db.query(
      `INSERT INTO community_comments(target_type,target_id,author_name,content) VALUES('reel',$1,'Lý Thu Hà','Các bé dễ thương quá!'),('reel',$1,'Đỗ Minh Khoa','Năm sau tổ chức tiếp nha')`,
      [r1.rows[0]!.id],
    );

    const r2 = await db.query<{ id: string }>(
      `INSERT INTO community_reels(author_name,author_unit,group_name,caption,hashtag,media_url,is_video,duration_label,base_likes,status)
       VALUES('Võ Thanh Tâm','Ban Nữ công','Nữ công phường','Hội thi cắm hoa "Khéo tay phụ nữ": mỗi đội một tác phẩm, đẹp không nỡ chấm điểm!','#KheoTayPhuNu','/img/cd-camhoa2.webp',false,'0:41',528,'approved') RETURNING id`,
    );
    await db.query(
      `INSERT INTO community_comments(target_type,target_id,author_name,content) VALUES('reel',$1,'Phạm Quốc Bảo','Đội nào cũng xuất sắc')`,
      [r2.rows[0]!.id],
    );

    const r3 = await db.query<{ id: string }>(
      `INSERT INTO community_reels(author_name,author_unit,group_name,caption,hashtag,media_url,is_video,duration_label,base_likes,status)
       VALUES('Công đoàn phường Sài Gòn','Trang chính thức','Tất cả đoàn viên phường','Hội nghị tổng kết năm 2026: Công đoàn phường vinh dự nhận cờ "Đơn vị xuất sắc".','#TongKet2026','/img/cd-tongket.webp',false,'',689,'approved') RETURNING id`,
    );
    await db.query(
      `INSERT INTO community_comments(target_type,target_id,author_name,content) VALUES('reel',$1,'Ngô Văn Phúc','Chúc mừng Công đoàn phường!')`,
      [r3.rows[0]!.id],
    );

    await db.query(
      `INSERT INTO community_reels(author_name,author_unit,group_name,caption,hashtag,media_url,is_video,duration_label,base_likes,status)
       VALUES('Trịnh Mỹ Linh','CĐCS Chợ Bến Thành','Nữ công phường','Không khí họp mặt kỷ niệm 20/10, chị em tiểu thương cũng góp mặt đông đủ.','#PhuNu2010','/img/cd-hopmat2010.webp',false,'0:18',204,'approved'),
             ('Huỳnh Ngọc Hân','Văn phòng Công đoàn phường','Tất cả đoàn viên phường','Trao quyết định kết nạp đoàn viên mới và thành lập công đoàn cơ sở. Chào mừng các thành viên mới!','#DoanVienMoi','/img/cd-ketnap.webp',false,'',421,'approved'),
             ('Phan Hoàng Nam','CĐCS Ngân hàng ABC','Tất cả đoàn viên phường','Một buổi sáng ở Đường sách cùng các anh chị trong phường.','#DuongSach','/img/cd-duongsach.webp',false,'0:32',156,'approved')`,
    );
  }

  // Market items
  const mktCount = await db.query<{ count: string }>("SELECT count(*) FROM market_items");
  if (Number(mktCount.rows[0]?.count ?? 0) === 0) {
    const items: Array<[string, string, string, string, string, string, number, string, string]> = [
      ["Bánh tét lá cẩm nhân đậu (đặt trước Tết)", "90.000đ", "Đồ nhà làm", "Trịnh Mỹ Linh", "Chợ Bến Thành", "0933 555 666", 290, "/img/20214475.webp", "approved"],
      ["Nồi chiên không dầu 5L, còn bảo hành", "650.000đ", "Gia dụng", "Phan Hoàng Nam", "Ngân hàng ABC", "0909 000 111", 20, "", "approved"],
      ["Sách giáo khoa lớp 7 trọn bộ", "150.000đ", "Sách & học tập", "Bùi Thanh Sơn", "THCS Văn Lang", "0977 888 999", 200, "", "approved"],
      ["Áo dài may sẵn, size M", "420.000đ", "Thời trang", "Lý Thu Hà", "KS Bến Thành", "0908 111 222", 340, "/img/35747008.webp", "approved"],
      ["Laptop văn phòng cũ, pin 3 giờ", "3.200.000đ", "Điện tử", "Đỗ Minh Khoa", "Bệnh viện Q.1", "0909 222 888", 215, "", "approved"],
      ["Mứt dừa non nhà làm, hộp 500g", "120.000đ", "Đồ nhà làm", "Võ Thanh Tâm", "Bệnh viện Q.1", "0909 444 777", 45, "/img/30868432.webp", "approved"],
      ["Quạt đứng ít dùng", "250.000đ", "Gia dụng", "Nguyễn Văn Tài", "DV Đô thị", "0912 333 444", 180, "", "approved"],
      ["Truyện thiếu nhi, 20 cuốn", "100.000đ", "Sách & học tập", "Huỳnh Ngọc Hân", "Văn phòng CĐ", "0909 666 555", 260, "", "approved"],
      ["Bán lô áo thun 20 cái giá sỉ", "1.200.000đ", "Thời trang", "Trần Thị Hồng", "Chợ Bến Thành", "0938 222 333", 120, "", "pending"],
    ];
    for (const [title, price, cat, seller, unit, phone, hue, img, status] of items) {
      await db.query(
        `INSERT INTO market_items(title,price_label,category,seller_name,seller_unit,seller_phone,hue,image_url,status)
         VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [title, price, cat, seller, unit, phone, hue, img, status],
      );
    }
  }

  // Pending feedback sample for moderation queue
  const fbCount = await db.query<{ count: string }>("SELECT count(*) FROM feedback_reports");
  if (Number(fbCount.rows[0]?.count ?? 0) === 0) {
    await db.query(
      `INSERT INTO feedback_reports(code,author_name,union_unit,kind,content,anonymous,status)
       VALUES('PA-82410','Ẩn danh','Khu 3','Phản ánh vi phạm quyền lợi','Phản ánh việc chậm trả lương tháng 11 tại một doanh nghiệp',true,'pending')`,
    );
  }

  // Jobs
  const jobCount = await db.query<{ count: string }>("SELECT count(*) FROM job_postings");
  if (Number(jobCount.rows[0]?.count ?? 0) === 0) {
    const jobs: Array<[string, string, string, string, string, string, string, string]> = [
      ["Nhân viên lễ tân khách sạn (ca xoay)", "Khách sạn Bến Thành", "Phường Sài Gòn", "9 – 12 triệu", "Toàn thời gian", "Dịch vụ", "Hôm nay", "Ưu tiên đoàn viên"],
      ["Công nhân vệ sinh môi trường", "Công ty Dịch vụ Đô thị", "Khu 3, phường Sài Gòn", "8 – 10 triệu", "Toàn thời gian", "Lao động phổ thông", "Hôm qua", "Có BHXH, nhà ở"],
      ["Giáo viên Toán THCS (hợp đồng)", "Trường THCS Văn Lang", "Phường Sài Gòn", "Theo thang lương", "Toàn thời gian", "Giáo dục", "2 ngày trước", ""],
      ["Phụ bán hàng sạp vải", "Sạp vải Mỹ Linh, chợ Bến Thành", "Chợ Bến Thành", "6 – 7 triệu", "Bán thời gian", "Dịch vụ", "3 ngày trước", "Đăng bởi đoàn viên"],
      ["Giao dịch viên ngân hàng", "Ngân hàng An Phú", "Phường Sài Gòn", "12 – 16 triệu", "Toàn thời gian", "Văn phòng", "4 ngày trước", "Nhà tài trợ"],
      ["Điều dưỡng chăm sóc người bệnh", "Bệnh viện Q.1", "Phường Sài Gòn", "10 – 14 triệu", "Toàn thời gian", "Y tế", "5 ngày trước", ""],
      ["Nhân viên văn thư – lưu trữ", "Phòng khám Đa khoa Sài Gòn Xanh", "Phường Sài Gòn", "8 – 9 triệu", "Toàn thời gian", "Văn phòng", "1 tuần trước", "Cần chứng chỉ văn thư"],
      ["Tài xế giao hàng xe máy", "Bến Nghé Mart", "Phường Sài Gòn", "7 – 11 triệu", "Bán thời gian", "Lao động phổ thông", "1 tuần trước", ""],
    ];
    for (const [title, co, addr, sal, ty, cat, d, tag] of jobs) {
      await db.query(
        `INSERT INTO job_postings(title,company,address,salary,work_type,category,display_date,tag,status)
         VALUES($1,$2,$3,$4,$5,$6,$7,$8,'approved')`,
        [title, co, addr, sal, ty, cat, d, tag],
      );
    }
  }

  // Vouchers
  const vouchers: Array<[string, string, string, string, string, number]> = [
    ["20%", "Siêu thị Bến Nghé Mart", "Hóa đơn từ 500.000đ, tối đa 100.000đ", "CDSG-COOP20", "31/12/2026", 1],
    ["50K", "Rạp phim Sao Mai", "Áp dụng thứ Hai đến thứ Năm", "CDSG-PHIM50", "15/01/2027", 2],
    ["30%", "Nhà sách Văn Lang", "Sách giáo khoa và dụng cụ học tập", "CDSG-SACH30", "28/02/2027", 3],
    ["15%", "Xe khách Miền Tây Xanh", "Vé về quê dịp Tết Nguyên đán", "CDSG-TET15", "10/02/2027", 4],
  ];
  for (const [g, t, x, c, e, order] of vouchers) {
    await db.query(
      `INSERT INTO vouchers(discount_badge,title,description,code,expiry_date,sort_order) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(code) DO NOTHING`,
      [g, t, x, c, e, order],
    );
  }

  // Sponsors
  const sponsors: Array<[string, string, string, string, number]> = [
    ["Ngân hàng An Phú", "Tài trợ Mái ấm Công đoàn", "Nhà tài trợ vàng", "#0b3d91", 1],
    ["Bảo hiểm Sao Việt", "Bảo hiểm tai nạn cho đoàn viên", "Nhà tài trợ vàng", "#c8102e", 2],
    ["Bến Nghé Mart", "Quà Tết sum vầy", "Nhà tài trợ vàng", "#127a3e", 3],
    ["Nha khoa Nụ Cười", "Khám răng miễn phí", "Đơn vị đồng hành", "#2a7ab8", 4],
    ["Nhà sách Văn Lang", "Học bổng con đoàn viên", "Đơn vị đồng hành", "#8a4b0f", 5],
    ["Xe khách Miền Tây Xanh", "Vé xe về quê dịp Tết", "Đơn vị đồng hành", "#1d7a6b", 6],
    ["Phòng khám Đa khoa Sài Gòn Xanh", "Khám sức khỏe định kỳ", "Đơn vị đồng hành", "#6a3fa0", 7],
  ];
  for (const [n, s, t, c, order] of sponsors) {
    await db.query(
      `INSERT INTO sponsors(name,support_desc,tier,brand_color,sort_order) VALUES($1,$2,$3,$4,$5) ON CONFLICT(name) DO NOTHING`,
      [n, s, t, c, order],
    );
  }

  // Global notifications (user_id NULL = broadcast to everyone)
  const notiCount = await db.query<{ count: string }>("SELECT count(*) FROM notifications");
  if (Number(notiCount.rows[0]?.count ?? 0) === 0) {
    const notis: Array<[string, string, string, boolean]> = [
      ['Hồ sơ phúc lợi "Học bổng con đoàn viên" đang được xét', "gift", "10 phút trước", false],
      ["Công đoàn phường đăng thông báo: Hội nghị đoàn viên năm 2027", "bell", "1 giờ trước", false],
      ['Giải chạy "Đoàn viên khỏe" sẽ diễn ra Chủ nhật 20/12, nhớ đến sớm nhé', "cal", "Hôm nay", false],
      ["Lý Thu Hà đã bình luận bài viết của bạn", "chat", "Hôm qua", true],
      ["Câu hỏi về trả lương chậm đã có luật sư trả lời", "law", "2 ngày trước", true],
      ["Ưu đãi mới: Nhà sách Văn Lang giảm 30% cho đoàn viên", "tag", "3 ngày trước", true],
    ];
    for (const [t, icon, d, isRead] of notis) {
      await db.query(
        `INSERT INTO notifications(user_id,title,icon,display_time,is_read) VALUES(NULL,$1,$2,$3,$4)`,
        [t, icon, d, isRead],
      );
    }
  }
}

try {
  await seedPortal();
  console.log("Portal PostgreSQL seed completed");
} finally {
  await db.end();
}
