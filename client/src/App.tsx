import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Navbar from "@/components/Navbar";
import HomePage from "@/pages/Home";
import ScreenPage from "@/pages/Screen";
import BulkScreenPage from "@/pages/BulkScreen";
import { useNavStore } from "@/store/screeningStore";

// ─── TanStack Query client ────────────────────────────────────────────────────

const queryClient = new QueryClient({
  defaultOptions: {
    mutations: {
      retry: 1,
    },
  },
});

// ─── Inner app (has access to stores) ────────────────────────────────────────

function AppInner() {
  const { page, setPage } = useNavStore();

  const content = {
    home:         <HomePage onNavigate={setPage} />,
    screen:       <ScreenPage />,
    "bulk-screen": <BulkScreenPage />,
  }[page] ?? <HomePage onNavigate={setPage} />;

  return (
    <div>
      {/* Animated background orbs */}
      <div className="bg-orb orb1" />
      <div className="bg-orb orb2" />
      <div className="bg-orb orb3" />

      <Navbar page={page} onNavigate={setPage} />

      {page === "home" ? (
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 2rem" }}>
          {content}
        </div>
      ) : (
        content
      )}
    </div>
  );
}

// ─── Root export ──────────────────────────────────────────────────────────────

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppInner />
    </QueryClientProvider>
  );
}
