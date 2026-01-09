import axios from "axios";

const publicApi = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

export interface PublicQuotationResponse {
  quotation: {
    serviceName: string;
    description?: string;
    price: number;
    quantity?: number;
    imageUrl?: string;
  };
  lead: {
    firstName?: string;
    lastName?: string;
    email?: string;
    eventType?: string;
  };
  status: "pending" | "approved" | "rejected";
  notes?: string;
}

export const QuotationPublicAPI = {
  // GET /quotations/view/:token
  viewQuotation(token: string) {
    return publicApi.get<{ data: PublicQuotationResponse }>(
      `/quotations/view/${token}`
    );
  },

  // PUT /quotations/:token/status
  updateStatus(token: string, status: "approved" | "rejected") {
    return publicApi.put(`/quotations/public/${token}/status`, { status });
  },

  // POST /quotation-issues/token/:token
  raiseIssue(
    token: string,
    payload: { issueTitle: string; description?: string }
  ) {
    return publicApi.post(
      `/quotation-issues/token/${token}`,
      payload
    );
  },
};
