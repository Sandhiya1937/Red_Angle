// src/types/invoice.ts

export interface PackageItem {
  id: number;
  packageTitle: string;
  packageType: string;
  price: string;
}

export interface PackageInvoiceItem {
  unit: number;
  package: {
    id?: number;
    packageTitle: string;
    packageType: string;
    price: string; // backend returns string price
  };
}

export interface InvoiceDetail {
  invoiceId: number;
  billingDate: string;
  status: string;
  plan: string;
  billNo?: string;
  totalAmount?: number;
  lead?: {
    leadId: number;
    firstName: string;
    lastName: string;
    contactNumber: string;
    email?: string;
    eventType?: string;   // event name
    eventDate?: string;   // ISO date
  };
  packageInvoices?: PackageInvoiceItem[];
}

export interface InvoiceLeadRow {
  leadId: number;
  firstName: string;
  lastName: string;
  contactNumber: string;
  currentStage: string;
  leadEmployee: { employee: { firstName: string; lastName: string } }[];
  invoices: {
    invoiceId: number;
    billingDate: string;
    plan: string;
    status: string;
  }[];
}
