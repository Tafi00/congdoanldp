import { MobileBottomNav } from "./components/MobileBottomNav";
import { PortalFooter } from "./components/PortalFooter";
import { PortalHeader } from "./components/PortalHeader";
import { PortalModals } from "./components/PortalModals";
import { PortalProvider, usePortal } from "./context/PortalContext";
import type { PageId } from "./data/portalData";
import { BangTinView, ThongBaoView } from "./pages/CommunityPages";
import { HomeView } from "./pages/HomeView";
import {
  ChoView,
  DichVuView,
  QuanTriView,
  UuDaiView,
  ViecLamView,
} from "./pages/MarketAdminPages";
import { ProfileView } from "./pages/ProfileView";
import {
  DangKyView,
  DvCongDoanView,
  GioiThieuView,
  HocChungChiView,
  NemGuongView,
  PhanAnhView,
  PhucLoiView,
  SuKienView,
  TinTucView,
  TuVanLuatView,
  VanBanView,
} from "./pages/UnionPages";

function PortalMainView() {
  const { currentPage } = usePortal();

  const renderPage = (page: PageId) => {
    switch (page) {
      case "trang-chu":
        return <HomeView />;
      case "tin-tuc":
        return <TinTucView />;
      case "gioi-thieu":
        return <GioiThieuView />;
      case "van-ban":
        return <VanBanView />;
      case "su-kien":
        return <SuKienView />;
      case "phuc-loi":
        return <PhucLoiView />;
      case "phan-anh":
        return <PhanAnhView />;
      case "tu-van-luat":
        return <TuVanLuatView />;
      case "dang-ky":
        return <DangKyView />;
      case "nem-guong":
        return <NemGuongView />;
      case "hoc-chung-chi":
        return <HocChungChiView />;
      case "dv-congdoan":
        return <DvCongDoanView />;
      case "bang-tin":
        return <BangTinView />;
      case "thong-bao":
        return <ThongBaoView />;
      case "cho":
        return <ChoView />;
      case "viec-lam":
        return <ViecLamView />;
      case "dich-vu":
        return <DichVuView />;
      case "uu-dai":
        return <UuDaiView />;
      case "quan-tri":
        return <QuanTriView />;
      case "ho-so":
        return <ProfileView />;
      default:
        return <HomeView />;
    }
  };

  return (
    <>
      <PortalHeader />
      <main id="app">{renderPage(currentPage)}</main>
      <PortalFooter />
      <PortalModals />
      <MobileBottomNav />
    </>
  );
}

export function App() {
  return (
    <PortalProvider>
      <PortalMainView />
    </PortalProvider>
  );
}
