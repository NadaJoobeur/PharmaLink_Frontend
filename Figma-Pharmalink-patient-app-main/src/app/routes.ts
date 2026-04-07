import { createBrowserRouter } from "react-router";
import { RootWrapper } from "./pages/root-wrapper";
import { RootRedirect } from "./pages/root-redirect";
import { OnboardingPage } from "./pages/onboarding";
import { LoginPage } from "./pages/login";
import { AppLayout } from "./pages/layout";
import { HomePage } from "./pages/home";
import { SearchPage } from "./pages/search";
import { SearchResultsPage } from "./pages/search-results";
import { PharmaciesPage } from "./pages/pharmacies";
import { ScanPage } from "./pages/scan";
import { ReservePage } from "./pages/reserve";
import { ReservationDetailPage } from "./pages/reservation-detail";
import { HistoryPage } from "./pages/history";
import { NotificationsPage } from "./pages/notifications";
import { ProfilePage } from "./pages/profile";
import { EditPersonalInfoPage } from "./pages/edit-personal-info";
import { HelpCenterPage } from "./pages/help-center";
import { SubmitClaimPage } from "./pages/submit-claim";
import { DefaultAddressPage } from "./pages/default-address";
import { NotificationPreferencesPage } from "./pages/notification-preferences";

export const router = createBrowserRouter([
  {
    Component: RootWrapper,
    children: [
      {
        path: "/",
        Component: RootRedirect,
      },
      {
        path: "/welcome",
        Component: OnboardingPage,
      },
      {
        path: "/login",
        Component: LoginPage,
      },
      {
        Component: AppLayout,
        children: [
          { path: "/home", Component: HomePage },
          { path: "/search", Component: SearchPage },
          { path: "/search-results", Component: SearchResultsPage },
          { path: "/pharmacies", Component: PharmaciesPage },
          { path: "/scan", Component: ScanPage },
          { path: "/reserve/:pharmacyId", Component: ReservePage },
          { path: "/reservation/:reservationId", Component: ReservationDetailPage },
          { path: "/history", Component: HistoryPage },
          { path: "/notifications", Component: NotificationsPage },
          { path: "/profile", Component: ProfilePage },
          { path: "/profile/edit-personal-info", Component: EditPersonalInfoPage },
          { path: "/profile/default-address", Component: DefaultAddressPage },
          { path: "/profile/notification-preferences", Component: NotificationPreferencesPage },
          { path: "/help", Component: HelpCenterPage },
          { path: "/help/submit-claim", Component: SubmitClaimPage },
        ],
      },
    ],
  },
]);