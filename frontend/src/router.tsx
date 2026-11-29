import { createBrowserRouter } from "react-router";
import { AppLayout } from "./layout/AppLayout.tsx";
import { NAV_SECTIONS } from "./layout/navigation.ts";
import { HomePage } from "./pages/HomePage.tsx";
import { NotFoundPage } from "./pages/NotFoundPage.tsx";
import { PlaceholderPage } from "./pages/PlaceholderPage.tsx";

// Tutte le sottovoci diventano pagine segnaposto (tranne "/", che è la Home)
const sectionRoutes = NAV_SECTIONS.flatMap((section) => section.items ?? [])
  .filter((item) => item.to !== "/")
  .map((item) => ({
    path: item.to,
    element: <PlaceholderPage title={item.label} />,
  }));

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      ...sectionRoutes,
      { path: "impostazioni", element: <PlaceholderPage title="Impostazioni" /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);