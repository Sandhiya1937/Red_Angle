// src/pages/admin/Invoice.tsx
import React, { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";

import Sidebar from "../../components/Sidebar/Sidebar";
import Header from "../../components/Header/Header";
import InvoicePreviewModal from "../../components/InvoicePreviewModal";
import CreateInvoiceModal, {
  type CreatedItem,
  type PackageOption,
} from "../../components/CreateInvoiceModal";

import invoiceService from "../../Services/invoiceService";
import api from "../../Services/apiClient";
import type {
  InvoiceLeadRow,
  PackageItem,
  InvoiceDetail,
} from "../../types/invoice";

interface LeadRow {
  leadId: number;
  firstName: string;
  lastName: string;
  contactNumber: string;
  currentStage: string;
  leadEmployee: {
    employee: {
      firstName: string;
      lastName: string;
    };
  }[];
}

interface InvoiceRow {
  leadId: number;
  name: string;
  contact: string;
  invoiceId: number | null;
  billingDate: string;
  assigned: string;
  plan: string;
  status: string;
  items?: CreatedItem[];
}

const Invoice: React.FC = () => {
  const [rows, setRows] = useState<InvoiceRow[]>([]);
  const [packages, setPackages] = useState<PackageOption[]>([]);
  const [page, setPage] = useState(1);
  const [paginationTotal, setPaginationTotal] = useState(0);
  const [paginationLimit, setPaginationLimit] = useState(10);
  const [loading, setLoading] = useState(false);

  const [previewInvoice, setPreviewInvoice] = useState<any | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const [createForLeadId, setCreateForLeadId] = useState<number | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createInitialItems, setCreateInitialItems] = useState<
    CreatedItem[] | undefined
  >(undefined);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPlan, setFilterPlan] = useState<string>("all");

  const [searchParams] = useSearchParams();
  const invoiceIdFromQuery = searchParams.get("invoiceId");

  // LOAD CONFIRMATION + FINALIZED LEADS + INVOICES + PACKAGES
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        // 1) Leads (current_stage Confirmation or Finalized in lead_details)
        const leadsRes = await api.get("/leads", {
          params: { page, limit: 10, search: "" },
        });
        const leadsPayload = leadsRes.data;
        const allLeads: LeadRow[] = leadsPayload.data ?? [];
        setPaginationTotal(
          leadsPayload.pagination?.total ?? allLeads.length ?? 0
        );
        setPaginationLimit(leadsPayload.pagination?.limit ?? 10);

        // include both confirmation and finalized
        const confirmationOrFinalizedLeads = allLeads.filter((l) => {
          const stage = l.currentStage?.toLowerCase() ?? "";
          return stage === "confirmation" || stage === "finalised";
        });

        // 2) Invoices list (latest per lead)
        const invoiceRes = await invoiceService.getInvoices({
          page: 1,
          limit: 100,
        });
        const invoicePayload = invoiceRes.data;
        const invoiceLeads: InvoiceLeadRow[] =
          invoicePayload.data ?? invoicePayload ?? [];

        const latestInvoiceByLead = new Map<
          number,
          InvoiceLeadRow["invoices"][0]
        >();
        for (const invLead of invoiceLeads) {
          if (!invLead.invoices || invLead.invoices.length === 0) continue;
          const sorted = [...invLead.invoices].sort(
            (a, b) =>
              new Date(b.billingDate).getTime() -
              new Date(a.billingDate).getTime()
          );
          latestInvoiceByLead.set(invLead.leadId, sorted[0]);
        }

        const mapped: InvoiceRow[] = confirmationOrFinalizedLeads.map((row) => {
          const firstInvoice = latestInvoiceByLead.get(row.leadId) ?? null;
          const emp = row.leadEmployee[0]?.employee ?? null;

          return {
            leadId: row.leadId,
            name:
              `${row.firstName ?? ""} ${row.lastName ?? ""}`.trim() || "-",
            contact: row.contactNumber ?? "-",
            invoiceId: firstInvoice ? firstInvoice.invoiceId : null,
            billingDate: firstInvoice
              ? new Date(firstInvoice.billingDate).toLocaleDateString()
              : "-",
            assigned: emp
              ? `${emp.firstName} ${emp.lastName}`.trim()
              : "Not Assigned",
            plan: firstInvoice?.plan ?? "-",
            status: firstInvoice?.status ?? "Pending",
            items: undefined,
          };
        });

        setRows(mapped);

        // 3) Packages
        const packageRes = await invoiceService.getPackages();
        const payload = packageRes.data;
        const rawPackages: PackageItem[] = Array.isArray(payload.data)
          ? (payload.data as PackageItem[])
          : [];
        const normalized: PackageOption[] = rawPackages.map((p) => ({
          id: p.id,
          packageTitle: p.packageTitle,
        }));
        setPackages(normalized);
      } catch (e) {
        console.error("Error loading invoices", e);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [page]);

  // open preview if invoiceId in query
  useEffect(() => {
    if (!invoiceIdFromQuery) return;
    handleViewByInvoiceId(Number(invoiceIdFromQuery));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invoiceIdFromQuery, rows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const finalisedSet = new Set(["Sent", "Approved", "Done", "Paid"]);

    return rows.filter((r) => {
      // status filter, including "finalised" virtual option
      if (filterStatus === "finalised") {
        if (!finalisedSet.has(r.status)) return false;
      } else if (filterStatus !== "all" && r.status !== filterStatus) {
        return false;
      }

      if (filterPlan !== "all" && r.plan !== filterPlan) return false;
      if (!q) return true;

      return (
        r.leadId.toString().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.contact.toLowerCase().includes(q) ||
        (r.invoiceId && r.invoiceId.toString().includes(q))
      );
    });
  }, [rows, searchQuery, filterStatus, filterPlan]);

  const plans = Array.from(
    new Set(rows.map((r) => r.plan).filter((p) => p && p !== "-"))
  );
  const statuses = Array.from(new Set(rows.map((r) => r.status)));

  // VIEW BY INVOICE ID
  const handleViewByInvoiceId = async (invoiceId: number) => {
    try {
      const res = await invoiceService.getInvoiceById(invoiceId);
      const detail: InvoiceDetail = res.data?.data ?? res.data;
      const lead: any = detail.lead ?? {};
      const leadId = lead.leadId ?? 0;
      const firstName = lead.firstName ?? "";
      const lastName = lead.lastName ?? "";
      const contactNumber = lead.contactNumber ?? "-";

      const items: CreatedItem[] =
        detail.packageInvoices?.map((pi) => ({
          id: String(pi.package.id ?? ""),
          description: pi.package.packageTitle,
          qty: pi.unit,
        })) ?? [];

      const computedTotal =
        detail.packageInvoices?.reduce((sum, pi) => {
          const priceNum = Number(pi.package.price ?? 0);
          return sum + priceNum * pi.unit;
        }, 0) ?? 0;

      const totalAmount = (detail as any).totalPrice ?? computedTotal;

      setPreviewInvoice({
        id: String(leadId),
        name: `${firstName} ${lastName}`.trim(),
        contact: contactNumber,
        invoiceId: detail.invoiceId,
        billingDate: new Date(detail.billingDate).toLocaleDateString(),
        assigned: "",
        plan: detail.plan,
        status: detail.status,
        billNo: detail.billNo,
        totalAmount,
        items,
        eventName: lead.eventType,
        eventDate: lead.eventDate
          ? new Date(lead.eventDate).toLocaleDateString()
          : undefined,
        location: lead.address,
        description: lead.description,
      } as any);

      setIsPreviewOpen(true);
    } catch (e) {
      console.error("Error loading invoice detail", e);
    }
  };

  const handleView = (r: InvoiceRow) => {
    if (r.invoiceId) {
      handleViewByInvoiceId(r.invoiceId);
    }
  };

  // CREATE / UPDATE INVOICE
  const handleOpenCreate = async (leadId: number) => {
    const row = rows.find((r) => r.leadId === leadId);
    if (!row) return;

    setCreateForLeadId(leadId);

    if (row.invoiceId) {
      // load existing invoice items for edit
      try {
        const res = await invoiceService.getInvoiceById(row.invoiceId);
        const detail: InvoiceDetail = res.data?.data ?? res.data;
        const existingItems: CreatedItem[] =
          detail.packageInvoices?.map((pi) => ({
            id: String(pi.package.id ?? ""),
            description: pi.package.packageTitle,
            qty: pi.unit,
          })) ?? [];
        setCreateInitialItems(existingItems);
      } catch (e) {
        console.error("Error loading invoice for edit", e);
        setCreateInitialItems(row.items ?? []);
      }
    } else {
      setCreateInitialItems(row.items ?? []);
    }

    setIsCreateOpen(true);
  };

  const handleCreateSubmit = async (items: CreatedItem[]) => {
    if (!createForLeadId) return;

    const row = rows.find((r) => r.leadId === createForLeadId);
    const hasExistingInvoice = !!row?.invoiceId;

    try {
      const payload = {
        leadId: createForLeadId,
        billingDate: new Date().toISOString(),
        plan: "Standard",
        status: hasExistingInvoice ? row!.status : "Pending",
        packages: items.map((it) => ({
          packageId: Number(it.id),
          status: "Active",
          unit: it.qty,
        })),
      };

      let apiRes;
      if (!hasExistingInvoice) {
        apiRes = await invoiceService.createInvoice(payload);
      } else {
        apiRes = await invoiceService.updateInvoice(
          row!.invoiceId as number,
          payload
        );
      }

      const raw = apiRes.data?.data ?? apiRes.data;
      const updatedInvoice: InvoiceDetail = raw?.invoice ?? raw;

      if (!updatedInvoice) {
        console.error("Invoice create/update returned no invoice", apiRes.data);
        return;
      }

      const invoiceId = updatedInvoice.invoiceId;

      // update table row
      setRows((prev) =>
        prev.map((r) =>
          r.leadId === createForLeadId
            ? {
                ...r,
                invoiceId,
                billingDate: new Date(
                  updatedInvoice.billingDate
                ).toLocaleDateString(),
                plan: updatedInvoice.plan ?? r.plan,
                status: updatedInvoice.status ?? r.status ?? "Inprogress",
                items,
              }
            : r
        )
      );

      // refresh preview from backend if we have id
      if (invoiceId) {
        await handleViewByInvoiceId(invoiceId);
      }
    } catch (e) {
      console.error("Error creating/updating invoice", e);
    } finally {
      setCreateForLeadId(null);
      setCreateInitialItems(undefined);
      setIsCreateOpen(false);
    }
  };

  const handleEditFromPreview = (invoiceId: string) => {
    const row = rows.find((r) => r.invoiceId?.toString() === invoiceId);
    if (!row) return;

    setIsPreviewOpen(false);
    handleOpenCreate(row.leadId);
  };

  // SEND INVOICE USING POST /invoices/:invoiceId/send
  const handleSendInvoice = async (invoiceId: string) => {
    try {
      const id = Number(invoiceId);
      if (!id) return;

      // 1) call backend to send email
      await invoiceService.sendInvoiceById(id);

      // 2) reload invoice detail to get new status
      const res = await invoiceService.getInvoiceById(id);
      const detail: InvoiceDetail = res.data?.data ?? res.data;

      // update table status
      setRows((prev) =>
        prev.map((r) =>
          r.invoiceId === id
            ? {
                ...r,
                status:
                  detail.status === "Sent"
                    ? "Sent"
                    : detail.status === "Approved"
                    ? "Done"
                    : detail.status ?? r.status,
              }
            : r
        )
      );

      // 3) refresh preview
      await handleViewByInvoiceId(id);
    } catch (e) {
      console.error("Error sending invoice", e);
      alert("Failed to send invoice email. Please check backend logs.");
    }
  };

  const totalPages = Math.max(
    1,
    Math.ceil(paginationTotal / paginationLimit)
  );

  return (
    <div className="h-screen flex bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-auto p-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900">Invoice</h1>

            <div className="flex items-center gap-3">
              <div className="relative">
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 w-72 text-sm"
                  placeholder="Search by id, name, contact or invoice id"
                />
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              </div>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="rounded-lg border px-3 py-2 text-sm"
              >
                <option value="all">All Status</option>
                <option value="finalised">Finalised</option>
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <select
                value={filterPlan}
                onChange={(e) => setFilterPlan(e.target.value)}
                className="rounded-lg border px-3 py-2 text-sm"
              >
                <option value="all">All Plans</option>
                {plans.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Lead Id
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Lead Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Contact Id
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Invoice Id
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Billing Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Employee Assigned
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Plan
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {!loading &&
                  filteredRows.map((r) => (
                    <tr
                      key={r.leadId}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-4 py-4 text-sm text-gray-900 font-medium">
                        LD{r.leadId}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-700">
                        {r.name}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-700">
                        {r.contact}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-700">
                        {r.invoiceId ?? "-"}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-700">
                        {r.billingDate}
                      </td>
                      <td className="px-4 py-4 text-sm">
                        <div className="flex items-center gap-2">
                          <span className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 text-xs font-semibold">
                            {r.assigned[0] ?? "N"}
                          </span>
                          <span className="text-gray-700">{r.assigned}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-700">
                        {r.plan}
                      </td>
                      <td className="px-4 py-4 text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            r.status === "Paid" || r.status === "Done"
                              ? "bg-green-100 text-green-700"
                              : r.status === "Inprogress" ||
                                r.status === "Pending"
                              ? "bg-yellow-100 text-yellow-700"
                              : r.status === "Sent" || r.status === "Approved"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-right">
                        {!r.invoiceId ? (
                          <button
                            onClick={() => handleOpenCreate(r.leadId)}
                            className="px-3 py-1 rounded-lg border border-purple-300 text-purple-700 hover:bg-purple-50 text-xs font-semibold transition-colors"
                          >
                            Create
                          </button>
                        ) : (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleView(r)}
                              className="px-3 py-1 rounded-lg border border-purple-300 text-purple-700 hover:bg-purple-50 text-xs font-semibold transition-colors"
                            >
                              View
                            </button>
                            <button
                              onClick={() => handleOpenCreate(r.leadId)}
                              className="px-3 py-1 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs font-semibold transition-colors"
                            >
                              Update
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="flex items-center justify-between px-4 py-4 bg-gray-50 border-t border-gray-200">
              <div className="text-sm text-gray-600">
                Page {page} of {totalPages} ({paginationTotal} leads)
              </div>
              <div className="flex items-center gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-2 rounded-lg hover:bg-gray-200 transition-colors text-gray-700 disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="p-2 rounded-lg hover:bg-gray-200 transition-colors text-gray-700 disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Create / Edit Modal */}
      <CreateInvoiceModal
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setCreateForLeadId(null);
          setCreateInitialItems(undefined);
        }}
        onSubmit={handleCreateSubmit}
        initialItems={createInitialItems}
        packages={packages}
      />

      {/* Preview Modal */}
      <InvoicePreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        invoice={previewInvoice as any}
        onEditInvoice={handleEditFromPreview}
        onSendInvoice={handleSendInvoice}
      />
    </div>
  );
};

export default Invoice;
