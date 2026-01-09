import { LeadStage } from "@prisma/client";
import prisma from "../config/prisma";
import { sendEmail } from "../util/emailService";
import {
  createQuotationWelcomeEmailContent,
} from "../util/emailTemplates";
import { notificationService } from "../services/notificationService";

/* ================= TYPES ================= */

interface CreateQuotationPayload {
  serviceName: string;
  serviceProvided?: string;
  quantity?: number;
  comboId?: number;
  terms?: number;
  description?: string;
  price?: number | string;
  imageUrl?: string;
  [key: string]: any;
}

interface SendQuotationPayload {
  notes?: string;
  [key: string]: any;
}

interface UpdateLeadPayload {
  [key: string]: any;
}

interface ComboTypeResponse {
  id: number;
  comboName: string;
  description: string | null;
}

/* ================= SERVICE ================= */

class QuotationService {
  /* ================= CREATE ================= */

async createQuotation(data: CreateQuotationPayload, userId: number) {
  if (!data?.serviceName) {
    throw new Error("Service name is required");
  }

  if (!userId) {
    throw new Error("Valid user ID required");
  }

  // ✅ ONLY VALIDATION NEEDED
  const user = await prisma.user.findUnique({
    where: { userId },
    select: { userId: true },
  });

  if (!user) {
    throw new Error("Authenticated user not found");
  }

  // ✅ ADMIN / EMPLOYEE / PARTNER → ALL ALLOWED
  return prisma.quotationPackages.create({
    data: {
      serviceName: data.serviceName,
      serviceProvided: data.serviceProvided,
      quantity: data.quantity ?? 1,
      comboId: data.comboId,
      terms: data.terms,
      description: data.description,
      price: Number(data.price) || 0,
      imageUrl: data.imageUrl || null,
      createdBy: userId, // 🔥 USER ID (NOT employeeId)
    },
  });
}

  /* ================= UPDATE ================= */

  async updateQuotation(
    quotationId: number,
    data: Partial<CreateQuotationPayload>
  ) {
    if (!quotationId || quotationId <= 0) {
      throw new Error("Valid quotation ID is required");
    }

    const existingQuotation = await prisma.quotationPackages.findUnique({
      where: { id: quotationId },
    });

    if (!existingQuotation || existingQuotation.isDeleted) {
      throw new Error("Quotation not found or deleted");
    }

    return prisma.quotationPackages.update({
      where: { id: quotationId },
      data: {
        ...data,
        price:
          data.price !== undefined ? Number(data.price) : undefined,
      },
    });
  }

  /* ================= GET ================= */

  async getAllQuotations(
    userId: number,
    page: number,
    limit: number,
    skip: number,
    comboTType?: number
  ) {
    if (!userId) throw new Error("Valid user ID required");

    const where: any = { createdBy: userId, isDeleted: false };
    if (comboTType) where.comboId = comboTType;

    return prisma.quotationPackages.findMany({
      where,
      orderBy: { id: "desc" },
      skip,
      take: limit,
    });
  }

  async getQuotationIds(id: number) {
    return prisma.quotationPackages.findMany({
      where: id ? { id } : {},
    });
  }

  async getComboTypes(): Promise<ComboTypeResponse[]> {
    return prisma.comboEvent.findMany({
      orderBy: { id: "asc" },
    });
  }

  async getLeadById(leadId: number) {
    return prisma.leadsDetail.findUnique({ where: { leadId } });
  }

  /* ================= SEND QUOTATION ================= */

  async sendQuotationToClient(
    leadId: number,
    quotationId: number,
    data?: SendQuotationPayload
  ) {
    const lead = await prisma.leadsDetail.findUnique({
      where: { leadId },
    });
    if (!lead || !lead.email) {
      throw new Error("Lead or email not found");
    }

    const quotation = await prisma.quotationPackages.findUnique({
      where: { id: quotationId },
    });
    if (!quotation) throw new Error("Quotation not found");

    let quotationLead = await prisma.quotationLead.findFirst({
      where: { leadId, quotationId },
    });

    if (!quotationLead) {
      quotationLead = await prisma.quotationLead.create({
        data: {
          leadId,
          quotationId,
          status: "pending",
          notes: data?.notes ?? null,
          sentAt: new Date(),
        },
      });
    }

    await prisma.leadsDetail.update({
      where: { leadId },
      data: { currentStage: LeadStage.Quotation },
    });

    const emailBody = createQuotationWelcomeEmailContent(
      lead,
      quotation,
      quotationLead.token!,
      data?.notes
    );

    await sendEmail({
      to: lead.email,
      subject: "Your Quotation from Red Angle",
      body: emailBody,
      isHTML: true,
    });

    return quotationLead;
  }

  /* ================= STATUS UPDATE + NOTIFICATION ================= */

  async updateQuotationLeadStatus(
    token: string,
    status: "pending" | "approved" | "rejected"
  ) {
    const quotationLead = await prisma.quotationLead.findUnique({
      where: { token },
    });

    if (!quotationLead) {
      throw new Error("Invalid quotation token");
    }

    if (status === "approved") {
      const openIssues = await prisma.quotationLeadIssues.count({
        where: {
          quotationLeadId: quotationLead.id,
          status: "Open",
        },
      });

      if (openIssues > 0) {
        throw new Error("Cannot approve quotation with open issues");
      }
    }

    await prisma.leadsDetail.update({
      where: { leadId: quotationLead.leadId },
      data: {
        currentStage:
          status === "approved"
            ? LeadStage.Confirmation
            : LeadStage.Quotation,
        status:
          status === "approved"
            ? "quotationapproved"
            : status === "rejected"
            ? "quotationrejected"
            : "assigned",
      },
    });

    const updatedQuotationLead =
      await prisma.quotationLead.update({
        where: { id: quotationLead.id },
        data: { status },
      });

    /* 🔔 NOTIFICATION (ONLY HERE) */
const quotation = await prisma.quotationPackages.findUnique({
  where: { id: quotationLead.quotationId },
});

    if (quotation?.createdBy) {
      const lead = await prisma.leadsDetail.findUnique({
  where: { leadId: quotationLead.leadId },
  select: {
    leadId: true,
    firstName: true,
    lastName: true,
  },
});

// 1️⃣ Find employee linked to the user who created quotation
await notificationService.createUserNotification({
  userId: quotation.createdBy,
  issueType: "QuotationStatus",
  title:
    status === "approved"
      ? "Quotation Approved"
      : "Quotation Rejected",
  message: `Quotation for lead ${lead?.firstName ?? ""} ${
    lead?.lastName ?? ""
  } (Lead #${lead?.leadId}) was ${status} by the client.`,
});

}

    return updatedQuotationLead;
  }

  /* ================= DELETE ================= */

  async updateLead(leadId: number, data: UpdateLeadPayload) {
    return prisma.leadsDetail.update({
      where: { leadId },
      data: { ...data, updatedAt: new Date() },
    });
  }

  async deleteQuotation(quotationId: number) {
    return prisma.quotationPackages.update({
      where: { id: quotationId },
      data: { isDeleted: true },
    });
  }

  async deleteLead(leadId: number) {
    return prisma.leadsDetail.update({
      where: { leadId },
      data: {
        isDeleted: true,
        isActive: false,
        updatedAt: new Date(),
      },
    });
  }
}

export default new QuotationService();
