import { MobileHeader } from "./mobile/mobile-header";
import { DesktopHeader } from "./desktop/desktop-header";
import NoticeBanner from "@/_components/ui/notice-banner";

export default function Header() {
  return (
    <header className="sticky top-0 left-0 mx-auto bg-black z-50 ease-in-out duration-300 overflow-y-hidden">
      <div className="border-b-4 border-green">
        <div className="max-w-[1280px] mx-auto relative">
          <MobileHeader />
          <DesktopHeader />
        </div>
      </div>
      <NoticeBanner />
    </header>
  );
}
