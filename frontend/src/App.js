import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import LandingPage from "@/pages/LandingPage";
import TryOnPage from "@/pages/TryOnPage";
import CatalogPage from "@/pages/CatalogPage";
import DashboardPage from "@/pages/DashboardPage";
import AdminWaitlistPage from "@/pages/AdminWaitlistPage";
import { WaitlistProvider } from "@/lib/waitlist-context";
import { WaitlistModal } from "@/components/landing/WaitlistModal";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <WaitlistProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/try-on" element={<TryOnPage />} />
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/admin/waitlist" element={<AdminWaitlistPage />} />
          </Routes>
          <WaitlistModal />
          <Toaster
            position="bottom-right"
            theme="light"
            toastOptions={{
              style: {
                background: "#FAF7F2",
                color: "#1A1A2E",
                border: "1px solid rgba(26,26,46,0.15)",
                borderRadius: "0",
                fontFamily: "'Inter', sans-serif",
              },
            }}
          />
        </WaitlistProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
