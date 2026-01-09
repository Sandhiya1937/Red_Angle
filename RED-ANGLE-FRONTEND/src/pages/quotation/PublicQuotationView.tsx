import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { QuotationPublicAPI } from "../../api/quotationPublic.api";
import RaiseIssueModal from "./RaiseIssueModal";


type Status = "pending" | "approved" | "rejected";

const PublicQuotationView = () => {
  const [params] = useSearchParams();
  const token = params.get("token");

  const [data, setData] = useState<any>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<"approved" | "rejected" | null>(null);
  const [showIssueModal, setShowIssueModal] = useState(false);

  useEffect(() => {
    if (!token) {
      setError("Invalid quotation link");
      setLoading(false);
      return;
    }

    QuotationPublicAPI.viewQuotation(token)
      .then((res) => {
        setData(res.data.data);
        setStatus(res.data.data.status);
      })
      .catch(() => setError("This quotation link is invalid or expired"))
      .finally(() => setLoading(false));
  }, [token]);
const getImageUrl = (path: string) => {
  const apiBase = import.meta.env.VITE_API_BASE_URL;
  if (!apiBase) return path; // fallback safety
  return `${apiBase.replace("/api", "")}${path}`;
};


  const updateStatus = async (
    newStatus: "approved" | "rejected"
  ) => {
    if (!token) return;
    await QuotationPublicAPI.updateStatus(token, newStatus);
    setSuccess(newStatus);
    setStatus(newStatus);
  };

  if (loading) return <Centered text="Loading quotation…" />;
  if (error) return <ErrorScreen message={error} />;

  if (success) {
    return <SuccessScreen status={success} />;
  }

  const { quotation, lead } = data;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white shadow rounded p-6">
        <h1 className="text-xl font-semibold mb-4">
          Quotation for {lead?.eventType || "Your Event"}
        </h1>

        

        <div className="border rounded p-4 mb-4">

            {quotation.imageUrl && (
  <div className="mb-4">
     <img
      src={getImageUrl(quotation.imageUrl)}
      alt="Quotation"
      className="w-full max-h-64 object-contain rounded border"
    />
  </div>
)}
          <p><b>Service:</b> {quotation.serviceName}</p>
          <p><b>Description:</b> {quotation.description}</p>
          <p><b>Quantity:</b> {quotation.quantity}</p>
          <p><b>Price:</b> ₹{quotation.price}</p>
        </div>

        {status === "pending" && (
          <div className="flex flex-col gap-3">
            <button
              onClick={() => updateStatus("approved")}
              className="bg-green-600 text-white py-2 rounded"
            >
              Approve Quotation
            </button>

            <button
              onClick={() => updateStatus("rejected")}
              className="bg-red-600 text-white py-2 rounded"
            >
              Reject Quotation
            </button>

            <button
              onClick={() => setShowIssueModal(true)}
              className="border py-2 rounded"
            >
              Raise an Issue
            </button>
          </div>
        )}

        {status !== "pending" && (
          <div className="text-center font-medium">
            This quotation is already <b>{status}</b>.
          </div>
        )}
      </div>

      {showIssueModal && (
        <RaiseIssueModal
          token={token!}
          onClose={() => setShowIssueModal(false)}
        />
      )}
    </div>
  );
};

/* ================= Helper Components ================= */

const SuccessScreen = ({ status }: { status: "approved" | "rejected" }) => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="bg-white p-8 rounded shadow text-center">
      <h1 className="text-2xl font-semibold mb-2">
        {status === "approved"
          ? "Quotation Approved"
          : "Quotation Rejected"}
      </h1>
      <p>
        Thank you for your response. Our team will contact you shortly.
      </p>
    </div>
  </div>
);

const ErrorScreen = ({ message }: { message: string }) => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="bg-white p-8 rounded shadow text-center">
      <h1 className="text-xl font-semibold mb-2">
        Link Invalid or Expired
      </h1>
      <p>{message}</p>
    </div>
  </div>
);

const Centered = ({ text }: { text: string }) => (
  <div className="min-h-screen flex items-center justify-center">
    {text}
  </div>
);

export default PublicQuotationView;
