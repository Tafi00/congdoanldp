import { usePortal } from "../context/PortalContext";
import { FB_URL } from "../data/portalData";
import { AppleIcon, GooglePlayIcon } from "./Icon";

export function PortalFooter() {
  const { showToast } = usePortal();

  const onStoreClick = (store: string) => {
    showToast(
      `Bản mẫu: ứng dụng sẽ có trên ${store} khi phát hành. Hiện bạn dùng bản web này.`,
    );
  };

  return (
    <footer>
      <div className="wrap">
        <div>
          <b>Công đoàn phường Sài Gòn</b>
          <p>45-47 Lê Duẩn, phường Sài Gòn, TP. Hồ Chí Minh</p>
          <p>Email: congdoanphuongsaigon@gmail.com</p>
          <p>
            <a
              href={FB_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#fff", textDecoration: "underline" }}
            >
              Trang Facebook Công đoàn phường
            </a>
          </p>
          <p>Giờ tiếp đoàn viên: Thứ Hai – Thứ Sáu, 7:30 – 17:00</p>
        </div>

        <div>
          <b>Khu Công đoàn</b>
          <p>
            Tin tức · Văn bản · Sự kiện · Phúc lợi · Tư vấn pháp luật · Phản ánh
            &amp; khảo sát · Đặt dịch vụ công đoàn
          </p>
        </div>

        <div>
          <b>Khu Cộng đồng</b>
          <p>Bảng tin · Chợ Công đoàn · Đặt dịch vụ · Ưu đãi đoàn viên</p>
          <p>Chợ Công đoàn miễn phí, đoàn viên tự giao dịch với nhau.</p>
        </div>

        <div className="getapp">
          <b>Tải ứng dụng Công đoàn phường</b>
          <p>Quét mã QR bằng camera điện thoại để tải app.</p>
          <div className="ga">
            <svg
              className="qr"
              role="img"
              aria-label="Mã QR tải ứng dụng"
              xmlns="http://www.w3.org/2000/svg"
              width="148"
              height="148"
              viewBox="0 0 148 148"
            >
              <g transform="scale(4)">
                <path fill="#fff" d="M0 0h37v37h-37z" />
                <path
                  className="qrline"
                  stroke="#111"
                  d="M2 2.5h7m3 0h1m1 0h1m3 0h1m1 0h1m3 0h1m3 0h7m-33 1h1m5 0h1m1 0h3m2 0h2m1 0h2m6 0h1m1 0h1m5 0h1m-33 1h1m1 0h3m1 0h1m1 0h1m1 0h4m3 0h2m1 0h2m4 0h1m1 0h3m1 0h1m-33 1h1m1 0h3m1 0h1m1 0h1m2 0h2m13 0h1m1 0h3m1 0h1m-33 1h1m1 0h3m1 0h1m3 0h2m3 0h1m1 0h2m2 0h4m1 0h1m1 0h3m1 0h1m-33 1h1m5 0h1m2 0h4m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m5 0h1m-33 1h7m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h7m-25 1h1m3 0h1m9 0h3m-25 1h1m5 0h1m1 0h1m2 0h2m1 0h2m1 0h1m2 0h1m2 0h4m2 0h3m-30 1h1m7 0h1m1 0h1m5 0h2m1 0h3m4 0h3m-30 1h1m2 0h3m2 0h2m1 0h1m2 0h2m1 0h1m7 0h1m1 0h1m1 0h2m-30 1h4m1 0h1m3 0h1m2 0h1m4 0h1m5 0h6m1 0h1m-30 1h1m2 0h2m1 0h2m2 0h8m1 0h2m2 0h2m-28 1h1m3 0h2m3 0h1m2 0h1m1 0h1m1 0h1m3 0h3m3 0h2m3 0h2m-32 1h2m1 0h3m1 0h5m1 0h1m2 0h1m1 0h1m2 0h1m1 0h5m1 0h2m-32 1h1m2 0h3m3 0h2m3 0h2m2 0h2m2 0h1m1 0h2m2 0h3m1 0h1m-32 1h2m2 0h4m2 0h3m2 0h2m1 0h2m1 0h2m1 0h1m1 0h2m1 0h1m1 0h1m-31 1h1m1 0h1m2 0h2m1 0h2m1 0h2m1 0h6m1 0h1m2 0h1m2 0h2m1 0h1m-33 1h3m1 0h3m2 0h2m1 0h4m3 0h1m1 0h3m3 0h1m1 0h2m1 0h1m-28 1h1m1 0h1m3 0h3m1 0h4m5 0h2m2 0h3m-30 1h1m2 0h4m2 0h2m2 0h1m1 0h1m7 0h2m1 0h3m1 0h1m-32 1h1m3 0h1m3 0h1m2 0h1m1 0h1m2 0h1m1 0h1m1 0h1m2 0h1m1 0h4m-29 1h1m1 0h1m3 0h1m1 0h2m4 0h3m1 0h1m2 0h1m2 0h1m2 0h1m3 0h1m-32 1h1m1 0h1m1 0h1m2 0h2m2 0h3m8 0h1m2 0h2m2 0h3m-32 1h2m2 0h3m2 0h3m1 0h4m2 0h2m2 0h6m1 0h3m-25 1h1m2 0h3m1 0h1m2 0h3m3 0h1m3 0h1m1 0h3m-33 1h7m3 0h2m2 0h2m2 0h1m1 0h5m1 0h1m1 0h1m1 0h1m-31 1h1m5 0h1m2 0h1m2 0h2m5 0h1m2 0h3m3 0h5m-33 1h1m1 0h3m1 0h1m2 0h2m1 0h4m2 0h2m1 0h2m1 0h6m1 0h1m-32 1h1m1 0h3m1 0h1m2 0h1m1 0h1m2 0h1m1 0h1m4 0h1m2 0h2m1 0h2m2 0h2m-33 1h1m1 0h3m1 0h1m2 0h1m6 0h1m1 0h5m2 0h1m1 0h6m-33 1h1m5 0h1m2 0h1m1 0h1m1 0h1m1 0h2m2 0h2m1 0h1m3 0h5m-31 1h7m1 0h5m3 0h2m5 0h2m2 0h1m1 0h1m1 0h1"
                />
              </g>
            </svg>
            <div className="gab">
              <button
                type="button"
                className="store"
                onClick={() => onStoreClick("App Store")}
              >
                <AppleIcon />
                <div>
                  <small>Tải về trên</small>
                  <span>App Store</span>
                </div>
              </button>
              <button
                type="button"
                className="store"
                onClick={() => onStoreClick("Google Play")}
              >
                <GooglePlayIcon />
                <div>
                  <small>Tải về trên</small>
                  <span>Google Play</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="wrap note">
        Bản mẫu giao diện. Ảnh ở mục Hoạt động công đoàn và Tư liệu là ảnh thật
        của Công đoàn phường. Các tên người, số liệu, tin bài, cửa hàng còn lại
        là dữ liệu minh họa. Logo &ldquo;CĐ&rdquo; là logo tạm. Ảnh minh họa từ{" "}
        <a
          href="https://www.pexels.com"
          target="_blank"
          rel="noopener noreferrer"
          style={{ textDecoration: "underline" }}
        >
          Pexels
        </a>
        , dùng miễn phí theo giấy phép Pexels.
      </div>
    </footer>
  );
}
