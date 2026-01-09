import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import axios from "axios";

/* ================= TYPES ================= */

export interface Notification {
  id: number;
  title: string;
  message?: string;
  issueType:
    | "InvoiceIssue"
    | "QuotationIssue"
    | "InvoiceStatus"
    | "QuotationStatus";
  createdAt: string;
  isRead: boolean;
  invoiceIssueId?: number;
  quotationIssueId?: number;
}

/* ================= CONTEXT ================= */

interface NotificationsContextValue {
  notifications: Notification[];
  unreadCount: number;
  markAllAsRead: () => Promise<void>;
  markAsRead: (id: number) => Promise<void>;
  deleteNotification: (id: number) => Promise<void>;
  getById: (id: number) => Notification | undefined;
}

const NotificationsContext =
  createContext<NotificationsContextValue | null>(null);

/* ================= PROVIDER ================= */

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const apiBase = import.meta.env.VITE_API_BASE_URL || "";

  const getToken = () =>
    localStorage.getItem("token") ||
    localStorage.getItem("authToken") ||
    "";

  /* -------- FETCH -------- */

  const fetchNotifications = async () => {
    try {
      const res = await axios.get(`${apiBase}/notifications`, {
  headers: {
    Authorization: `Bearer ${getToken()}`,
  },
});

      const mapped: Notification[] = (res.data.data || []).map((n: any) => ({
        id: n.notificationId,
        title: n.title,
        message: n.message ?? "",
        issueType: n.issueType,
        createdAt: n.createdAt,
        isRead: n.isRead,
        invoiceIssueId: n.invoiceIssueId ?? undefined,
        quotationIssueId: n.quotationIssueId ?? undefined,
      }));

      setNotifications(mapped);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
      setNotifications([]);
    }
  };

  useEffect(() => {
    if (getToken()) {
      fetchNotifications();
    } else {
      setNotifications([]);
    }
  }, []);

  /* -------- DERIVED -------- */

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  /* -------- ACTIONS -------- */

  const markAsRead = async (id: number) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );

    await axios.patch(
      `${apiBase}/notifications/${id}/mark-read`,
      {},
      { headers: { Authorization: `Bearer ${getToken()}` } }
    );
  };

  const markAllAsRead = async () => {
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, isRead: true }))
    );

    await axios.patch(
  `${apiBase}/notifications/mark-all-read`,
  {},
  { headers: { Authorization: `Bearer ${getToken()}` } }
);
  };

  const deleteNotification = async (id: number) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));

    await axios.delete(`${apiBase}/notifications/${id}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
  };

  const getById = (id: number) =>
    notifications.find((n) => n.id === id);

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        unreadCount,
        markAllAsRead,
        markAsRead,
        deleteNotification,
        getById,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

/* ================= HOOK ================= */

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) {
    throw new Error(
      "useNotifications must be used within NotificationsProvider"
    );
  }
  return ctx;
}
