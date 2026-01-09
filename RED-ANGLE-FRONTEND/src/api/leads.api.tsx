// src/api/leads.api.tsx
import { api } from "./axios";

export interface Lead {
  id: number;
  name: string;
  email?: string;
  phone?: string;
}

export const LeadsAPI = {
  getLeads: (page = 1, limit = 10, search = "") =>
    api.get("/leads", {
      params: { page, limit, search },
    }),

  getAllLeads: (search = "") =>
    api.get("/leads/all", {
      params: { search },
    }),

  getLeadById: (leadId: number) => api.get(`/leads/${leadId}`),

  createLead: (data: any) => api.post("/leads", data),

  updateLead: (leadId: number, data: any) =>
    api.put(`/leads/${leadId}`, data),

  deleteLead: (leadId: number) => api.delete(`/leads/${leadId}`),

  assignEmployee: (data: any) => api.post("/leads/assign-employee", data),

  getEmployeeLeads: (employeeId: number) =>
    api.get(`/leads/employee/${employeeId}`),

  updateAssignEmployee: (leadId: number, employeeId: number) =>
    api.put("/leads/update-assign-employee", {
      leadId,
      employeeId,
    }),

  getPartnerAssignedLeads: () =>
  api.get("/leads/partner/assigned-leads"),


  bulkCreate: (leads: any[]) => api.post("/leads/bulk", { leads }),
};
