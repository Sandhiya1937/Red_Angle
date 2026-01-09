import { LeadStage } from "@prisma/client";
import prisma from "../config/prisma";
import { notificationService } from "./notificationService";

interface packageInvoiceData {
  packageId: number;
  status: string;
  unit: number;
}

interface CreateInvoicePayload {
  leadId: number;
  billingDate: Date | string;
  plan: string;
  status?: string;
  packages: packageInvoiceData[];
  [key: string]: any;
}

interface UpdateInvoicePayload {
  [key: string]: any;
}

class InvoiceService {
  // Create a new invoice
  async createInvoice(data: CreateInvoicePayload, userId: number) {
    try {
      if (!data || Object.keys(data).length === 0) {
        throw new Error("Invoice data is required");
      }

      if (!userId || userId <= 0) {
        throw new Error("Valid user ID is required");
      }

      if (!data.leadId || data.leadId <= 0) {
        throw new Error("Valid lead ID is required");
      }

      if (!data.billingDate) {
        throw new Error("Billing date is required");
      }

      if (!data.plan || typeof data.plan !== "string") {
        throw new Error("Plan is required and must be a string");
      }

      const result = await prisma.$transaction(async (tx) => {
        const invoice = await tx.invoices.create({
          data: {
            leadId: data.leadId,
            billingDate: new Date(data.billingDate),
            plan: data.plan || "Standard",
            status: data.status || "Pending",
            createdBy: userId,
          },
          include: {
            lead: true,
            createdByUser: true,
          },
        });

        const packageInvoiceData = data.packages || [];
        let packageInvoiceItems: any = [];

        if (packageInvoiceData.length > 0) {
          const createResult = await tx.packageInvoice.createMany({
            data: packageInvoiceData.map((pac: packageInvoiceData) => ({
              invoiceId: invoice.invoiceId,
              packageId: pac.packageId,
              status: pac.status,
              unit: pac.unit,
            })),
          });
          packageInvoiceItems = createResult.count;
        }

        return {
          invoice,
          packagesCreated: packageInvoiceItems,
        };
      });

      return result;
    } catch (error) {
      console.error("Error creating invoice:", error);
      throw error;
    }
  }

  // Retrieve all invoices with pagination and search
  async getAllInvoices(
    page: number,
    limit: number,
    skip: number,
    search: string = ""
  ) {
    try {
      const whereCondition: any = {};

      if (search) {
        whereCondition.OR = [
          { firstName: { contains: search, mode: "insensitive" } },
          { lastName: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
          { contactNumber: { contains: search, mode: "insensitive" } },
        ];
      }

      const invoices = await prisma.leadsDetail.findMany({
        where: whereCondition,
        select: {
          leadId: true,
          firstName: true,
          lastName: true,
          contactNumber: true,
          leadSource: true,
          eventType: true,
          leadEmployee: {
            select: {
              employee: {
                select: {
                  employeeId: true,
                  firstName: true,
                  lastName: true,
                  contactNumber: true,
                },
              },
            },
          },
          invoices: {
            select: {
              status: true,
              plan: true,
              billingDate: true,
              invoiceId: true,
              issues: {
                select: {
                  issueId: true,
                  issueTitle: true,
                },
              },
            },
          },
        },
        orderBy: { leadId: "desc" },
        skip,
        take: limit,
      });

      const total = await prisma.leadsDetail.count({
        where: whereCondition,
      });

      return {
        data: invoices,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      console.error("Error fetching all invoices:", error);
      throw error;
    }
  }

  // Get all packages
  async getAllPackages() {
    try {
      const packages = await prisma.packageServices.findMany({
        orderBy: { id: "desc" },
        select: {
          id: true,
          packageTitle: true,
          packageType: true,
          price: true,
        },
      });
      return packages;
    } catch (error) {
      console.error("Error fetching all packages:", error);
      throw error;
    }
  }

  // Invoice approval via public token
  async InvoiceApproved(token: string, status: string = "pending") {
    try {
      if (!token) {
        throw new Error("Valid invoice token is required");
      }

      if (!status || typeof status !== "string") {
        throw new Error("Valid status string is required");
      }

      const invoiceExists = await prisma.invoices.findUnique({
        where: { token },
        include: {
          lead: true,
        },
      });

      if (!invoiceExists) {
        throw new Error(`Invoice record with token ${token} not found`);
      }

      await prisma.leadsDetail.update({
        where: { leadId: invoiceExists.leadId },
        data: {
          currentStage:
            status === "approved" ? LeadStage.Finalised : LeadStage.Confirmation,
          status:
            status === "approved"
              ? "invoiceapproved"
              : status === "rejected"
              ? "invoicerejected"
              : "quotationapproved",
        },
      });

      const updatedinvoice = await prisma.invoices.update({
        where: { invoiceId: invoiceExists.invoiceId },
        data: {
          status: status === "approved" ? "Paid" : "rejected",
        },
      });

if (invoiceExists.createdBy) {
  await notificationService.createUserNotification({
    userId: invoiceExists.createdBy,
    issueType: "InvoiceStatus",
    title:
      status === "approved"
        ? `Invoice #${invoiceExists.invoiceId} Approved`
        : `Invoice #${invoiceExists.invoiceId} Rejected`,
    message: `Client ${
      status === "approved" ? "approved" : "rejected"
    } invoice for ${invoiceExists.lead?.firstName ?? ""} ${
      invoiceExists.lead?.lastName ?? ""
    }`.trim(),
  });
}


      return updatedinvoice;
    } catch (error) {
      console.error(`Error updating invoice with token ${token}:`, error);
      throw error;
    }
  }

  // Send invoice to client and compute totals
  async sendInvoiceToClient(invoiceId: number) {
    try {
      if (!invoiceId || invoiceId <= 0) {
        throw new Error("Valid invoice ID is required");
      }

      await prisma.invoices.update({
        data: { status: "Sent", sendAt: new Date() },
        where: { invoiceId },
      });

      const invoice = await prisma.invoices.findFirst({
        where: { invoiceId },
        include: {
          lead: true,
          packageInvoices: {
            include: {
              package: true,
            },
          },
        },
      });

      if (!invoice) {
        throw new Error("Invoice not found");
      }

      if (!invoice.lead?.email) {
        throw new Error("Client email not found");
      }

      const items = invoice.packageInvoices.map((item: any) => ({
        description: item.package?.packageTitle || "N/A",
        quantity: Number(item.unit) || 0,
        price: item.package?.price
          ? parseFloat(item.package.price.toString())
          : 0,
      }));

      const totalPrice = items.reduce(
        (acc, item) => acc + item.quantity * item.price,
        0
      );

      return {
        invoice,
        clientEmail: invoice.lead.email,
        clientName: `${invoice.lead.firstName} ${invoice.lead.lastName}`,
        totalPrice,
        items,
      };
    } catch (error) {
      console.error("Error sending invoice to client:", error);
      throw error;
    }
  }

  // Get invoice by ID
  async getInvoiceById(invoiceId: number) {
    try {
      if (!invoiceId || invoiceId <= 0) {
        throw new Error("Valid invoice ID is required");
      }

      const invoice = await prisma.invoices.findUnique({
        where: { invoiceId },
        select: {
          invoiceId: true,
          billingDate: true,
          status: true,
          lead: {
            select: {
              leadId: true,
              firstName: true,
              lastName: true,
              address: true,
              email: true,
              contactNumber: true,
              eventType: true,
              discount: true,
              paidAmount: true,
              eventDate: true,
              description: true,
            },
          },
          issues: {
            select: {
              issueId: true,
              issueTitle: true,
              description: true,
            },
          },
          packageInvoices: {
            select: {
              unit: true,
              package: {
                select: {
                  packageTitle: true,
                  packageType: true,
                  price: true,
                },
              },
            },
          },
        },
      });

      if (!invoice) {
        throw new Error("Invoice not found");
      }

      const totalPrice = invoice.packageInvoices.reduce(
        (acc: number, item: any) => {
          const unit = Number(item?.unit) || 0;
          const rawPrice = item?.package?.price;
          const priceNum =
            rawPrice && typeof rawPrice === "object" && "toString" in rawPrice
              ? parseFloat(rawPrice.toString())
              : typeof rawPrice === "string"
              ? parseFloat(rawPrice)
              : Number(rawPrice) || 0;
          return acc + unit * priceNum;
        },
        0
      );

      return {
        ...invoice,
        totalPrice,
        discount: parseInt((invoice.lead.discount as any) + "" || "0"),
        paid: parseInt((invoice.lead.paidAmount as any) + "" || "0"),
      };
    } catch (error) {
      console.error("Error fetching invoice by ID:", error);
      throw error;
    }
  }

  // Get invoice by token (public)
  async getInvoiceByToken(token: string) {
    try {
      if (!token) {
        throw new Error("Valid invoice token is required");
      }

      const invoice = await prisma.invoices.findUnique({
        where: { token },
        select: {
          invoiceId: true,
          billingDate: true,
          status: true,
          token: true,
          lead: {
            select: {
              leadId: true,
              firstName: true,
              lastName: true,
              address: true,
              email: true,
              contactNumber: true,
              eventType: true,
              discount: true,
              paidAmount: true,
              eventDate: true,
              description: true,
            },
          },
          packageInvoices: {
            select: {
              unit: true,
              package: {
                select: {
                  packageTitle: true,
                  packageType: true,
                  price: true,
                },
              },
            },
          },
        },
      });

      if (!invoice) {
        throw new Error("Invoice not found");
      }

      const totalPrice = invoice.packageInvoices.reduce(
        (acc: number, item: any) => {
          const unit = Number(item?.unit) || 0;
          const rawPrice = item?.package?.price;
          const priceNum =
            rawPrice && typeof rawPrice === "object" && "toString" in rawPrice
              ? parseFloat(rawPrice.toString())
              : typeof rawPrice === "string"
              ? parseFloat(rawPrice)
              : Number(rawPrice) || 0;
          return acc + unit * priceNum;
        },
        0
      );

      return {
        ...invoice,
        totalPrice,
        discount: parseInt((invoice.lead.discount as any) + "" || "0"),
        paid: parseInt((invoice.lead.paidAmount as any) + "" || "0"),
      };
    } catch (error) {
      console.error("Error fetching invoice by token:", error);
      throw error;
    }
  }

  // Get all invoice issues with pagination and search
  async getAllIssues(
    page: number,
    limit: number,
    skip: number,
    search: string = ""
  ) {
    try {
      const whereCondition: any = {};

      if (search) {
        whereCondition.OR = [
          { issueTitle: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ];
      }

      const invoicesIssue = await prisma.invoiceIssues.findMany({
        where: whereCondition,
        select: {
          issueId: true,
          issueTitle: true,
          description: true,
          status: true,
          invoice: {
            select: {
              lead: {
                select: {
                  firstName: true,
                  lastName: true,
                  contactNumber: true,
                  email: true,
                  eventType: true,
                  description: true,
                  address: true,
                },
              },
              invoiceId: true,
              billingDate: true,
              plan: true,
            },
          },
        },
        orderBy: { issueId: "desc" },
        skip,
        take: limit,
      });

      const total = await prisma.invoiceIssues.count({
        where: whereCondition,
      });

      const pending = await prisma.invoiceIssues.count({
        where: { status: "Open" },
      });
      const replied = await prisma.invoiceIssues.count({
        where: { status: "Replied" },
      });

      return {
        data: invoicesIssue,
        pending,
        replied,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      console.error("Error fetching invoices by lead ID:", error);
      throw error;
    }
  }

  // CREATE ISSUE FOR INVOICE (public, from client link)
  async createissueForInvoice(
    invoiceId: number,
    issueTitle: string,
    description: string,
    userId: number
  ) {
    try {
      if (!invoiceId || invoiceId <= 0) {
        throw new Error("Valid invoice ID is required");
      }

      const invoice = await prisma.invoices.findUnique({
        where: { invoiceId },
        include: {
          lead: true,
        },
      });

      if (!invoice) {
        throw new Error("Invoice not found");
      }

      const invoicesIssue = await prisma.invoiceIssues.create({
        data: {
          invoiceId,
          issueTitle,
          description,
          createdBy: userId ? parseInt(userId + "") : null,
        },
      });

      const clientName = `${invoice.lead.firstName ?? ""} ${
        invoice.lead.lastName ?? ""
      }`.trim();

      if (invoice.createdBy) {
  await notificationService.createUserNotification({
    userId: invoice.createdBy,
    issueType: "InvoiceIssue",
    invoiceIssueId: invoicesIssue.issueId,
    title: issueTitle,
    message: `Client ${clientName} raised an issue: ${description}`.trim(),
  });
}



      return invoicesIssue;
    } catch (error) {
      console.error("Error fetching invoices by lead ID:", error);
      throw error;
    }
  }

  // Get issue by ID
  async getIssueById(issueId: number) {
    try {
      if (!issueId || issueId <= 0) {
        throw new Error("Valid issue ID is required");
      }

      const issue = await prisma.invoiceIssues.findUnique({
        where: { issueId },
        select: {
          issueId: true,
          issueTitle: true,
          description: true,
          status: true,
          createdAt: true,
          createdByUser: true,
          invoice: {
            select: {
              invoiceId: true,
              billingDate: true,
              plan: true,
              status: true,
              lead: {
                select: {
                  leadId: true,
                  firstName: true,
                  lastName: true,
                  contactNumber: true,
                  email: true,
                  eventType: true,
                  description: true,
                  address: true,
                },
              },
            },
          },
        },
      });

      if (!issue) {
        throw new Error("Issue not found");
      }

      return issue;
    } catch (error) {
      console.error("Error fetching issue by ID:", error);
      throw error;
    }
  }

  // Get invoices by lead ID
  async getInvoicesByLeadId(leadId: number) {
    try {
      if (!leadId || leadId <= 0) {
        throw new Error("Valid lead ID is required");
      }

      const invoices = await prisma.invoices.findMany({
        where: { leadId },
        orderBy: { invoiceId: "desc" },
        include: {
          lead: true,
          createdByUser: true,
          updatedByUser: true,
          issues: true,
        },
      });

      return invoices;
    } catch (error) {
      console.error("Error fetching invoices by lead ID:", error);
      throw error;
    }
  }

  // Update invoice
  async updateInvoice(
    invoiceId: number,
    data: UpdateInvoicePayload,
    userId: number
  ) {
    try {
      if (!invoiceId || invoiceId <= 0) {
        throw new Error("Valid invoice ID is required");
      }

      if (!userId || userId <= 0) {
        throw new Error("Valid user ID is required");
      }

      const { packages = [], ...invoiceData } = data || {};

      const updatedInvoice = await prisma.$transaction(async (tx) => {
        const existingInvoice = await tx.invoices.findUnique({
          where: { invoiceId },
        });

        if (!existingInvoice) {
          throw new Error("Invoice not found");
        }

        const updateData: any = {
          ...invoiceData,
          updatedBy: parseInt(userId + ""),
          updatedAt: new Date(),
        };

        if (invoiceData.billingDate) {
          updateData.billingDate = new Date(invoiceData.billingDate);
        }

        await tx.invoices.update({
          where: { invoiceId },
          data: updateData,
        });

        if (Array.isArray(packages)) {
          await tx.packageInvoice.deleteMany({ where: { invoiceId } });

          if (packages.length > 0) {
            await tx.packageInvoice.createMany({
              data: packages.map((pac: packageInvoiceData) => ({
                invoiceId,
                packageId: pac.packageId,
                status: pac.status,
                unit: pac.unit,
              })),
            });
          }
        }

        return tx.invoices.findUnique({
          where: { invoiceId },
          include: {
            lead: true,
            createdByUser: true,
            updatedByUser: true,
            packageInvoices: {
              include: {
                package: true,
              },
            },
          },
        });
      });

      return updatedInvoice;
    } catch (error) {
      console.error("Error updating invoice:", error);
      throw error;
    }
  }

  // Update invoice status
  async updateInvoiceStatus(invoiceId: number, status: string, userId: number) {
    try {
      if (!invoiceId || invoiceId <= 0) {
        throw new Error("Valid invoice ID is required");
      }

      if (!status || typeof status !== "string") {
        throw new Error("Valid status is required");
      }

      if (!userId || userId <= 0) {
        throw new Error("Valid user ID is required");
      }

      const validStatuses = ["Pending", "Sent", "Paid", "Overdue", "Cancelled"];
      if (!validStatuses.includes(status)) {
        throw new Error(
          `Invalid status. Allowed values: ${validStatuses.join(", ")}`
        );
      }

      const updatedInvoice = await prisma.invoices.update({
        where: { invoiceId },
        data: {
          status,
          updatedBy: userId,
          updatedAt: new Date(),
        },
        include: {
          lead: true,
          createdByUser: true,
          updatedByUser: true,
        },
      });

      return updatedInvoice;
    } catch (error) {
      console.error("Error updating invoice status:", error);
      throw error;
    }
  }

  // Delete invoice
  async deleteInvoice(invoiceId: number) {
    try {
      if (!invoiceId || invoiceId <= 0) {
        throw new Error("Valid invoice ID is required");
      }

      const deletedInvoice = await prisma.invoices.delete({
        where: { invoiceId },
        include: {
          lead: true,
        },
      });

      return deletedInvoice;
    } catch (error) {
      console.error("Error deleting invoice:", error);
      throw error;
    }
  }

  // Statistics
  async getInvoiceStatistics() {
    try {
      const totalInvoices = await prisma.invoices.count();
      const pendingInvoices = await prisma.invoices.count({
        where: { status: "Pending" },
      });
      const paidInvoices = await prisma.invoices.count({
        where: { status: "Paid" },
      });

      return {
        total: totalInvoices,
        pending: pendingInvoices,
        paid: paidInvoices,
      };
    } catch (error) {
      console.error("Error fetching invoice statistics:", error);
      throw error;
    }
  }

  // Admin invoice report
  async getAdminInvoiceReport() {
    const invoices = await prisma.invoices.findMany({
      select: {
        invoiceId: true,
        billingDate: true,
        status: true,
        lead: {
          select: {
            leadId: true,
            firstName: true,
            lastName: true,
            contactNumber: true,
            leadEmployee: {
              select: {
                employee: {
                  select: {
                    employeeId: true,
                    firstName: true,
                  },
                },
              },
            },
            events: {
              select: {
                payments: {
                  select: {
                    paymentId: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    let totalInvoices = invoices.length;
    let completedInvoices = 0;
    let pendingInvoices = 0;

    const report = invoices.map((inv) => {
      const hasPayment =
        inv.lead?.events?.some((e) => e.payments.length > 0) ?? false;
      if (hasPayment) completedInvoices++;
      else pendingInvoices++;

      return {
        leadId: inv.lead?.leadId ?? null,
        leadName: `${inv.lead?.firstName ?? ""} ${
          inv.lead?.lastName ?? ""
        }`.trim(),
        contact: inv.lead?.contactNumber ?? null,
        invoiceId: inv.invoiceId,
        billingDate: inv.billingDate,
        employeeAssigned:
          inv.lead?.leadEmployee?.length > 0
            ? inv.lead.leadEmployee.map((le) => ({
                employeeId: le.employee?.employeeId ?? null,
                employeeName: le.employee?.firstName ?? "Unknown",
              }))
            : [{ employeeId: null, employeeName: "Not Assigned" }],
        status: inv.status,
      };
    });

    return {
      totalInvoices,
      completedInvoices,
      pendingInvoices,
      invoices: report,
    };
  }

  // NEW: resolve an invoice issue when admin edits & resends
  async resolveInvoiceIssueOnResend(issueId: number, userId: number) {
    try {
      if (!issueId || issueId <= 0) {
        throw new Error("Valid issue ID is required");
      }
      if (!userId || userId <= 0) {
        throw new Error("Valid user ID is required");
      }

      await prisma.invoiceIssues.update({
        where: { issueId },
        data: {
          status: "Replied",
        },
      });

      await prisma.notification.deleteMany({
        where: { invoiceIssueId: issueId },
      });

      return { success: true };
    } catch (error) {
      console.error("Error resolving invoice issue on resend:", error);
      throw error;
    }
  }
}

export default new InvoiceService();