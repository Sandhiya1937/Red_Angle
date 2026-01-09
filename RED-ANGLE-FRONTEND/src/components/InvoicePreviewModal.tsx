// src/components/InvoicePreviewModal.tsx
import React from "react";
import { X, Download, Printer } from "lucide-react";
import html2pdf from "html2pdf.js";
import type { CreatedItem } from "./CreateInvoiceModal";

export interface PreviewInvoice {
  id?: string;
  name?: string;
  contact?: string;
  invoiceId?: string | number;
  billingDate?: string;
  assigned?: string;
  plan?: string;
  status?: string;
  items?: CreatedItem[];
  totalAmount?: number;
  eventName?: string;
  eventDate?: string;
  billNo?: string;
  location?: string;
  description?: string;
}

interface InvoicePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice?: PreviewInvoice | null;
  onEditInvoice?: (invoiceId: string) => void;
  onSendInvoice?: (invoiceId: string) => void;
}

const formatCurrency = (n: number) =>
  n.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

const InvoicePreviewModal: React.FC<InvoicePreviewModalProps> = ({
  isOpen,
  onClose,
  invoice,
  onEditInvoice,
  onSendInvoice,
}) => {
  if (!isOpen || !invoice) return null;

  const subtotal = invoice.totalAmount ?? 0;
  const discount = 0;
  const overall = subtotal - discount;
  const paid = 0;
  const balance = overall - paid;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    const element = document.getElementById("invoice-content");
    if (!element) return;

    const opt = {
      margin: 10,
      filename: `Invoice-${invoice.invoiceId || "draft"}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { orientation: "portrait", unit: "mm", format: "a4" },
    };

    (html2pdf as any)().set(opt).from(element).save();
  };

  const handleSendClick = () => {
    if (!invoice.invoiceId) return;
    onSendInvoice?.(String(invoice.invoiceId));
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-start sm:items-center justify-center z-50 p-4 overflow-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-white rounded-lg shadow-2xl w-full max-w-3xl mx-auto"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxHeight: "calc(100vh - 3.5rem)",
          overflowY: "auto",
          WebkitOverflowScrolling: "touch",
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-4 border-b sticky top-0 bg-white z-10">
          <div>
            <h2 className="text-xl font-semibold">
              Invoice #{invoice.invoiceId ?? "-"}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Printer className="w-5 h-5 text-gray-600" />
            </button>
            <button
              onClick={handleDownloadPDF}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Download className="w-5 h-5 text-gray-600" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Invoice Content */}
        <div id="invoice-content" className="p-4">
          <div className="bg-white border rounded-lg overflow-hidden">
            {/* Top area: headings */}
            <div className="p-4 border-b">
              <div className="flex items-center justify-between">
                <div className="text-xs text-gray-600">GSTIN: 33234567AS32</div>
                <div className="text-sm font-semibold">PROFORMA INVOICE</div>
                <div className="text-xs text-gray-600">
                  BILL NO: {invoice.billNo ?? invoice.invoiceId ?? "-"}
                </div>
              </div>
              <div className="flex items-center justify-center py-4">
                <div className="text-center">
                  <div className="text-lg font-bold">RED ANGLE</div>
                  <div className="text-xs text-gray-600">
                    AP 742 , G-Block , 2nd Street , 11th Main Road , Anna nagar
                    , Chennai , Tamilnadu 600040
                  </div>
                </div>
              </div>
            </div>

            {/* To / Event block */}
            <div className="p-4 border-b">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <div className="text-xs text-gray-600 font-semibold">To</div>
                  <div className="mt-2 font-medium">
                    {invoice.name ?? "Client Name"}
                  </div>
                  <div className="text-sm text-gray-600">
                    {invoice.contact ?? "client@example.com"}
                  </div>
                </div>
                <div className="col-span-2">
                  <table className="w-full text-sm">
                    <tbody>
                      <tr>
                        <td className="border p-2 font-semibold">DATE</td>
                        <td className="border p-2">
                          {invoice.eventDate ?? invoice.billingDate ?? "-"}
                        </td>
                      </tr>
                      <tr>
                        <td className="border p-2 font-semibold">
                         ----- EVENT NAME
                        </td>
                        <td className="border p-2">
                          {invoice.eventName ?? "Event"}
                        </td>
                      </tr>
                      <tr>
                        <td className="border p-2 font-semibold">
                          DESCRIPTION
                        </td>
                        <td className="border p-2">
                          {invoice.description ?? "-"}
                        </td>
                      </tr>
                      <tr>
                        <td className="border p-2 font-semibold">LOCATION</td>
                        <td className="border p-2">
                          {invoice.location ?? "-"}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Items table */}
            <div className="p-4">
              <table className="w-full table-fixed border-collapse">
                <colgroup>
                  <col style={{ width: "10%" }} />
                  <col style={{ width: "70%" }} />
                  <col style={{ width: "20%" }} />
                </colgroup>
                <thead>
                  <tr>
                    <th className="border px-2 py-3 text-sm text-left">
                      SL.NO
                    </th>
                    <th className="border px-2 py-3 text-sm text-left">
                      RED ANGLE STANDARD PACKAGE DESCRIPTION
                    </th>
                    <th className="border px-2 py-3 text-sm text-left">
                      QTY.UNIT
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items && invoice.items.length > 0 ? (
                    invoice.items.map((it, idx) => (
                      <tr key={it.id}>
                        <td className="border px-2 py-4 text-sm">
                          {String(idx + 1).padStart(2, "0")}.
                        </td>
                        <td className="border px-2 py-4 text-sm">
                          {it.description}
                        </td>
                        <td className="border px-2 py-4 text-sm text-center">
                          {it.qty}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <>
                      <tr>
                        <td className="border px-2 py-6 text-sm">01.</td>
                        <td className="border px-2 py-6 text-sm">
                          Wedding Package
                        </td>
                        <td className="border px-2 py-6 text-sm text-center">
                          1
                        </td>
                      </tr>
                      <tr>
                        <td className="border px-2 py-6 text-sm">02.</td>
                        <td className="border px-2 py-6 text-sm">
                          Candid Photography
                        </td>
                        <td className="border px-2 py-6 text-sm text-center">
                          4
                        </td>
                      </tr>
                      <tr>
                        <td className="border px-2 py-6 text-sm">03.</td>
                        <td className="border px-2 py-6 text-sm">
                          Photo frame
                        </td>
                        <td className="border px-2 py-6 text-sm text-center">
                          1
                        </td>
                      </tr>
                    </>
                  )}
                </tbody>
              </table>

              {/* Totals */}
              <div className="mt-4">
                <div className="border-t" />
                <div className="mt-2 grid grid-cols-2 gap-4">
                  <div />
                  <div className="text-sm">
                    <div className="flex justify-between border-b py-2">
                      <span>TOTAL</span>
                      <span className="font-medium">
                        {formatCurrency(subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between border-b py-2">
                      <span>DISCOUNT</span>
                      <span className="font-medium">
                        {formatCurrency(discount)}
                      </span>
                    </div>
                    <div className="flex justify-between border-b py-2">
                      <span>OVERALL BUDGET</span>
                      <span className="font-medium">
                        {formatCurrency(overall)}
                      </span>
                    </div>
                    <div className="flex justify-between border-b py-2">
                      <span>PAID</span>
                      <span className="font-medium">
                        {formatCurrency(paid)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span>BALANCE</span>
                      <span className="font-medium">
                        {formatCurrency(balance)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Instructions + signature */}
              <div className="mt-4 text-xs text-gray-600">
                <strong>IMPORTANT INSTRUCTIONS:</strong>
                <p className="mt-2">
                  Explicitly state accepted payment methods (bank transfer,
                  credit card, online portal, etc.) and include necessary
                  details (bank account/routing numbers, payment links).
                </p>
              </div>
              <div className="mt-6 text-sm">
                <div className="text-right">Signature</div>
              </div>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center justify-end gap-3 mt-4 px-4 pb-4">
          {invoice.invoiceId && onEditInvoice && (
            <button
              onClick={() => onEditInvoice(String(invoice.invoiceId))}
              className="px-4 py-2 rounded-full bg-purple-100 text-purple-700 text-sm font-medium"
            >
              Edit &amp; Recreate
            </button>
          )}
          <button
            onClick={handleSendClick}
            disabled={!invoice.invoiceId}
            className="px-4 py-2 rounded-full bg-green-100 text-green-700 text-sm font-medium disabled:opacity-50"
          >
            Send Invoice
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoicePreviewModal;
