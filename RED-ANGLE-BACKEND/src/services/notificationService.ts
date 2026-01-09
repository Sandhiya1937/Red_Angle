import prisma from "../config/prisma";

/* ================= TYPES ================= */

export interface CreateUserNotificationInput {
  issueType:
    | "InvoiceIssue"
    | "QuotationIssue"
    | "InvoiceStatus"
    | "QuotationStatus";
  invoiceIssueId?: number;
  quotationIssueId?: number;
  userId: number;
  title: string;
  message?: string;
}

export interface CreateEmployeeNotificationInput {
  issueType: "InvoiceIssue" | "QuotationIssue";
  invoiceIssueId?: number;
  quotationIssueId?: number;
  employeeId: number;
  title: string;
  message?: string;
}

export interface NotificationFilter {
  isRead?: boolean;
}

/* ================= SERVICE ================= */

export const notificationService = {
  /* ========= CREATE ========= */

  // 🔔 USER notification (Admin / Partner / Employee)
  async createUserNotification(data: CreateUserNotificationInput) {
    try {
      const notification = await prisma.notification.create({
        data: {
          userId: data.userId,
          issueType: data.issueType,
          invoiceIssueId: data.invoiceIssueId ?? null,
          quotationIssueId: data.quotationIssueId ?? null,
          title: data.title,
          message: data.message ?? null,
        },
      });

      return { success: true, data: notification };
    } catch (error) {
      console.error("Error creating user notification:", error);
      throw error;
    }
  },

  // 🔔 EMPLOYEE notification (optional / legacy support)
  async createEmployeeNotification(data: CreateEmployeeNotificationInput) {
    try {
      const notification = await prisma.notification.create({
        data: {
          employeeId: data.employeeId,
          issueType: data.issueType,
          invoiceIssueId: data.invoiceIssueId ?? null,
          quotationIssueId: data.quotationIssueId ?? null,
          title: data.title,
          message: data.message ?? null,
        },
      });

      return { success: true, data: notification };
    } catch (error) {
      console.error("Error creating employee notification:", error);
      throw error;
    }
  },

  /* ========= READ ========= */

  // 📥 Get notifications for logged-in user
  async getNotifications(userId: number, filters?: NotificationFilter) {
    try {
      const where: any = { userId };

      if (filters?.isRead !== undefined) {
        where.isRead = filters.isRead;
      }

      const notifications = await prisma.notification.findMany({
        where,
        include: {
          invoiceIssue: true,
          quotationIssue: true,
        },
        orderBy: { createdAt: "desc" },
      });

      return {
        success: true,
        count: notifications.length,
        data: notifications,
      };
    } catch (error) {
      console.error("Error fetching notifications:", error);
      throw error;
    }
  },

  // 🔢 Get unread notification count
  async getUnreadCount(userId: number) {
    try {
      const count = await prisma.notification.count({
        where: {
          userId,
          isRead: false,
        },
      });

      return { success: true, unreadCount: count };
    } catch (error) {
      console.error("Error fetching unread count:", error);
      throw error;
    }
  },

  // 📄 Get single notification
  async getNotificationById(notificationId: number) {
    try {
      const notification = await prisma.notification.findUnique({
        where: { notificationId },
        include: {
          invoiceIssue: true,
          quotationIssue: true,
        },
      });

      if (!notification) {
        return { success: false, message: "Notification not found" };
      }

      return { success: true, data: notification };
    } catch (error) {
      console.error("Error fetching notification:", error);
      throw error;
    }
  },

  /* ========= UPDATE ========= */

  // ✔ Mark one notification as read
  async markAsRead(notificationId: number) {
    try {
      const notification = await prisma.notification.update({
        where: { notificationId },
        data: {
          isRead: true,
          readAt: new Date(),
        },
      });

      return { success: true, data: notification };
    } catch (error) {
      console.error("Error marking notification as read:", error);
      throw error;
    }
  },

  // ✔ Mark all notifications as read (user)
  async markAllAsRead(userId: number) {
    try {
      await prisma.notification.updateMany({
        where: {
          userId,
          isRead: false,
        },
        data: {
          isRead: true,
          readAt: new Date(),
        },
      });

      return {
        success: true,
        message: "All notifications marked as read",
      };
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
      throw error;
    }
  },

  /* ========= DELETE ========= */

  async deleteNotification(notificationId: number) {
    try {
      await prisma.notification.delete({
        where: { notificationId },
      });

      return {
        success: true,
        message: "Notification deleted successfully",
      };
    } catch (error) {
      console.error("Error deleting notification:", error);
      throw error;
    }
  },

  /* ========= FILTER ========= */

  async getNotificationsByIssueType(
    userId: number,
    issueType: "InvoiceIssue" | "QuotationIssue"
  ) {
    try {
      const notifications = await prisma.notification.findMany({
        where: {
          userId,
          issueType,
        },
        include: {
          invoiceIssue: true,
          quotationIssue: true,
        },
        orderBy: { createdAt: "desc" },
      });

      return {
        success: true,
        count: notifications.length,
        data: notifications,
      };
    } catch (error) {
      console.error("Error fetching notifications by type:", error);
      throw error;
    }
  },
};
