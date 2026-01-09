// src/components/SendQuotationModal.tsx
import { useState, useEffect, useMemo } from "react";
import { useLocation, useParams } from "react-router-dom";
import { X } from "lucide-react";
import type { QuotationPackage, SendQuotationForm } from "../api/quotations.api";
import { QuotationsAPI } from "../api/quotations.api";
import { LeadsAPI } from "../api/leads.api";

interface NormalizedLead {
  id: number;
  name: string;
  email?: string;
  phone?: string;
}

interface SendQuotationModalProps {
  package: QuotationPackage;
  onClose: () => void;
  onSend?: (formData: SendQuotationForm & { leadEmail?: string }) => void;
}
const API_BASE_URL = import.meta.env.VITE_API_URL;

const SendQuotationModal = ({
  package: pkg,
  onClose,
  onSend,
}: SendQuotationModalProps) => {
  const location = useLocation();
  const { leadId: routeLeadId } = useParams<{ leadId?: string }>();

  /* ================= ROLE DETECTION ================= */
  const isAdmin = location.pathname.startsWith("/admin");
  const isEmployee = location.pathname.startsWith("/employee");
  const isPartner = location.pathname.startsWith("/partner");

  /* ================= EFFECTIVE LEAD ID ================= */
  const effectiveLeadId =
    !isAdmin && routeLeadId ? Number(routeLeadId) : undefined;

  /* ================= STATE ================= */
  const [formData, setFormData] = useState<SendQuotationForm>({
    leadId: effectiveLeadId ?? "",
    eventId: pkg.eventId ?? "",
    status: "Pending",
    notes: "",
  });

  const [leads, setLeads] = useState<NormalizedLead[]>([]);
  const [sending, setSending] = useState(false);
  const [showImage, setShowImage] = useState(false);

  /* ================= SELECTED LEAD ================= */
  const selectedLead = useMemo(() => {
    if (!formData.leadId) return undefined;
    return leads.find((l) => l.id === Number(formData.leadId));
  }, [leads, formData.leadId]);

  /* ================= LOAD LEADS ================= */
  useEffect(() => {
    const fetchLeads = async () => {
      // ADMIN → ALL LEADS
      if (isAdmin) {
        const res = await LeadsAPI.getLeads(1, 100, "");
        const raw = res.data?.data ?? [];

        setLeads(
          raw.map((l: any) => ({
            id: l.leadId,
            name:
              `${l.firstName ?? ""} ${l.lastName ?? ""}`.trim() ||
              `Lead #${l.leadId}`,
            email: l.email,
            phone: l.contactNumber,
          }))
        );
        return;
      }

      // EMPLOYEE / PARTNER → ROUTE LEAD ONLY
      if (effectiveLeadId) {
        const res = await LeadsAPI.getLeadById(effectiveLeadId);
        const l = res.data?.data;
        if (!l) return;

        const normalized: NormalizedLead = {
          id: l.leadId,
          name:
            `${l.firstName ?? ""} ${l.lastName ?? ""}`.trim() ||
            `Lead #${l.leadId}`,
          email: l.email,
          phone: l.contactNumber,
        };

        setLeads([normalized]);
        setFormData((p) => ({ ...p, leadId: normalized.id }));
      }
    };

    fetchLeads();
  }, [isAdmin, effectiveLeadId]);

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.leadId) return;

    try {
      setSending(true);

      await QuotationsAPI.sendQuotation(
        { ...formData, leadId: Number(formData.leadId) },
        pkg.id
      );

      onSend?.({ ...formData, leadEmail: selectedLead?.email });
      onClose();
    } finally {
      setSending(false);
    }
  };

  /* ================= UI ================= */
  return (
    <>
      <div
        className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
        onClick={onClose}
      >
        <div
          className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* HEADER */}
          <div className="flex justify-between items-center px-5 py-4 border-b">
            <div>
              <h2 className="text-lg font-semibold">Send Quotation</h2>
              <p className="text-sm text-gray-500">{pkg.serviceName}</p>
            </div>
            <button onClick={onClose}>
              <X className="w-5 h-5 text-gray-400 hover:text-black" />
            </button>
          </div>

          {/* IMAGE */}
          <div className="px-5 pt-4">
            <div
              className="border rounded-lg bg-gray-100 h-36 flex items-center justify-center cursor-pointer"
              onClick={() => pkg.imageUrl && setShowImage(true)}
            >
              {pkg.imageUrl ? (
                <img
             src={`${API_BASE_URL}${pkg.imageUrl}`}
            className="max-h-full object-contain"
              />
              ) : (
                <span className="text-4xl text-gray-400">📸</span>
              )}
            </div>
          </div>

          {/* DETAILS */}
          <div className="px-5 py-4 text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-500">Price</span>
              <span className="font-semibold text-[#6938ef]">
                ₹ {pkg.price.toLocaleString("en-IN")}
              </span>
            </div>
            {pkg.description && (
              <p className="text-xs text-gray-600">{pkg.description}</p>
            )}
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="px-5 pb-5 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Client</label>

              {/* ADMIN */}
              {isAdmin ? (
                <select
                  value={formData.leadId ? String(formData.leadId) : ""}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      leadId: Number(e.target.value),
                    }))
                  }
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  required
                >
                  <option value="">Select lead</option>
                  {leads.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} {l.phone ? `- ${l.phone}` : ""}
                    </option>
                  ))}
                </select>
              ) : (
                /* EMPLOYEE / PARTNER */
                <div className="bg-gray-50 rounded-lg p-3 text-sm">
                  <div className="font-medium">{selectedLead?.name}</div>
                  {selectedLead?.email && <div>Email: {selectedLead.email}</div>}
                  {selectedLead?.phone && <div>Phone: {selectedLead.phone}</div>}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Notes</label>
              <textarea
                rows={3}
                className="w-full border rounded-lg px-3 py-2 text-sm"
                value={formData.notes}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, notes: e.target.value }))
                }
              />
            </div>

            <div className="flex justify-end border-t pt-3">
              <button
                type="submit"
                disabled={sending}
                className="bg-[#6938ef] text-white px-6 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
              >
                {sending ? "Sending..." : "Send Quotation"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* FULL IMAGE */}
      {showImage && pkg.imageUrl && (
        <div
          className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center"
          onClick={() => setShowImage(false)}
        >
          <img
  src={`${API_BASE_URL}${pkg.imageUrl}`}
  className="max-h-full object-contain"
/>

        </div>
      )}
    </>
  );
};

export default SendQuotationModal;