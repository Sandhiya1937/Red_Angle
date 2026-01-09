import { Router } from "express";
import { AdminController } from "../controller/adminController";
import employeeController from "../controller/employeeController";
import { authenticateAdmin, authenticateAny } from "../middleware/auth";
import { validateBody } from "../middleware/validation";
import { createAdminSchema } from "../types/adminValidator";
import { updateEmployeeSchema } from "../types/employeeValidation";

const adminRoutes = Router();

/* ================= ADMIN ================= */

adminRoutes.post(
  "/create",
  validateBody(createAdminSchema),
  AdminController.createAdmin
);

adminRoutes.get(
  "/profile",
  authenticateAdmin,
  AdminController.getProfile
);

/* ================= EMPLOYEE (ADMIN ONLY) ================= */

adminRoutes.put(
  "/employees/:id",               // ✅ MUST be :id
  authenticateAny,
  validateBody(updateEmployeeSchema),
  employeeController.update       // ✅ correct method
);

adminRoutes.delete(
  "/employees/:id",               // ✅ MUST be :id
authenticateAny,
  employeeController.delete       // ✅ correct method
);

export default adminRoutes;
