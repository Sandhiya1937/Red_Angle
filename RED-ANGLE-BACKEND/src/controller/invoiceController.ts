import { Request, Response } from "express";
import invoiceService from "../services/invoiceService";
import prisma from "../config/prisma";
import {
  createEmailTemplate,
  createAdminInvoiceEmailContent,
} from "../util/emailTemplates";
import { sendEmail } from "../util/emailService";
import { ENV } from "../config/env";

class InvoiceController {
  async create(req: any, res: Response) {
    try {
      const userId = req.admin?.id || req.partner?.id || req.employee?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized - User ID not found",
        });
      }

      const result = await invoiceService.createInvoice(
        req.body,
        parseInt(userId, 10)
      );

      return res.status(201).json({
        success: true,
        message: "Invoice created successfully",
        data: result,
      });
    } catch (error: any) {
      console.error("Error in create invoice", error);
      return res.status(400).json({
        success: false,
        message: error.message || "Failed to create invoice",
      });
    }
  }

  async getAll(req: Request, res: Response) {
    try {
      const page = parseInt(String(req.query.page || "1"), 10);
      const limit = parseInt(String(req.query.limit || "10"), 10);
      const skip = (page - 1) * limit;
      const search = String(req.query.search || "");

      const result = await invoiceService.getAllInvoices(
        page,
        limit,
        skip,
        search
      );

      return res.status(200).json({
        success: true,
        message: "Invoices retrieved successfully",
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error: any) {
      console.error("Error fetching all invoices", error);
      return res.status(500).json({
        success: false,
        message: error.message || "Failed to retrieve invoices",
      });
    }
  }

  async getAllPackages(req: Request, res: Response) {
    try {
      const packages = await invoiceService.getAllPackages();
      return res.status(200).json({
        success: true,
        message: "Packages retrieved successfully",
        data: packages,
      });
    } catch (error: any) {
      console.error("Error fetching all packages", error);
      return res.status(400).json({
        success: false,
        message: error.message || "Failed to retrieve invoices",
      });
    }
  }

  async getAllIssues(req: Request, res: Response) {
    try {
      const page = parseInt(String(req.query.page || "1"), 10);
      const limit = parseInt(String(req.query.limit || "10"), 10);
      const skip = (page - 1) * limit;
      const search = String(req.query.search || "");

      const result = await invoiceService.getAllIssues(
        page,
        limit,
        skip,
        search
      );

      return res.status(200).json({
        success: true,
        message: "Invoice issues retrieved successfully",
        data: result.data,
        pending: result.pending,
        replied: result.replied,
        pagination: result.pagination,
      });
    } catch (error: any) {
      console.error("Error fetching invoice issues", error);
      return res.status(400).json({
        success: false,
        message: error.message || "Failed to retrieve invoice issues",
      });
    }
  }

  async getIssueById(req: Request, res: Response) {
    try {
      const issueId = Number(req.params.issueId);
      if (!issueId || issueId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Valid issue ID is required",
        });
      }

      const issue = await invoiceService.getIssueById(issueId);

      return res.status(200).json({
        success: true,
        message: "Issue retrieved successfully",
        data: issue,
      });
    } catch (error: any) {
      console.error("Error fetching issue by ID", error);
      return res.status(400).json({
        success: false,
        message: error.message || "Failed to retrieve issue",
      });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const invoiceId = Number(req.params.invoiceId);
      if (!invoiceId || invoiceId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Valid invoice ID is required",
        });
      }

      const invoice = await invoiceService.getInvoiceById(invoiceId);

      return res.status(200).json({
        success: true,
        message: "Invoice retrieved successfully",
        data: invoice,
      });
    } catch (error: any) {
      console.error("Error fetching invoice by ID", error);
      return res.status(400).json({
        success: false,
        message: error.message || "Failed to retrieve invoice",
      });
    }
  }

  async getInvoiceByToken(req: Request, res: Response) {
    try {
      const token = String(req.params.token || "");
      if (!token) {
        return res.status(400).json({
          success: false,
          message: "Valid invoice token is required",
        });
      }

      const invoice = await invoiceService.getInvoiceByToken(token);

      return res.status(200).json({
        success: true,
        message: "Invoice retrieved successfully",
        data: invoice,
      });
    } catch (error: any) {
      console.error("Error fetching invoice by token", error);
      return res.status(400).json({
        success: false,
        message: error.message || "Failed to retrieve invoice",
      });
    }
  }

async InvoiceApproved(req: Request, res: Response) {
  try {
    const token = req.params.token;
    const { status } = req.body;

    console.log("TOKEN:", token);
    console.log("STATUS:", status);

    const result = await invoiceService.InvoiceApproved(token, status);

    return res.status(200).json({
      success: true,
      message: "Invoice status updated successfully",
      data: result,
    });
  } catch (error: any) {
    console.error("Error in approving invoice:", error); // 👈 IMPORTANT
    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
}

async createIssueForInvoiceByToken(req: Request, res: Response) {
  try {
    const token = req.params.token;
    const { issueTitle, description } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Invoice token is required",
      });
    }

    if (!issueTitle || !description) {
      return res.status(400).json({
        success: false,
        message: "issueTitle and description are required",
      });
    }

    const invoice = await prisma.invoices.findUnique({
      where: { token },
    });

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found",
      });
    }

    const issue = await invoiceService.createissueForInvoice(
      invoice.invoiceId,
      issueTitle,
      description,
      0 // public user
    );

    return res.status(201).json({
      success: true,
      message: "Issue created successfully",
      data: issue,
    });
  } catch (error: any) {
    console.error("Error creating public invoice issue", error);
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to create invoice issue",
    });
  }
}



  // NORMAL SEND: no issue side effects
  async sendInvoiceToClient(req: Request, res: Response) {
    try {
      const token = req.params.token;
let invoiceId: number;

if (token) {
  const invoice = await prisma.invoices.findUnique({
    where: { token },
  });

  if (!invoice) {
    return res.status(404).json({
      success: false,
      message: "Invoice not found for this token",
    });
  }

  invoiceId = invoice.invoiceId;
} else {
  invoiceId = Number(req.params.invoiceId);
}

      if (!invoiceId || invoiceId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Valid invoice ID is required",
        });
      }

      const result = await invoiceService.sendInvoiceToClient(invoiceId);

      const invoiceNumber = `INV-${new Date().getFullYear()}-${String(
        invoiceId
      ).padStart(6, "0")}`;

      const emailContent = createAdminInvoiceEmailContent(
        result.clientName,
        invoiceNumber,
        result.invoice.token || "",
        result.totalPrice,
        result.invoice.billingDate,
        result.items
      );

      const htmlBody = createEmailTemplate(
        emailContent,
        `Invoice ${invoiceNumber}`
      );

      const emailSent = await sendEmail({
        to: result.clientEmail,
        subject: `Invoice ${invoiceNumber} from ${ENV.COMPANY_NAME}`,
        body: htmlBody,
        isHTML: true,
      });

      if (!emailSent) {
        return res.status(500).json({
          success: false,
          message: "Failed to send invoice email",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Invoice sent successfully to client",
        data: {
          invoiceId,
          clientEmail: result.clientEmail,
          invoiceNumber,
        },
      });
    } catch (error: any) {
      console.error("Error sending invoice to client", error);
      return res.status(500).json({
        success: false,
        message: error.message || "Failed to send invoice",
      });
    }
  }

  // NEW: SEND SPECIFICALLY FOR AN ISSUE (marks issue replied + deletes its notifications)
  async sendInvoiceForIssue(req: any, res: Response) {
    try {
      const invoiceId = Number(req.params.invoiceId);
      const issueId = req.query.issueId
        ? Number(req.query.issueId)
        : undefined;

      if (!invoiceId || invoiceId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Valid invoice ID is required",
        });
      }

      const userId = req.admin?.id || req.partner?.id || req.employee?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized - User ID not found",
        });
      }

      const result = await invoiceService.sendInvoiceToClient(invoiceId);

      const invoiceNumber = `INV-${new Date().getFullYear()}-${String(
        invoiceId
      ).padStart(6, "0")}`;

      const emailContent = createAdminInvoiceEmailContent(
        result.clientName,
        invoiceNumber,
        result.invoice.token || "",
        result.totalPrice,
        result.invoice.billingDate,
        result.items
      );

      const htmlBody = createEmailTemplate(
        emailContent,
        `Invoice ${invoiceNumber}`
      );

      const emailSent = await sendEmail({
        to: result.clientEmail,
        subject: `Invoice ${invoiceNumber} from ${ENV.COMPANY_NAME}`,
        body: htmlBody,
        isHTML: true,
      });

      if (!emailSent) {
        return res.status(500).json({
          success: false,
          message: "Failed to send invoice email",
        });
      }

      if (issueId && issueId > 0) {
        await invoiceService.resolveInvoiceIssueOnResend(
          issueId,
          parseInt(userId, 10)
        );
      }

      return res.status(200).json({
        success: true,
        message: "Invoice sent successfully to client",
        data: {
          invoiceId,
          issueId: issueId ?? null,
          clientEmail: result.clientEmail,
          invoiceNumber,
        },
      });
    } catch (error: any) {
      console.error("Error sending invoice for issue", error);
      return res.status(500).json({
        success: false,
        message: error.message || "Failed to send invoice",
      });
    }
  }

 async createIssueForInvoice(req: any, res: Response) {
  try {
    let invoiceId: number;

    /* ===============================
       CASE 1: PUBLIC (TOKEN)
       =============================== */
    if (req.params.token) {
      const invoice = await prisma.invoices.findUnique({
        where: { token: req.params.token },
      });

      if (!invoice) {
        return res.status(404).json({
          success: false,
          message: "Invoice not found for this token",
        });
      }

      invoiceId = invoice.invoiceId;
    }

    /* ===============================
       CASE 2: AUTHENTICATED (ID)
       =============================== */
    else {
      invoiceId = Number(req.params.invoiceId);

      if (!invoiceId || invoiceId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Valid invoice ID is required",
        });
      }
    }

    const { issueTitle, description } = req.body;

    if (!issueTitle || typeof issueTitle !== "string") {
      return res.status(400).json({
        success: false,
        message: "issueTitle is required",
      });
    }

    if (!description || typeof description !== "string") {
      return res.status(400).json({
        success: false,
        message: "description is required",
      });
    }

    const createdBy =
      req.admin?.id || req.partner?.id || req.employee?.id || null;

    const issue = await invoiceService.createissueForInvoice(
      invoiceId,
      issueTitle.trim(),
      description.trim(),
      createdBy ? Number(createdBy) : 0
    );

    return res.status(201).json({
      success: true,
      message: "Invoice issue created successfully",
      data: issue,
    });
  } catch (error: any) {
    console.error("Error creating invoice issue:", error);
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to create invoice issue",
    });
  }
}

  async update(req: any, res: Response) {
    try {
      const userId = req.admin?.id || req.partner?.id || req.employee?.id;
      const invoiceId = Number(req.params.invoiceId);

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized - User ID not found",
        });
      }

      if (!invoiceId || invoiceId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Valid invoice ID is required",
        });
      }

      const updatedInvoice = await invoiceService.updateInvoice(
        invoiceId,
        req.body,
        parseInt(userId, 10)
      );

      return res.status(200).json({
        success: true,
        message: "Invoice updated successfully",
        data: updatedInvoice,
      });
    } catch (error: any) {
      console.error("Error updating invoice", error);
      return res.status(400).json({
        success: false,
        message: error.message || "Failed to update invoice",
      });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const invoiceId = Number(req.params.invoiceId);
      if (!invoiceId || invoiceId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Valid invoice ID is required",
        });
      }

      const deletedInvoice = await invoiceService.deleteInvoice(invoiceId);

      return res.status(200).json({
        success: true,
        message: "Invoice deleted successfully",
        data: deletedInvoice,
      });
    } catch (error: any) {
      console.error("Error deleting invoice", error);
      return res.status(400).json({
        success: false,
        message: error.message || "Failed to delete invoice",
      });
    }
  }
}

export default new InvoiceController();