import { Router } from "express";
import {
  authenticateAdmin,
  authenticateAny,
} from "../middleware/auth";
import { uploadQuotationImage } from "../middleware/upload";
import quotationController from "../controller/quotationController";

const quotationRoutes = Router();

/* =========================================================
   IMAGE UPLOAD — ALL ROLES
   ========================================================= */
quotationRoutes.post(
  "/upload-image",
  authenticateAny,
  uploadQuotationImage.single("image"),
  (req, res) => quotationController.uploadImage(req, res)
);

/* =========================================================
   QUOTATION CREATE / UPDATE — ALL ROLES
   ========================================================= */

// Create quotation
quotationRoutes.post(
  "/",
  authenticateAny,
  (req, res) => quotationController.create(req, res)
);

// Update quotation
quotationRoutes.put(
  "/:quotationId",
  authenticateAny,
  (req, res) => quotationController.update(req, res)
);

/* =========================================================
   READ QUOTATIONS — ALL ROLES
   ========================================================= */

   quotationRoutes.get(
  "/view/:token",
  (req, res) => quotationController.viewQuotation(req, res)
);
quotationRoutes.get(
  "/",
  authenticateAny,
  (req, res) => quotationController.getAll(req, res)
);

quotationRoutes.get(
  "/combos",
  authenticateAny,
  (req, res) => quotationController.getComboTypes(req, res)
);


/* =========================================================
   SEND QUOTATION — ALL ROLES
   ========================================================= */

quotationRoutes.post(
  "/send",
  authenticateAny,
  (req, res) => quotationController.sendToClient(req, res)
);

/* =========================================================
   ADMIN-ONLY ACTIONS
   ========================================================= */

// Delete quotation
quotationRoutes.delete(
  "/:quotationId",
  authenticateAny,
  (req, res) => quotationController.deleteQuotation(req, res)
);

quotationRoutes.put(
  "/public/:token/status",
  (req, res) => quotationController.updateApprovalStatus(req, res)
);

// Update approval status
quotationRoutes.put(
  "/:quotationLeadId/status",
  authenticateAdmin,
  (req, res) => quotationController.updateApprovalStatus(req, res)
);

// Update lead
quotationRoutes.put(
  "/leads/:leadId",
  authenticateAdmin,
  (req, res) => quotationController.updateLead(req, res)
);

// Delete lead
quotationRoutes.delete(
  "/leads/:leadId",
  authenticateAdmin,
  (req, res) => quotationController.deleteLead(req, res)
);

export default quotationRoutes;
