import { useState } from "react";
import { QuotationPublicAPI } from "../../api/quotationPublic.api";

interface Props {
  token: string;
  onClose: () => void;
}

const RaiseIssueModal = ({ token, onClose }: Props) => {
  const [issueTitle, setIssueTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const submit = async () => {
    if (!issueTitle.trim()) return;

    setLoading(true);
    await QuotationPublicAPI.raiseIssue(token, {
      issueTitle,
      description,
    });
    setLoading(false);
    setSuccess(true);
  };

  if (success) {
    return (
      <Modal>
        <h2 className="text-lg font-semibold mb-2">Issue Submitted</h2>
        <p>Your issue has been sent to our team.</p>
        <button className="btn-primary mt-4" onClick={onClose}>
          Close
        </button>
      </Modal>
    );
  }

  return (
    <Modal>
      <h2 className="text-lg font-semibold mb-4">Raise an Issue</h2>

      <input
        className="input mb-2"
        placeholder="Issue title"
        value={issueTitle}
        onChange={e => setIssueTitle(e.target.value)}
      />

      <textarea
        className="input mb-4"
        placeholder="Describe your issue (optional)"
        value={description}
        onChange={e => setDescription(e.target.value)}
      />

      <div className="flex gap-2">
        <button onClick={onClose} className="btn-secondary">
          Cancel
        </button>
        <button
          disabled={loading}
          onClick={submit}
          className="btn-primary"
        >
          Submit
        </button>
      </div>
    </Modal>
  );
};

export default RaiseIssueModal;

/* Simple modal wrapper */
const Modal = ({ children }: any) => (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
    <div className="bg-white p-6 rounded w-full max-w-md">
      {children}
    </div>
  </div>
);
