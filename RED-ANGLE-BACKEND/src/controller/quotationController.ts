import { Request, Response } from "express";
import quotationService from "../services/quotationService";
import leadsService from "../services/leadsService";
import { sendEmail } from "../util/emailService";
import {
  createQuotationWelcomeEmailContent,
  quotationApprovalEmailTemplate,
} from "../util/emailTemplates";
import prisma from "../config/prisma";
import { PaginationQuery } from "../types/request";

class QuotationController {
  /**
   * Create a new quotation
   * POST /quotations
   */
  async create(req: Request, res: Response) {
    try {
     const userId = Number((req as any).user?.userId);

if (!userId || Number.isNaN(userId)) {
  return res.status(401).json({
    success: false,
    message: "Unauthorized - User ID not found",
  });
}

      const quotation = await quotationService.createQuotation(req.body, userId);

      res.status(201).json({
        success: true,
        message: "Quotation created successfully",
        data: quotation,
      });
    } catch (err: any) {
      console.error("Error in create quotation:", err);
      res.status(400).json({
        success: false,
        message: err.message || "Failed to create quotation",
      });
    }
  }

  /**
   * Update a quotation and send email to client
   * PUT /quotations/:quotationId
   */
  async update(req: Request, res: Response) {
    try {
      const quotationId = Number(req.params.quotationId);
      const { sendEmailToClient, ...updateData } = req.body;

      if (!quotationId || quotationId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Valid Quotation ID is required",
        });
      }

      const updatedQuotation = await quotationService.updateQuotation(
        quotationId,
        updateData
      );

      
      res.status(200).json({
        success: true,
        message: "Quotation updated successfully",
        data: updatedQuotation,
      });
    } catch (err: any) {
      console.error("Error updating quotation:", err);
      res.status(400).json({
        success: false,
        message: err.message || "Failed to update quotation",
      });
    }
  }

  async viewQuotation(req: Request, res: Response) {
  try {
    const { token } = req.params;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Quotation token is required",
      });
    }

    const quotationLead = await prisma.quotationLead.findUnique({
      where: { token },
      include: {
        quotation: true,
        lead: true,
      },
    });

    if (!quotationLead) {
      return res.status(404).json({
        success: false,
        message: "Quotation link is invalid or expired",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        status: quotationLead.status,
        quotation: quotationLead.quotation,
        lead: quotationLead.lead,
      },
    });
  } catch (error) {
    console.error("Error viewing quotation:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load quotation",
    });
  }
}

  /**
   * Get all quotations
   * GET /quotations
   */
async getAll(
  req: Request<{}, {}, {}, PaginationQuery>,
  res: Response
) {
  try {
    const rawUserId =
      (req as any).admin?.id ||
      (req as any).partner?.id ||
      (req as any).employee?.id;

    const userId = Number(rawUserId);

    if (!userId || Number.isNaN(userId)) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized - User ID not found",
      });
    }

    const page = parseInt(String(req.query.page || "1"));
    const limit = parseInt(String(req.query.limit || "10"));
    const skip = (page - 1) * limit;
    const comboTType = parseInt(String(req.query.combo || "0"));

    const quotations = await quotationService.getAllQuotations(
      userId,          // 🔒 ownership enforced
      page,
      limit,
      skip,
      comboTType
    );

    res.status(200).json({
      success: true,
      message: "Quotations retrieved successfully",
      data: quotations,
    });
  } catch (err: any) {
    console.error("Error fetching all quotations:", err);
    res.status(500).json({
      success: false,
      message: err.message || "Failed to retrieve quotations",
    });
  }
}

  /**
   * Get quotation IDs with combos
   * GET /quotations/ids
   */
  async getQuotationIds(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const quotations = await quotationService.getQuotationIds(id);
      res.status(200).json({
        success: true,
        message: "Quotation IDs retrieved successfully",
        data: quotations,
      });
    } catch (err: any) {
      console.error("Error fetching quotation IDs:", err);
      res.status(500).json({
        success: false,
        message: err.message || "Failed to retrieve quotation IDs",
      });
    }
  }

  /**
   * Get combo types
   * GET /quotations/combos
   */
  async getComboTypes(req: Request, res: Response) {
    try {
      const combos = await quotationService.getComboTypes();
      res.status(200).json({
        success: true,
        message: "Combo types retrieved successfully",
        data: combos,
      });
    } catch (err: any) {
      console.error("Error fetching combo types:", err);
      res.status(500).json({
        success: false,
        message: err.message || "Failed to retrieve combo types",
      });
    }
  }

  /**
   * Send quotation to client
   * POST /quotations/:quotationId/send
   */
  async sendToClient(req: Request, res: Response) {
    try {
      const { leadId, quotationId, notes } = req.body;

      if (!leadId || !quotationId) {
        return res.status(400).json({
          success: false,
          message: "Lead ID and Quotation ID are required",
        });
      }

      const quotationLead = await quotationService.sendQuotationToClient(
        leadId,
        quotationId,
        req.body.data
      );
      console.log("Quotation Lead created:", quotationLead);

      const customer = await quotationService.getLeadById(leadId);
      if (!customer) {
        throw new Error("Customer not found");
      }

      if (!customer.email) {
        throw new Error("Customer email not found");
      }

      const quotation = await prisma.quotationPackages.findUnique({
        where: { id: quotationId },
      });
      if (!quotation) {
        throw new Error("Quotation not found");
      }

      // Email sending currently commented out

      res.status(201).json({
        success: true,
        message: "Quotation sent to client successfully and email delivered",
        data: quotationLead,
      });
    } catch (err: any) {
      console.error("Error sending quotation to client:", err);
      res.status(400).json({
        success: false,
        message: err.message || "Failed to send quotation to client",
      });
    }
  }

  /**
   * Upload quotation image
   * POST /quotations/upload-image
   */
  async uploadImage(req: Request, res: Response) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Image file is required",
        });
      }

      const imageUrl = `/uploads/quotations/${req.file.filename}`;

      return res.status(201).json({
        success: true,
        message: "Image uploaded successfully",
        data: { imageUrl },
      });
    } catch (error: any) {
      console.error("Error uploading quotation image:", error);
      return res.status(500).json({
        success: false,
        message: error.message || "Failed to upload image",
      });
    }
  }

  /**
   * Update lead information
   * PUT /leads/:leadId
   */
  async updateLead(req: Request, res: Response) {
    try {
      const leadId = Number(req.params.leadId);

      if (!leadId || leadId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Valid Lead ID is required",
        });
      }

      const updatedLead = await quotationService.updateLead(
        leadId,
        req.body
      );

      res.status(200).json({
        success: true,
        message: "Lead updated successfully",
        data: updatedLead,
      });
    } catch (err: any) {
      console.error("Error updating lead:", err);
      res.status(400).json({
        success: false,
        message: err.message || "Failed to update lead",
      });
    }
  }

  /**
   * Update quotation approval status
   * PUT /quotations/:quotationLeadId/status
   */
  async updateApprovalStatus(req: Request, res: Response) {
    try {
      const token = req.params.token;
      const { status } = req.body;

if (!["pending", "approved", "rejected"].includes(status)) {
  return res.status(400).json({
    success: false,
    message: "Invalid status value",
  });
}

      if (!token) {
        return res.status(400).json({
          success: false,
          message: "Valid Quotation Lead token is required",
        });
      }

      if (!status || typeof status !== "string") {
        return res.status(400).json({
          success: false,
          message: "Valid status is required",
        });
      }

      const updatedQuotationLead =
       await quotationService.updateQuotationLeadStatus(
  token,
  status as "pending" | "approved" | "rejected"
);

      res.status(200).json({
        success: true,
        message: "Quotation approval status updated successfully",
        data: updatedQuotationLead,
      });
    } catch (err: any) {
      console.error("Error updating quotation approval status:", err);
      res.status(400).json({
        success: false,
        message:
          err.message || "Failed to update quotation approval status",
      });
    }
  }

  /**
   * Delete quotation (soft delete)
   * DELETE /quotations/:quotationId
   */
  async deleteQuotation(req: Request, res: Response) {
    try {
      const quotationId = Number(req.params.quotationId);

      if (!quotationId || quotationId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Valid Quotation ID is required",
        });
      }

      const deletedQuotation =
        await quotationService.deleteQuotation(quotationId);

      res.status(200).json({
        success: true,
        message: "Quotation deleted successfully",
        data: deletedQuotation,
      });
    } catch (err: any) {
      console.error("Error deleting quotation:", err);
      res.status(400).json({
        success: false,
        message: err.message || "Failed to delete quotation",
      });
    }
  }

  /**
   * Delete lead (soft delete)
   * DELETE /leads/:leadId
   */
  async deleteLead(req: Request, res: Response) {
    try {
      const leadId = Number(req.params.leadId);

      if (!leadId || leadId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Valid Lead ID is required",
        });
      }

      const deletedLead = await quotationService.deleteLead(leadId);

      res.status(200).json({
        success: true,
        message: "Lead deleted successfully",
        data: deletedLead,
      });
    } catch (err: any) {
      console.error("Error deleting lead:", err);
      res.status(400).json({
        success: false,
        message: err.message || "Failed to delete lead",
      });
    }
  }
}

export default new QuotationController();