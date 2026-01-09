import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar/Sidebar";
import Header from "../../components/Header/Header";
import apiClient from "../../Services/apiClient";

/* ================= TYPES ================= */

type Stage = "Lead" | "Quotation" | "Confirmation" | "Finalize";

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

/* ================= CONSTANTS ================= */

const STAGES: Stage[] = ["Lead", "Quotation", "Confirmation", "Finalize"];

const normalizeStage = (stage?: string): Stage => {
  if (!stage) return "Lead";
  const value = stage.toLowerCase().trim();

  if (value === "lead" || value === "leads") return "Lead";
  if (value === "quotation" || value === "quote") return "Quotation";
  if (value === "confirmation" || value === "booking confirmation")
    return "Confirmation";
  if (
    value === "finalize" ||
    value === "finalized" ||
    value === "finalised" ||
    value === "completed"
  )
    return "Finalize";

  return "Lead";
};

/* ================= COMPONENT ================= */

const LeadDetails: React.FC = () => {
  const { leadId } = useParams<{ leadId: string }>();
  const navigate = useNavigate();

  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  /* ---------- FETCH LEAD ---------- */
  const fetchLead = useCallback(async () => {
    if (!leadId) return;

    try {
      const res = await apiClient.get(`/leads/${leadId}`);
      const d = res.data?.data ?? res.data;

      setLead({
        id: d.leadId,
        name: `${d.firstName ?? ""} ${d.lastName ?? ""}`.trim(),
        email: d.email ?? "-",
        phone: d.contactNumber ?? "-",
        source: d.leadSource ?? "-",
        eventType: d.eventType ?? "-",
        location: d.address ?? "-",
        stage: normalizeStage(d.currentStage),
        createdAt: d.createdTime,
      });
    } catch (err) {
      console.error("Failed to load lead", err);
    } finally {
      setLoading(false);
    }
  }, [leadId]);

  useEffect(() => {
    fetchLead();
  }, [fetchLead]);

  /* ---------- TIMELINE CLICK ---------- */
  const handleStageClick = (stage: Stage, index: number) => {
    if (!lead || !leadId) return;

    const currentIndex = STAGES.indexOf(lead.stage);

    // ❌ block future jumps
    if (index > currentIndex) return;

    switch (stage) {
      case "Lead":
        return; // already here

      case "Quotation":
        navigate(`/employee/leads/${leadId}/quotation`);
        break;

      case "Confirmation":
        navigate(`/employee/leads/${leadId}/confirmation`);
        break;

      default:
        return;
    }
  };

  /* ---------- MOVE TO QUOTATION ---------- */
  const moveToQuotation = async () => {
    if (!leadId || lead?.stage !== "Lead") return;

    try {
      setUpdating(true);
      await apiClient.put(`/leads/${leadId}`, {
        currentStage: "Quotation",
      });

      setLead((prev) =>
        prev ? { ...prev, stage: "Quotation" } : prev
      );
    } catch (err) {
      console.error("Stage update failed", err);
    } finally {
      setUpdating(false);
    }
  };

  /* ---------- UI STATES ---------- */
  if (loading) return <div className="p-10">Loading lead details…</div>;
  if (!lead) return <div className="p-10">Lead not found</div>;

  const currentIndex = STAGES.indexOf(lead.stage);
  const canMoveToQuotation = lead.stage === "Lead";

  /* ================= UI ================= */

  return (
    <div className="fixed inset-0 flex bg-gray-50 overflow-hidden">
      <Sidebar forceOpen />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />

        <div className="flex-1 overflow-y-auto p-10 space-y-10">
          {/* HEADER */}
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Lead Overview
            </h1>
            <p className="text-gray-500">{lead.name}</p>
          </div>

          {/* INFO CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <InfoCard title="Lead Information">
              <Info label="Source" value={lead.source} />
              <Info label="Event Type" value={lead.eventType} />
              <Info label="Location" value={lead.location} />
            </InfoCard>

            <InfoCard title="Contact Info">
              <Info label="Lead ID" value={`LD - ${lead.id}`} />
              <Info label="Phone" value={lead.phone} />
              <Info label="Email" value={lead.email} />
            </InfoCard>

            <InfoCard title="Status">
              <Info label="Current Stage" value={lead.stage} />
              <Info
                label="Created On"
                value={new Date(lead.createdAt).toDateString()}
              />
            </InfoCard>
          </div>

          {/* TIMELINE */}
          <div className="bg-white rounded-xl shadow p-8">
            <h3 className="font-semibold mb-6 text-gray-800">
              Lead Progress
            </h3>

            <div className="flex items-center justify-between">
              {STAGES.map((stage, index) => {
                const isCompleted = index < currentIndex;
                const isActive = index === currentIndex;
                const clickable = index <= currentIndex && stage !== "Finalize";

                return (
                  <div key={stage} className="flex-1 flex items-center">
                    <div
                      className={`flex flex-col items-center ${
                        clickable ? "cursor-pointer" : "cursor-not-allowed"
                      }`}
                      onClick={() =>
                        clickable && handleStageClick(stage, index)
                      }
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                          isCompleted
                            ? "bg-green-500 text-white"
                            : isActive
                            ? "bg-purple-600 text-white"
                            : "bg-gray-300 text-gray-600"
                        }`}
                      >
                        {index + 1}
                      </div>
                      <p
                        className={`mt-2 text-sm font-medium ${
                          isActive
                            ? "text-purple-600"
                            : isCompleted
                            ? "text-green-600"
                            : "text-gray-500"
                        }`}
                      >
                        {stage}
                      </p>
                    </div>

                    {index !== STAGES.length - 1 && (
                      <div
                        className={`flex-1 h-[2px] mx-2 ${
                          index < currentIndex
                            ? "bg-green-500"
                            : "bg-gray-300"
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* ACTIONS */}
          <div className="flex justify-end gap-4">
            <button className="px-6 py-3 rounded-lg border bg-white">
              Download
            </button>

            <button
              disabled={!canMoveToQuotation || updating}
              onClick={moveToQuotation}
              className={`px-6 py-3 rounded-lg text-white ${
                canMoveToQuotation
                  ? "bg-purple-600 hover:bg-purple-700"
                  : "bg-gray-400 cursor-not-allowed"
              }`}
            >
              {updating ? "Moving..." : "Move to Quotation"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ================= UI HELPERS ================= */

const InfoCard: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <div className="bg-white rounded-xl shadow p-6 space-y-4">
    <h4 className="font-semibold text-gray-800">{title}</h4>
    {children}
  </div>
);

const Info: React.FC<{ label: string; value: string }> = ({
  label,
  value,
}) => (
  <div>
    <p className="text-xs text-gray-400 mb-1">{label}</p>
    <p className="text-sm text-gray-800 font-medium">{value}</p>
  </div>
);

export default LeadDetails;