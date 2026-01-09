// src/pages/public/PublicInvoiceView.tsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { CheckCircle, XCircle } from "lucide-react";
import redAngleLogo from "../../assets/red_angle_logo.png";

interface PackageItem {
  unit: number;
  package: {
    packageTitle: string;
    packageType: string;
    price: any;
  };
}

interface PublicInvoiceData {
  invoiceId: number;
  billingDate: string;
  status: string;
  token: string;
  totalPrice: number;
  discount: number;
  paid: number;
  lead: {
    leadId: number;
    firstName: string;
    lastName: string;
    address: string | null;
    email: string | null;
    contactNumber: string | null;
    eventType: string | null;
    eventDate: string | null;
    description: string | null;
  };
  packageInvoices: PackageItem[];
}

const formatCurrency = (n: number) =>
  n.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

const PublicInvoiceView: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const [invoice, setInvoice] = useState<PublicInvoiceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [issueMode, setIssueMode] = useState(false);
  const [issueTitle, setIssueTitle] = useState("");
  const [issueDescription, setIssueDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const apiBase = import.meta.env.VITE_API_BASE_URL || "";

  useEffect(() => {
    if (!token) return;
    const load = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${apiBase}/invoices/public/${token}`);
        setInvoice(res.data.data);
      } catch (err) {
        console.error(err);
        setMessage("Unable to load invoice. The link may be invalid or expired.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token, apiBase]);

  const subtotal = invoice?.totalPrice ?? 0;
  const discount = invoice?.discount ?? 0;
  const paid = invoice?.paid ?? 0;
  const overall = subtotal - discount;
  const balance = overall - paid;

  const handleAccept = async () => {
    if (!invoice?.token) return;
    try {
      setSubmitting(true);
      await axios.put(
        `${apiBase}/invoices/public/${encodeURIComponent(invoice.token)}/status`,
        { status: "approved" } 
      );
      setMessage("Invoice approved successfully. Thank you!");
    } catch (err) {
      console.error(err);
      setMessage("Failed to approve invoice. Please contact support.");
    } finally {
      setSubmitting(false);
    }
  };


  const handleRejectClick = () => {
    setIssueMode(true);
  };

const handleSendIssue = async () => {
  if (!invoice) return;
  if (!issueTitle.trim() || !issueDescription.trim()) {
    setMessage("Please fill both title and description.");
    return;
  }

  try {
    setSubmitting(true);
    await axios.post(
  `${apiBase}/invoices/public/${invoice.token}/issues`,
      {
        issueTitle: issueTitle.trim(),
        description: issueDescription.trim(),
      }
    );
    setMessage("Issue sent successfully. Our team will contact you soon.");
    setIssueMode(false);
    setIssueTitle("");
    setIssueDescription("");
  } catch (err) {
    console.error(err);
    setMessage("Failed to send issue. Please try again later.");
  } finally {
    setSubmitting(false);
  }
};

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-sm text-gray-600">Loading invoice...</p>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-sm text-red-600">
          {message || "Invoice not found."}
        </p>
      </div>
    );
  }

  const clientName = `${invoice.lead.firstName} ${invoice.lead.lastName}`.trim();
  const contactLine =
    invoice.lead.email || invoice.lead.contactNumber || "-";
  const invoiceDate =
    invoice.lead.eventDate ||
    new Date(invoice.billingDate).toLocaleDateString("en-IN");

  return (
    <div className="min-h-screen bg-gray-200 flex justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-4xl bg-white shadow-xl rounded-md">
        <div className="border-[3px] border-black m-4">
          {/* header bar */}
          <div className="flex items-center justify-between border-b border-black px-4 py-2 text-[11px] font-semibold">
            <div>GSTIN : 33ABIRF7594P1Z8</div>
            <div>PROFORMA INVOICE</div>
            <div>
              BILL NO: RAS - {String(invoice.invoiceId).padStart(2, "0")}
            </div>
          </div>

          {/* logo + address */}
          <div className="border-b border-black px-4 py-3 flex flex-col items-center justify-center">
            <img
              src={redAngleLogo}
              alt="RED ANGLE"
              className="h-20 object-contain mb-1"
            />
            <div className="text-[11px] text-center leading-snug">
              AP 742, G-Block, 2nd Street, 11th Main Road, Anna Nagar,
              Chennai, Tamil Nadu 600040.
            </div>
          </div>

          {/* TO + event table */}
          <div className="border-b border-black px-4 py-2">
            <div className="grid grid-cols-[140px_1fr] text-[11px]">
              <div className="border-r border-black pr-3">
                <div className="font-semibold mb-1">TO</div>
                <div className="font-semibold uppercase">
                  {clientName || "CLIENT NAME"}
                </div>
                <div className="mt-1">{contactLine}</div>
                {invoice.lead.address && (
                  <div className="mt-1 whitespace-pre-line">
                    {invoice.lead.address}
                  </div>
                )}
              </div>
              <div className="pl-3">
                <table className="w-full border border-black border-collapse text-[11px]">
                  <tbody>
                    <tr>
                      <td className="border border-black px-2 py-1 font-semibold">
                        DATE
                      </td>
                      <td className="border border-black px-2 py-1">
                        {invoiceDate}
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-black px-2 py-1 font-semibold">
                        EVENT NAME
                      </td>
                      <td className="border border-black px-2 py-1">
                        {invoice.lead.eventType || "RECEPTION & WEDDING"}
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-black px-2 py-1 font-semibold">
                        DESCRIPTION
                      </td>
                      <td className="border border-black px-2 py-1">
                        {invoice.lead.description || "-"}
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-black px-2 py-1 font-semibold">
                        LOCATION
                      </td>
                      <td className="border border-black px-2 py-1">
                        {invoice.lead.address || "-"}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* items */}
          <div className="px-4 py-2">
            <table className="w-full border border-black border-collapse text-[11px]">
              <colgroup>
                <col style={{ width: "8%" }} />
                <col style={{ width: "72%" }} />
                <col style={{ width: "20%" }} />
              </colgroup>
              <thead>
                <tr>
                  <th className="border border-black px-2 py-2 text-left">
                    SL.NO.
                  </th>
                  <th className="border border-black px-2 py-2 text-left">
                    RED ANGLE ELITE STANDARD PACKAGE DESCRIPTION
                  </th>
                  <th className="border border-black px-2 py-2 text-left">
                    QTY./Unit
                  </th>
                </tr>
              </thead>
              <tbody>
                {invoice.packageInvoices && invoice.packageInvoices.length > 0 ? (
                  invoice.packageInvoices.map((it, idx) => (
                    <tr key={idx}>
                      <td className="border border-black px-2 py-2 align-top">
                        {idx + 1}.
                      </td>
                      <td className="border border-black px-2 py-2 align-top">
                        {it.package.packageTitle}
                      </td>
                      <td className="border border-black px-2 py-2 text-center align-top">
                        {String(it.unit).padStart(2, "0")}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      className="border border-black px-2 py-4 text-center"
                      colSpan={3}
                    >
                      No items found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* totals */}
          <div className="px-4 pb-2">
            <div className="grid grid-cols-[2fr_1fr] gap-4 mt-2 text-[11px]">
              <div />
              <div>
                <div className="flex justify-between border-b border-black py-1">
                  <span>TOTAL</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between border-b border-black py-1">
                  <span>DISCOUNT</span>
                  <span>{formatCurrency(discount)}</span>
                </div>
                <div className="flex justify-between border-b border-black py-1">
                  <span>OVERALL BUDGET</span>
                  <span>{formatCurrency(overall)}</span>
                </div>
                <div className="flex justify-between border-b border-black py-1">
                  <span>PAID</span>
                  <span>{formatCurrency(paid)}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>BALANCE</span>
                  <span>{formatCurrency(balance)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* IMPORTANT NOTES */}
          <div className="border-t border-black px-4 py-2 text-[9px] leading-snug">
            <div className="font-semibold mb-1">IMPORTANT NOTES :</div>
            <ol className="list-decimal list-inside space-y-0.5">
              <li>
                5 HOURS PER SESSION (INCLUDING PRE OR POST WEDDING), IN CASE
                ADDITIONAL DURATION OF TIME HAPPENS IN THE EVENTS, THEN THE
                COVERAGE COST MAY DIFFER.
              </li>
              <li>TOKEN ADVANCE IS NON REFUNDABLE.</li>
              <li>
                IN DELIVERABLES LIKE ALBUMS &amp; VIDEOS, IF ANY CORRECTIONS
                ARISES REG ALBUM PDF AND VIDEOS THEN ALL THE CORRECTIONS SHOULD
                BE CONVEYED ONCE OR TWICE BEYOND THAT THIRD OR FOURTH
                CORRECTIONS OR MORE THAN THAT, EXTRA PAYMENT WILL BE CHARGED
                ACCORDING TO THE SERVICES.
              </li>
              <li>
                YOU WILL RECEIVE ALL YOUR DELIVERABLES AS PER INVOICE, IF INCASE
                ANY OTHER SERVICES YOU ARE EXPECTING FROM RED ANGLE WHICH IS NOT
                MENTIONED IN YOUR INVOICE WILL BE CHARGED AS EXTRA PAYMENT.
              </li>
              <li>
                IN INVOICE PRE OR POST WEDDING SHOOT WILL BE PLANNED ACCORDING
                TO YOU IN SHOOTERS AVAILABLE DATES AND IN MUHURTHAM DATES &amp;
                IF MUHURTHAM DATES ARE COMING IN WEEKENDS, THEN TEAM WILL NOT BE
                ABLE TO SHOOT AT THAT TIME.
              </li>
              <li>
                IF ADD-ON SESSIONS TAKEN BEFORE YOUR EVENTS, THEN THE PAYMENT OF
                80% IN YOUR QUOTATION (EXCLUDING TOKEN ADVANCE) AND ADD-ON
                SESSIONS AMOUNT SHOULD BE PAID AT THE END OF THE SESSION ON THE
                SAME DAY.
              </li>
              <li>
                INCASE YOU ARE OPTING FOR POST WEDDING SHOOT, THEN VALIDITY OF
                THE COMPLIMENTARY SHOOT WILL BE ONLY FOR 90 DAYS AFTER YOUR
                WEDDING OR ELSE PAYMENT SHOULD BE MADE FOR POST WEDDING SHOOT.
                IF THE DURATION OF TIME (5 HOURS) EXCEEDS THEN YOU NEED TO PAY
                FOR POST WEDDING SHOOT.
              </li>
              <li>
                FOR YOUR ALBUM, YOU NEED TO SELECT THE PHOTOS FIRST THEN ONLY WE
                CAN ABLE TO START YOUR FURTHER DELIVERABLE WORKS (NOTE:
                PRIORITIZE PHOTO SELECTION). WE HAVE PIX OFFICE SUPPORT FOR
                PHOTO SELECTION WHICH WILL BE EXPIRED WITHIN 150 DAYS. IF YOU
                ARE DELAYING, THEN PHOTO SELECTION WILL BE DONE BY YOU MANUALLY.
              </li>
              <li>
                IF YOU ARE FINALIZING THE ALBUM PDF LAYOUT, AT THAT TIME THE
                REMAINING 20% OF PENDING PAYMENT WILL BE PAID ONCE YOU ARE
                GIVING APPROVAL FOR ALBUM PRINTING.
              </li>
              <li>
                MODES OF PAYMENT WILL BE ACCOUNT TRANSFER OR GPAY/PHONEPE OR
                CASH. CREDIT/DEBIT CARD PAYMENTS WILL NOT BE ACCEPTABLE.
              </li>
              <li>
                TRAVEL, FOOD AND ACCOMMODATION SHOULD BE TAKEN CARE BY THE
                CLIENT (PRE OR POST SHOOT, WEDDING, RECEPTION AND ANY OTHER
                EVENTS).
              </li>
              <li>
                WE WILL KEEP YOUR CONTENT FOR 6 MONTHS ONLY FROM YOUR EVENT DATE
                SO BEFORE THAT KINDLY BRING YOUR PENDRIVE OR HARDISK AND COPY
                ALL YOUR RAW FOOTAGES. WE WILL NOT HAVE BACKUP OF YOUR RAW
                FOOTAGES ONCE THE TIME PERIOD AS EXPIRED.
              </li>
              <li>
                ONCE THE ENTIRE CONTENT COPIED FROM US THROUGH HARD DISK OR
                PENDRIVE, WHICH EXCEEDS THE TIME PERIOD OF 6 MONTHS, AFTER THAT
                YOU HAVE TO BRING THE COPIED CONTENT FOR THE COMPLETION OF
                DELIVERABLES. (INCLUDES BOTH PHOTOS AND VIDEOS).
              </li>
            </ol>
            <div className="mt-4 text-right text-[10px] font-medium">
              Signature
            </div>
          </div>
        </div>

        {/* footer actions */}
        <div className="border-t px-4 py-3 bg-gray-50 flex flex-col gap-3">
          {message && (
            <div className="text-xs text-center text-gray-700">
              {message}
            </div>
          )}

          {issueMode && (
            <div className="border rounded-lg bg-white p-3 flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-gray-800">
                Tell us what is wrong with this invoice
              </h3>
              <input
                type="text"
                className="border rounded-md px-2 py-1 text-xs"
                placeholder="Issue title"
                value={issueTitle}
                onChange={(e) => setIssueTitle(e.target.value)}
              />
              <textarea
                className="border rounded-md px-2 py-1 text-xs min-h-[80px]"
                placeholder="Describe the issue in detail"
                value={issueDescription}
                onChange={(e) => setIssueDescription(e.target.value)}
              />
              <div className="flex justify-end gap-2 mt-1">
                <button
                  onClick={() => setIssueMode(false)}
                  className="px-3 py-1 text-xs rounded-full border border-gray-300 text-gray-700"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendIssue}
                  disabled={submitting}
                  className="px-3 py-1 text-xs rounded-full bg-red-600 text-white flex items-center gap-1 disabled:opacity-60"
                >
                  <XCircle className="w-4 h-4" />
                  Send Issue
                </button>
              </div>
            </div>
          )}

          {!issueMode && (
            <div className="flex flex-wrap justify-end gap-2">
              <button
                onClick={handleRejectClick}
                disabled={submitting}
                className="px-4 py-1.5 rounded-full bg-red-100 text-red-700 text-xs font-semibold flex items-center gap-1 disabled:opacity-60"
              >
                <XCircle className="w-4 h-4" />
                Reject &amp; Raise Issue
              </button>
              <button
                onClick={handleAccept}
                disabled={submitting}
                className="px-4 py-1.5 rounded-full bg-green-600 text-white text-xs font-semibold flex items-center gap-1 disabled:opacity-60"
              >
                <CheckCircle className="w-4 h-4" />
                Accept Invoice
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PublicInvoiceView;