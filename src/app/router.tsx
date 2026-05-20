import { ConnectButton } from "@rainbow-me/rainbowkit";
import { createBrowserRouter, Link, NavLink, Outlet } from "react-router-dom";
import { buttonClassName } from "../shared/components/Button";
import { ApiKeyMenu } from "../features/auth/ApiKeyMenu";
import { AboutPage } from "../features/pages/AboutPage";
import { ArchitecturePage } from "../features/pages/ArchitecturePage";
import { LandingPage } from "../features/pages/LandingPage";
import { MarketplacePage } from "../features/listings/pages/MarketplacePage";
import { CreateJobPage } from "../features/jobs/pages/CreateJobPage";
import { JobDetailsPage } from "../features/jobs/pages/JobDetailsPage";
import { MyJobsPage } from "../features/jobs/pages/MyJobsPage";
import { ProviderDashboardPage } from "../features/provider/pages/ProviderDashboardPage";
import { RecommenderPage } from "../features/recommender/pages/RecommenderPage";

const navItems = [
  { to: "/about", label: "О проекте" },
  { to: "/marketplace", label: "Marketplace" },
  { to: "/recommend", label: "AI-рекомендер" },
  { to: "/jobs", label: "Мои задачи" },
  { to: "/provider", label: "Provider" },
  { to: "/architecture", label: "Архитектура" },
];

function RootLayout() {
  return (
    <div className="min-h-screen bg-ink-50 text-ink-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:justify-between lg:px-6">
          <div className="flex items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-slate-950 text-sm font-semibold text-white">
                GPU
              </span>
              <span>
                <span className="block text-sm font-semibold leading-tight">
                  GPU Rental MVP
                </span>
              </span>
            </Link>
          </div>

          <nav className="flex flex-wrap items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  [
                    "whitespace-nowrap rounded-md px-2.5 py-2 text-sm font-medium transition",
                    isActive
                      ? "bg-slate-950 text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-950",
                  ].join(" ")
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <ApiKeyMenu />
            <Link className={buttonClassName({ variant: "secondary", size: "sm" })} to="/jobs/new">
              Создать job
            </Link>
            <ConnectButton
              accountStatus="address"
              chainStatus="icon"
              showBalance={false}
              label="Кошелёк"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 lg:px-6">
        <Outlet />
      </main>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: "/", element: <LandingPage /> },
      { path: "/about", element: <AboutPage /> },
      { path: "/marketplace", element: <MarketplacePage /> },
      { path: "/recommend", element: <RecommenderPage /> },
      { path: "/jobs", element: <MyJobsPage /> },
      { path: "/jobs/new", element: <CreateJobPage /> },
      { path: "/jobs/:jobId", element: <JobDetailsPage /> },
      { path: "/provider", element: <ProviderDashboardPage /> },
      { path: "/architecture", element: <ArchitecturePage /> },
    ],
  },
]);
