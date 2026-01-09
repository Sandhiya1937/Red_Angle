// 
// src/controller/employeeController.ts
import { Request, Response } from "express";
import employeesService from "../services/employees.service";
import { AuthenticatedRequest } from "../middleware/auth";
import { createEmployeeSchema } from "../types/employeeValidation";

class EmployeeController {
 async create(req: AuthenticatedRequest, res: Response) {
  try {
    const createdBy = Number(req.admin?.id);

    // ✅ VALIDATE HERE
    const parsed = createEmployeeSchema.parse(req.body);

    const files = req.files as {
      profileImage?: Express.Multer.File[];
      documentPdf?: Express.Multer.File[];
    };

    const payload = {
      ...parsed,
      profileImagePath: files?.profileImage?.[0]
        ? `uploads/employees/profiles/${files.profileImage[0].filename}`
        : null,

      documentPdfPath: files?.documentPdf?.[0]
        ? `uploads/employees/documents/${files.documentPdf[0].filename}`
        : null,
    };

    const employee = await employeesService.createEmployee(
      payload,
      createdBy
    );

    return res.status(201).json({ success: true, employee });
  } catch (err: any) {
    return res.status(400).json({
      success: false,
      message: "Validation error",
      errors: err?.errors || err.message,
    });
  }
}
  async createLeave(req:AuthenticatedRequest, res: Response) {
    try {
      const createdBy = Number(req.employee?.id);
      const EmployeeLeaves = await employeesService.EmployeeLeaves(
        req.body,
        createdBy
      );
      return res
        .status(201)
        .json({ success: true, EmployeeLeaves });
    } catch (err: any) {
      return res
        .status(500)
        .json({ success: false, message: err.message });
    }
  }

  async leaveApproval(req: AuthenticatedRequest, res: Response) {
    try {
      const EmployeeLeavesApproval =
        await employeesService.EmployeeLeavesApprove(
          Number(req.params.id),
          req.body.status
        );
      return res
        .status(201)
        .json({ success: true, EmployeeLeavesApproval });
    } catch (err: any) {
      return res
        .status(500)
        .json({ success: false, message: err.message });
    }
  }

  async getAll(req: Request, res: Response) {
    try {
      const page = Number(req.query.page || 0);
      const limit = Number(req.query.limit || 10);
      const skip = page * limit;
      const search = (req.query.search as string) || "";
      const employees = await employeesService.getAllEmployees(
        limit,
        skip,
        search
      );
      res.json({ success: true, employees });
    } catch (err: any) {
      res
        .status(500)
        .json({ success: false, message: err.message });
    }
  }

  async getEmployeeLeavesById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (!id) {
        return res.status(400).json({
          success: false,
          message: "id is not present",
        });
      }
      const employees =
        await employeesService.getEmployeeLeavesById(id);
      res.json({ success: true, employees });
    } catch (err: any) {
      res
        .status(500)
        .json({ success: false, message: err.message });
    }
  }

async getEmployeeLeaves(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    const page = Number(req.query.page || 0);
    const limit = Number(req.query.limit || 10);
    const skip = page * limit;
    const search = (req.query.search as string) || "";

    let role: "admin" | "employee" | "partner" = "employee";
    let employeeId: number | null = null;

    if ("admin" in req && req.admin) {
      role = "admin";
    } 
    else if ("employee" in req && req.employee) {
      role = "employee";

      // ✅ THIS IS THE FIX
      employeeId = await employeesService.getEmployeeIdByUserId(
        Number(req.employee.id)
      );
    }

    const leaves = await employeesService.getEmployeeLeaves(
      role,
      employeeId,
      limit,
      skip,
      search
    );

    return res.json({ success: true, leaves });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
}

  async getById(req: Request, res: Response) {
    try {
      const employeeId = Number(req.params.id);
      const employee = await employeesService.getEmployeeById(
        employeeId
      );
      res.json({ success: true, employee });
    } catch (err: any) {
      res
        .status(500)
        .json({ success: false, message: err.message });
    }
  }

  async getProfile(req:AuthenticatedRequest, res: Response) {
    try {
      // Only allow partner tokens
      if (!("partner" in req && (req as any).partner)) {
        return res.status(403).json({
          success: false,
          message: "Only partners can access this profile",
        });
      }

      const partnerId = Number((req as any).partner.id);

      if (!partnerId) {
        return res.status(400).json({
          success: false,
          message: "Partner ID missing in token",
        });
      }

      // Fetch profile by userId (partnerId)
      const profile =
        await employeesService.getEmployeeProfileByUserId(
          partnerId
        );

      if (!profile) {
        return res.status(404).json({
          success: false,
          message: "Profile not found",
        });
      }

      return res.status(200).json({
        success: true,
        profile,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  }

  // NEW: employee self-profile for EmployeeDetails page
  async getSelf(req:AuthenticatedRequest, res: Response) {
    try {
      const userId = Number(req.employee?.id);

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: "User ID missing in token",
        });
      }

      const profile =
        await employeesService.getEmployeeProfileByUserId(userId);

      if (!profile) {
        return res.status(404).json({
          success: false,
          message: "Profile not found",
        });
      }

      return res.status(200).json({
        success: true,
        profile,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  }

  

  async update(req: Request, res: Response) {
    try {
      const employeeId = Number(req.params.id);
      const updated = await employeesService.updateEmployee(
        employeeId,
        req.body
      );
      res.json({ success: true, updated });
    } catch (err: any) {
      res
        .status(500)
        .json({ success: false, message: err.message });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const employeeId = Number(req.params.id);
      const deleted = await employeesService.deleteEmployee(
        employeeId
      );
      res.json({ success: true, deleted });
    } catch (err: any) {
      res
        .status(500)
        .json({ success: false, message: err.message });
    }
  }

  async getDailyReport(req: Request, res: Response) {
    try {
      const date = req.query.date
        ? new Date(String(req.query.date))
        : new Date();
      const report = await employeesService.getDailyReport(date);
      res.json({ success: true, report });
    } catch (err: any) {
      res
        .status(500)
        .json({ success: false, message: err.message });
    }
  }

  async getMonthlyApprovedLeaveCount(
    req: AuthenticatedRequest,
    res: Response
  ) {
    try {
      const userId = Number(req.employee?.id); // USER ID from JWT
      const year = Number(req.query.year);
      const month = Number(req.query.month);

      if (!userId || !year || !month) {
        return res.status(400).json({
          success: false,
          message: "year and month are required",
        });
      }

      const result =  
        await employeesService.getMonthlyApprovedLeaveCount(
          userId,
          year,
          month
        );

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  }

  async getAnnualLeaveSummary(
    req: AuthenticatedRequest,
    res: Response
  ) {
    try {
      const employeeId = Number(req.employee?.id);
      const year = Number(req.query.year);

      if (!employeeId || !year) {
        return res.status(400).json({
          success: false,
          message:
            "Employee ID (from token) and year are required",
        });
      }

      const data =
        await employeesService.getAnnualLeaveSummary(
          employeeId,
          year
        );

      return res.status(200).json({
        success: true,
        data,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  }
}

export default new EmployeeController();