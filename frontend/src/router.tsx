import { createBrowserRouter } from "react-router";
import { RequireAuth } from "./auth/RequireAuth.tsx";
import { AppLayout } from "./layout/AppLayout.tsx";
import { NAV_SECTIONS } from "./layout/navigation.ts";
import { HomePage } from "./pages/HomePage.tsx";
import { LoginPage } from "./pages/LoginPage.tsx";
import { NotFoundPage } from "./pages/NotFoundPage.tsx";
import { PlaceholderPage } from "./pages/PlaceholderPage.tsx";
import { ProfilePage } from "./pages/ProfilePage.tsx";
import { SettingsPage } from "./pages/SettingsPage.tsx";

// Tutte le sottovoci diventano pagine segnaposto (tranne "/", che è la Home)
const sectionRoutes = NAV_SECTIONS.flatMap((section) => section.items ?? [])
  .filter((item) => item.to !== "/")
  .map((item) => ({
    path: item.to,
    element: <PlaceholderPage title={item.label} />,
  }));

export const router = createBrowserRouter([
  // Pubblica
  { path: "/login", element: <LoginPage /> },

  // Serve il login, ma non ancora il profilo
  {
    path: "/profilo",
    element: (
      <RequireAuth needProfile={false}>
        <ProfilePage />
      </RequireAuth>
    ),
  },

  // L'app vera: servono login e profilo
  {
    path: "/",
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <HomePage /> },
      ...sectionRoutes,
      { path: "impostazioni", element: <SettingsPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);