import { SiteNav } from "@/components/shared/SiteNav";
import { Footer } from "@/components/landing/Footer";

export const PageFrame = ({ children, contained = true }) => {
  return (
    <div className="min-h-screen bg-[#FAF7F2] font-body text-[#1A1A2E]">
      <SiteNav />
      <main className="pt-20">
        {contained ? (
          <div className="max-w-7xl mx-auto px-6 lg:px-10">{children}</div>
        ) : (
          children
        )}
      </main>
      <Footer />
    </div>
  );
};
