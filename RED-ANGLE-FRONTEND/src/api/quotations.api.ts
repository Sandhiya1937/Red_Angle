// src/api/quotations.api.ts
import api from "../api/api";

export interface QuotationPackage {
  id: number;
  leadId?: number;
  eventId?: number;
  serviceName: string;
  description?: string;
  price: number;
  serviceProvided?: string;
  quantity?: number;
  comboId?: number;
  terms?: number;
  imageUrl?: string;
  createdBy: number;   // ✅ FIXED (camelCase)
}


export interface CreateQuotationForm {
  packageId: number | null;      // selected invoice package id (frontend only)
  packageName: string;           // invoice package title -> maps to serviceName
  serviceProvided: string;
  email: string;
  quantity: string;
  contactNumber: string;
  address: string;
  eventType: string;
  paymentTerms: string;
  budget: string;
  eventDate: string;
  assignee: string;
  description: string;
}

export interface SendQuotationForm {
  leadId: number | "";
  eventId: number | "";
  status: "Pending" | "Approved" | "Rejected";
  notes: string;
}

// /api/invoices/packages response
export interface InvoicePackage {
  id: number;
  packageTitle: string;
  packageType: string;
  price: string;
}

export const QuotationsAPI = {
  // GET /api/quotations?page=&limit=&combo=
  async getPackages(page: number, limit: number, comboId?: number) {
    const res = await api.get("/quotations", {
      params: {
        page,
        limit,
        combo: comboId,
      },
    });

    console.log("GET /quotations response", res.data);

    const raw = res.data?.data ?? res.data ?? [];
    const list = Array.isArray(raw) ? raw : [];

    return list as QuotationPackage[];
  },

  // GET /api/invoices/packages
  async getInvoicePackages() {
    const res = await api.get("/invoices/packages");
    console.log("GET /invoices/packages response", res.data);
    const raw = res.data?.data ?? res.data ?? [];
    const list = Array.isArray(raw) ? raw : [];
    return list as InvoicePackage[];
  },

  // POST /api/quotations
  async createQuotation(form: CreateQuotationForm, imageUrl?: string) {
    const payload = {
      // match backend Postman example (no packageId field)[file:245]
      serviceName: form.packageName,
      serviceProvided: form.serviceProvided,
      quantity: form.quantity ? Number(form.quantity) : 1,
      comboId: 1, // or whatever default you use
      terms: form.paymentTerms ? Number(form.paymentTerms) : 30,
      description: form.description || "",
      price: form.budget ? Number(form.budget) : 0,
      imageUrl,
    };

    console.log("Create quotation payload", payload);

    const res = await api.post("/quotations", payload);
    return res.data.data as QuotationPackage;
  },

  // POST /api/quotations/send
  async sendQuotation(form: SendQuotationForm, quotationId: number) {
    const payload = {
      leadId: form.leadId,
      quotationId,
      notes: form.notes,
      data: {
        notes: form.notes,
        status: form.status.toLowerCase(),
      },
    };
    const res = await api.post("/quotations/send", payload);
    return res.data.data;
  },

  // POST /api/quotations/upload-image
async uploadQuotationImage(file: File) {
  const formData = new FormData();
  formData.append("image", file);

  const res = await api.post(
    "/quotations/upload-image",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return res.data.data.imageUrl as string;
},

// DELETE /api/quotations/:quotationId
async deleteQuotation(quotationId: number) {
  const res = await api.delete(`/quotations/${quotationId}`);
  return res.data.data;
}


};