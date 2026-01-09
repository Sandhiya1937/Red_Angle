import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api/api";
import Sidebar from "../../components/Sidebar/Sidebar";
import DashboardHeader from "../../components/DashboardHeader/DashboardHeader";
import { exportToExcel } from "../../utils/excelExport";


type Stage = "Lead" | "Quotation" | "Confirmation" | "Finalised";

interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string;
  source: string;
  eventType: string;
  location: string;
  stage: Stage;
  createdAt: string;
}

const STAGES: Stage[] = [
  "Lead",
  "Quotation",
  "Confirmation",
  "Finalised",
];


/* ================= STAGE NORMALIZER ================= */
const normalizeStage = (stage?: string): Stage => {
  if (!stage) return "Lead";

  const value = stage.toLowerCase().trim();

  if (value === "lead" || value === "leads") return "Lead";
  if (value === "quotation") return "Quotation";
  if (value === "confirmation" || value === "booking confirmation")
    return "Confirmation";

  if (
    value === "finalised" ||
    value === "finalized" ||
    value === "finalize" ||
    value === "completed"
  ) {
    return "Finalised"; // ✅ IMPORTANT
  }

  return "Lead";
};


/* ========== BUILD EXCEL ROWS (same pattern as Earnings) ========== */
const buildLeadExcelRows = (lead: Lead) => {
  return [
    {
      "Lead ID": `LD-${String(lead.id).padStart(5, "0")}`,
      "Lead Name": lead.name,
      Email: lead.email,
      Phone: lead.phone,
      Source: lead.source,
      "Event Type": lead.eventType,
      Location: lead.location,
      "Current Stage": lead.stage,
      "Created On": new Date(lead.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    },
  ];
};

const Lead = () => {
  const { leadId } = useParams<{ leadId: string }>();
  const navigate = useNavigate();
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  /* ================= FETCH LEAD ================= */
  const fetchLead = useCallback(async () => {
    if (!leadId) return;

    try {
      const { data } = await api.get(`/leads/${leadId}`);
      const leadData = data.data;

      setLead({
      id: leadData.leadId,
      name: `${leadData.firstName} ${leadData.lastName}`,
      email: leadData.email,
      phone: leadData.contactNumber,
      source: leadData.leadSource,
      eventType: leadData.eventType,
      location: leadData.address,
      stage: normalizeStage(leadData.currentStage),
      createdAt: leadData.createdTime,
    });

    } catch (error) {
      console.error("Error fetching lead details", error);
    } finally {
      setLoading(false);
    }
  }, [leadId]);

  useEffect(() => {
    fetchLead();
  }, [fetchLead]);

    const handleStageClick = (stage: Stage) => {
  if (!leadId) return;

  switch (stage) {
    case "Lead":
      navigate(`/partner/leads/${leadId}`);
      break;

    case "Quotation":
      navigate(`/partner/leads/${leadId}/quotation`);
      break;

    case "Confirmation":
      navigate(`/partner/leads/${leadId}/confirmation`);
      break;

    case "Finalised":
      navigate(`/partner/leads/${leadId}/summary`);
      break;
  }
};

  /* ================= ACTIONS ================= */
const moveToQuotation = async () => {
  if (!leadId || lead?.stage !== "Lead") return;

  try {
    setUpdating(true);

    await api.put(`/leads/${leadId}`, {
      currentStage: "Quotation",
    });

    // ✅ THIS LINE FIXES IT
    setLead((prev) =>
      prev ? { ...prev, stage: "Quotation" } : prev
    );

  } catch (error: any) {
    console.error("Error updating lead stage", error);
    alert("Unable to move lead to quotation");
  } finally {
    setUpdating(false);
  }
};

  /* ========== DOWNLOAD HANDLER ========== */
  const handleDownload = () => {
    if (!lead) {
      alert("No lead data to download");
      return;
    }

    const rows = buildLeadExcelRows(lead);

    exportToExcel(
      rows,
      `lead_${String(lead.id).padStart(5, "0")}`,
      [
        "Lead ID",
        "Lead Name",
        "Email",
        "Phone",
        "Source",
        "Event Type",
        "Location",
        "Current Stage",
        "Created On",
      ]
    );
  };

  if (loading)
    return (
      <div className="h-screen flex bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex flex-col min-h-0">
          <DashboardHeader />
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#6938ef] mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading lead details...</p>
            </div>
          </div>
        </div>
      </div>
    );

  if (!lead)
    return (
      <div className="h-screen flex bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex flex-col min-h-0">
          <DashboardHeader />
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="text-red-500 text-4xl mb-4">❌</div>
              <p className="text-gray-600">Lead not found</p>
            </div>
          </div>
        </div>
      </div>
    );

  const firstName = lead.name.split(" ")[0] || "";
  const lastName = lead.name.split(" ").slice(1).join(" ");
  const fullName = `${firstName} ${lastName}`.trim();

  return (
    <div className="h-screen flex bg-gray-100">
      <Sidebar />

      {/* min-h-0 keeps this flex column from growing beyond the viewport so the inner overflow can scroll [web:31][web:69] */}
      <div className="flex-1 flex flex-col min-h-0">
        <DashboardHeader />

        {/* This is the only scroll container */}
        <div className="flex-1 overflow-y-auto p-10 space-y-8">
          {/* Top card */}
          <div className="bg-white rounded-2xl shadow p-6 flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 font-bold text-lg">
                {firstName.charAt(0)}
              </div>
              <div>
                <h2 className="text-xl font-semibold">{fullName}</h2>
                <p className="text-gray-500">{lead.eventType}</p>
              </div>
            </div>

            <div className="text-sm text-gray-500 text-right">
              <p>Event Date: —</p>
              <p>
                Created:{" "}
                {lead.createdAt
                  ? new Date(lead.createdAt).toLocaleTimeString()
                  : "—"}
              </p>
            </div>
          </div>

          {/* Info grid */}
          <div className="grid grid-cols-2 gap-6 bg-white rounded-2xl shadow p-6">
            <Info label="Lead ID" value={`LD - ${lead.id}`} />
            <Info label="Email" value={lead.email} />
            <Info label="Contact" value={lead.phone} />
            <Info label="Event Type" value={lead.eventType} />
            <Info label="Location" value={lead.location || "—"} />
            <Info label="Current Stage" value={lead.stage} />
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-2xl shadow p-6">
            <h3 className="font-semibold mb-6">Status Timeline</h3>

<div className="flex items-center justify-between">
  <Step
    title="Lead"
    active
    onClick={() => handleStageClick("Lead")}
  />

  <Line active={lead.stage !== "Lead"} />

  <Step
    title="Quotation"
    active={lead.stage !== "Lead"}
    onClick={() => handleStageClick("Quotation")}
  />

  <Line
    active={
      lead.stage === "Confirmation" || lead.stage === "Finalised"
    }
  />

  <Step
    title="Confirmation"
    active={
      lead.stage === "Confirmation" || lead.stage === "Finalised"
    }
    onClick={() => handleStageClick("Confirmation")}
  />

  <Line active={lead.stage === "Finalised"} />

  <Step
    title="Finalised"
    active={lead.stage === "Finalised"}
    onClick={() => handleStageClick("Finalised")}
  />
</div>
          </div>

          {/* Buttons */}
          <div className="flex justify-between items-center pb-4">
            <button
              onClick={handleDownload}
              className="px-8 py-3 rounded-xl bg-purple-600 text-white shadow"
            >
              Download
            </button>

            {lead.stage === "Finalised" ? (
              <button
                disabled
                className="px-8 py-3 rounded-xl bg-green-600 text-white opacity-80 cursor-not-allowed"
              >
                Completed
              </button>
            ) : (
              <button
                onClick={moveToQuotation}
                disabled={updating || lead.stage !== "Lead"}
                className={`px-8 py-3 rounded-xl text-white shadow ${
                  lead.stage === "Lead"
                    ? "bg-purple-600"
                    : "bg-gray-400 cursor-not-allowed"
                }`}
                title={
                  lead.stage === "Lead"
                    ? "Move lead to quotation stage"
                    : "Lead must be in 'Lead' stage"
                }
              >
                {updating ? "Updating…" : "Move to Quotation"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Lead;

/* ================= REUSABLE UI ================= */
const Info = ({ label, value }: { label: string; value: string }) => (
  <div className="border rounded-xl p-4 bg-gray-50">
    <p className="text-sm text-gray-500">{label}</p>
    <p className="font-medium">{value}</p>
  </div>
);

const Step = ({
  title,
  active,
  onClick,
}: {
  title: string;
  active?: boolean;
  onClick?: () => void;
}) => (
  <div
    onClick={onClick}
    className="flex flex-col items-center min-w-[90px] cursor-pointer"
  >
    <div
      className={`w-4 h-4 rounded-full ${
        active ? "bg-purple-600" : "bg-gray-400"
      }`}
    />
    <p className="text-sm mt-2">{title}</p>
  </div>
);

const Line = ({ active }: { active?: boolean }) => (
  <div
    className={`flex-1 h-[2px] mx-2 ${
      active ? "bg-purple-600" : "bg-gray-300"
    }`}
  />
);
