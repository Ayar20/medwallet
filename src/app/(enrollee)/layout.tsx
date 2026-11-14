import { BottomNav } from "@/components/BottomNav";
import { DesktopNavbar } from "@/components/DesktopNavbar";
import { MobileHeader } from "@/components/MobileHeader";

export default function EnrolleeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-black-rich text-white flex flex-col justify-between pb-20 md:pb-8">
      <DesktopNavbar />
      <MobileHeader />
      <main className="w-full max-w-md md:max-w-4xl lg:max-w-6xl mx-auto px-4 md:px-6 pt-4 md:pt-6 flex-1">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
