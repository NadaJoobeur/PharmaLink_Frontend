import { createContext, useContext, useState } from "react";
import type { ReactNode, Context } from "react";
import {
  Reservation,
  AppNotification,
  ReservationStatus,
  initialReservations,
  initialNotifications,
} from "../data/mock-data";

interface AppContextType {
  isAuthenticated: boolean;
  setIsAuthenticated: (v: boolean) => void;
  userName: string;
  reservations: Reservation[];
  addReservation: (r: Reservation) => void;
  updateReservationStatus: (id: string, status: ReservationStatus) => void;
  notifications: AppNotification[];
  markNotificationRead: (id: string) => void;
  unreadCount: number;
  selectedMedications: string[];
  setSelectedMedications: (meds: string[]) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  hasScannedOrdonnance: boolean;
  setHasScannedOrdonnance: (v: boolean) => void;
}

// Use a global singleton so the context object survives HMR hot-reloads.
// Without this, every time this module is re-evaluated by React Refresh a
// brand-new context object is created, breaking consumers that still hold a
// reference to the previous object (→ "must be used inside AppProvider").
const SINGLETON_KEY = "__pharmalink_app_ctx__";
type G = typeof globalThis & { [SINGLETON_KEY]?: Context<AppContextType | undefined> };
const AppContext: Context<AppContextType | undefined> =
  (globalThis as G)[SINGLETON_KEY] ??
  ((globalThis as G)[SINGLETON_KEY] = createContext<AppContextType | undefined>(undefined));

export function AppProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [reservations, setReservations] = useState<Reservation[]>(initialReservations);
  const [notifications, setNotifications] = useState<AppNotification[]>(initialNotifications);
  const [selectedMedications, setSelectedMedications] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [hasScannedOrdonnance, setHasScannedOrdonnance] = useState(false);

  const addReservation = (r: Reservation) => {
    setReservations((prev) => [r, ...prev]);
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: "Réservation envoyée",
      message: "Votre réservation est en attente de validation par la pharmacie.",
      time: "À l'instant",
      read: false,
      type: "info",
      reservationId: r.id,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const updateReservationStatus = (id: string, status: ReservationStatus) => {
    setReservations((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status,
              statusHistory: [
                ...r.statusHistory,
                { status, date: new Date().toISOString() },
              ],
            }
          : r
      )
    );
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        setIsAuthenticated,
        userName: "Sarah Martin",
        reservations,
        addReservation,
        updateReservationStatus,
        notifications,
        markNotificationRead,
        unreadCount,
        selectedMedications,
        setSelectedMedications,
        searchQuery,
        setSearchQuery,
        hasScannedOrdonnance,
        setHasScannedOrdonnance,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used inside AppProvider");
  return ctx;
}