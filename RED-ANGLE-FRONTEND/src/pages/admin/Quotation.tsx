import { useState, useEffect, useRef } from "react";
import {
  useNavigate,
  useSearchParams,
  useParams,
  useLocation,
} from "react-router-dom";
import { Upload, Trash2 } from "lucide-react";
import * as XLSX from "xlsx";

import Sidebar from "../../components/Sidebar/Sidebar";
import Header from "../../components/Header/Header";
import AdminCreateQuotationModal from "../../components/AdminCreateQuotationModal";
import AdminSendQuotationModal from "../../components/AdminSendQuotationModal";

import { QuotationsAPI } from "../../api/quotations.api";
import type {
  QuotationPackage,
  CreateQuotationForm,
  SendQuotationForm,
  InvoicePackage,
} from "../../api/quotations.api";

import { tokenService } from "../../Services/tokenService";

/* ================= TYPES ================= */

interface AvailableService {
  id: string;
  packageId: string;
  serviceName: string;
}

interface QuotationProps {
  role?: "admin" | "employee" | "partner";
  leadId?: number;
}

/* ================= COMPONENT ================= */

const Quotation: React.FC<QuotationProps> = ({ role, leadId: propLeadId }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { leadId } = useParams<{ leadId?: string }>();
  const [searchParams] = useSearchParams();

  /* ---------- USER ---------- */

  const currentUserId = tokenService.getUserId()
    ? Number(tokenService.getUserId())
    : null;

  /* ---------- ROLE ---------- */

  const pathRole =
    location.pathname.startsWith("/admin")
      ? "admin"
      : location.pathname.startsWith("/employee")
      ? "employee"
      : "partner";

  const effectiveRole = role ?? pathRole;

  const isAdmin = effectiveRole === "admin";
  const isEmployee = effectiveRole === "employee";
  const isPartner = effectiveRole === "partner";

  const effectiveLeadId =
    propLeadId ??
    (leadId ? Number(leadId) : null) ??
    (searchParams.get("leadId")
      ? Number(searchParams.get("leadId"))
      : null);

  /* ---------- STATE ---------- */

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedService, setSelectedService] = useState<string>("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [selectedPackage, setSelectedPackage] =
    useState<QuotationPackage | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [availableServices, setAvailableServices] =
    useState<AvailableService[]>([]);
  const [quotationPackages, setQuotationPackages] =
    useState<QuotationPackage[]>([]);
  const [invoicePackages, setInvoicePackages] =
    useState<InvoicePackage[]>([]);

  /* ---------- LOAD QUOTATIONS ---------- */

  useEffect(() => {
    const fetchPackages = async () => {
      const data = await QuotationsAPI.getPackages(currentPage, itemsPerPage);
      setQuotationPackages(Array.isArray(data) ? data : []);
    };
    fetchPackages();
  }, [currentPage]);

  /* ---------- LOAD SERVICES ---------- */

  useEffect(() => {
    const fetchInvoicePackages = async () => {
      const data = await QuotationsAPI.getInvoicePackages();
      setInvoicePackages(data);

      const services: AvailableService[] = data.map((p) => ({
        id: String(p.id),
        packageId: `P${p.id.toString().padStart(5, "0")}`,
        serviceName: p.packageTitle,
      }));

      setAvailableServices(services);

      if (!selectedService && services.length > 0) {
        setSelectedService(services[0].serviceName);
      }
    };
    fetchInvoicePackages();
  }, []);

  /* ---------- FILTER ---------- */

  const filteredPackages = quotationPackages.filter((pkg) => {
    if (!currentUserId) return false;

    const q = searchQuery.toLowerCase();

    const matchesSearch =
      pkg.serviceName.toLowerCase().includes(q) ||
      pkg.description?.toLowerCase().includes(q);

    const matchesService =
      !selectedService ||
      pkg.serviceName.toLowerCase() === selectedService.toLowerCase();

    const matchesOwner = pkg.createdBy === currentUserId;

    return matchesSearch && matchesService && matchesOwner;
  });

  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentPackages = filteredPackages.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  /* ---------- FILE UPLOAD ---------- */

  const handleUploadClick = () => fileInputRef.current?.click();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer);
    const rows = XLSX.utils.sheet_to_json<any>(
      workbook.Sheets[workbook.SheetNames[0]]
    );

    for (const row of rows) {
      const form: CreateQuotationForm = {
        packageId: null,
        packageName: row.packageName || row.serviceName || "",
        serviceProvided: row.serviceProvided || "",
        email: "",
        quantity: String(row.quantity ?? "1"),
        contactNumber: "",
        address: "",
        eventType: "",
        paymentTerms: String(row.paymentTerms ?? "30"),
        budget: String(row.budget ?? row.price ?? "0"),
        eventDate: "",
        assignee: "",
        description: row.description || "",
      };

      if (form.packageName) {
        await QuotationsAPI.createQuotation(form);
      }
    }

    alert("Import completed");
    e.target.value = "";
  };

  const formatPrice = (price: number) =>
    `Rs. ${price.toLocaleString("en-IN")}`;

  /* ================= UI ================= */

  return (
    <div className="fixed inset-0 bg-gray-50 flex overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />

        <main className="flex-1 overflow-y-auto p-4">
          <div className="flex justify-between mb-4">
              <div className="flex items-center gap-3">
    {/* BACK BUTTON */}
    <button
      onClick={() => navigate(-1)}
      className="px-3 py-1 rounded-md border border-gray-300 text-sm text-gray-700 hover:bg-gray-100"
    >
      ← Back
    </button>

    <h1 className="text-2xl font-bold">My Quotations</h1>
  </div>

            {(isAdmin || isEmployee || isPartner) && (
              <div className="flex gap-2">
                {isAdmin && (
                  <button onClick={handleUploadClick} className="btn-primary">
                    <Upload className="w-4 h-4" /> Upload
                  </button>
                )}
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="btn-primary"
                >
                  Create New
                </button>
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            hidden
            onChange={handleFileChange}
          />

          {/* SERVICE DROPDOWN */}
          <div className="mb-4 flex items-center gap-3">
            <label className="text-sm font-semibold">
              Available Services:
            </label>

            <select
              value={selectedService}
              onChange={(e) => {
                setSelectedService(e.target.value);
                setCurrentPage(1);
              }}
              className="border rounded px-3 py-2 text-sm w-72"
            >
              {availableServices.map((service) => (
                <option key={service.id} value={service.serviceName}>
                  {service.packageId} - {service.serviceName}
                </option>
              ))}
            </select>
          </div>

          {/* PACKAGES */}
          <div className="grid grid-cols-1 gap-6 max-w-[380px]">
            {currentPackages.map((pkg) => (
              <div
                key={pkg.id}
                className="bg-white rounded-xl shadow-md relative overflow-hidden"
              >
                {/* DELETE */}
                <button
                  onClick={async (e) => {
                    e.stopPropagation();

                    const ok = window.confirm(
                      "Are you sure you want to delete this quotation?"
                    );
                    if (!ok) return;

                    await QuotationsAPI.deleteQuotation(pkg.id);

                    setQuotationPackages((prev) =>
                      prev.filter((q) => q.id !== pkg.id)
                    );
                  if (isEmployee && effectiveLeadId) {
                      navigate(`/employee/leads/${effectiveLeadId}/overview`);
                    } else if (isPartner && effectiveLeadId) {
                      navigate(`/partner/leads/${effectiveLeadId}`);
                    } else {
                      navigate(-1); // admin fallback
                    }
                  }}
                  className="absolute top-3 right-3 z-10 bg-white/80 p-1 rounded-md text-red-600 hover:text-red-800"
                >
                  <Trash2 size={16} />
                </button>


{/* CARD CLICK */}
<div
  onClick={() => {
    setSelectedPackage(pkg);
    setShowSendModal(true);
  }}
  className="cursor-pointer"
>
  {/* IMAGE — FIXED */}
 <div className="w-[320px] bg-white rounded-xl shadow mx-auto">
  {pkg.imageUrl ? (
    <img
      src={`${import.meta.env.VITE_API_URL}${pkg.imageUrl}`}
      alt={pkg.serviceName}
      className="w-full h-auto"
    />
  ) : (
    <div className="text-5xl text-center py-10">📸</div>
  )}
</div>


  <div className="p-4">
    <h3 className="font-bold text-lg">{pkg.serviceName}</h3>
    <p className="text-sm text-gray-600 line-clamp-2">
      {pkg.description}
    </p>
    <p className="text-purple-600 font-bold mt-2">
      {formatPrice(pkg.price)}
    </p>
  </div>
</div>

              </div>
            ))}
          </div>
        </main>
      </div>

      {/* CREATE MODAL */}
      {showCreateModal && (
        <AdminCreateQuotationModal
          invoicePackages={invoicePackages}
          initialPackageId={null}
          onClose={() => setShowCreateModal(false)}
          onSave={async (form, imageFile) => {
            const imageUrl = imageFile
              ? await QuotationsAPI.uploadQuotationImage(imageFile)
              : undefined;

            const created = await QuotationsAPI.createQuotation(form, imageUrl);
            setQuotationPackages((prev) => [created, ...prev]);
            setShowCreateModal(false);
          }}
        />
      )}

      {/* SEND MODAL */}
      {showSendModal && selectedPackage && (
        <AdminSendQuotationModal
          package={selectedPackage}
          onClose={() => setShowSendModal(false)}
          onSend={async (form: SendQuotationForm) => {
            await QuotationsAPI.sendQuotation(
              {
                ...form,
                leadId: effectiveLeadId ?? form.leadId,
              },
              selectedPackage.id
            );

            alert("Quotation sent");
            setShowSendModal(false);

            if (isEmployee && effectiveLeadId) {
              navigate(`/employee/leads/${effectiveLeadId}/overview`);
            }

            if (isPartner && effectiveLeadId) {
              navigate(`/partner/leads/${effectiveLeadId}`);
            }
          }}
        />
      )}
    </div>
  );
};

export default Quotation;
