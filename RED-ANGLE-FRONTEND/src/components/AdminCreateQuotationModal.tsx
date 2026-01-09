// src/components/AdminCreateQuotationModal.tsx
import { useState } from "react";
import { X, ImagePlus } from "lucide-react";
import type {
  CreateQuotationForm,
  InvoicePackage,
} from "../api/quotations.api";

interface CreateQuotationModalProps {
  onClose: () => void;
  onSave?: (formData: CreateQuotationForm, imageFile?: File | null) => void;
  invoicePackages: InvoicePackage[];
  initialPackageId?: number | null;
}

const AdminCreateQuotationModal = ({
  onClose,
  onSave,
  invoicePackages,
  initialPackageId = null,
}: CreateQuotationModalProps) => {
  const initialPackage = initialPackageId
    ? invoicePackages.find((p) => p.id === initialPackageId) || null
    : null;

  const [formData, setFormData] = useState<CreateQuotationForm>({
    packageId: initialPackage ? initialPackage.id : null,
    packageName: initialPackage ? initialPackage.packageTitle : "",
    serviceProvided: "",
    email: "",
    quantity: "",
    contactNumber: "",
    address: "",
    eventType: "",
    paymentTerms: "",
    budget: initialPackage ? initialPackage.price : "",
    eventDate: "",
    assignee: "",
    description: "",
  });

  // NEW: image state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const extractPrice = (budget: string) =>
    budget ? Number(budget.replace(/[^\d]/g, "")) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.packageName) {
      alert("Package name is required");
      return;
    }

    if (onSave) {
      onSave(formData, imageFile);
    }

    onClose();
  };

  const handleChange = (field: keyof CreateQuotationForm, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handlePackageSelect = (value: string) => {
    if (!value) {
      setFormData((prev) => ({
        ...prev,
        packageId: null,
        packageName: "",
        budget: "",
      }));
      return;
    }

    const pkgId = Number(value);
    const pkg = invoicePackages.find((p) => p.id === pkgId);
    if (!pkg) return;

    setFormData((prev) => ({
      ...prev,
      packageId: pkg.id,
      packageName: pkg.packageTitle,
      budget: pkg.price ?? prev.budget,
    }));
  };

  const handleImageChange = (file?: File | null) => {
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="border-b px-4 py-3 flex justify-between">
          <h2 className="text-base font-bold">Create Quotation</h2>
          <button onClick={onClose}>
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4">
          <div className="grid grid-cols-2 gap-3">
            {/* LEFT */}
            <div className="space-y-3">
              {/* Package */}
              <div>
                <label className="text-xs font-medium">Package Name</label>
                <select
                  value={formData.packageId ?? ""}
                  onChange={(e) => handlePackageSelect(e.target.value)}
                  className="w-full border p-2 rounded text-xs"
                  required
                >
                  <option value="">Select package</option>
                  {invoicePackages.map((pkg) => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.packageTitle} - ₹{pkg.price}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quantity */}
              <div>
                <label className="text-xs font-medium">Quantity</label>
                <input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => handleChange("quantity", e.target.value)}
                  className="w-full border p-2 rounded text-xs"
                />
              </div>

              {/* Payment Terms */}
              <div>
                <label className="text-xs font-medium">Payment Terms</label>
                <input
                  type="text"
                  value={formData.paymentTerms}
                  onChange={(e) =>
                    handleChange("paymentTerms", e.target.value)
                  }
                  className="w-full border p-2 rounded text-xs"
                />
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-medium">Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) =>
                    handleChange("description", e.target.value)
                  }
                  className="w-full border p-2 rounded text-xs"
                />
              </div>
            </div>

            {/* RIGHT */}
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium">Service Provided</label>
                <input
                  value={formData.serviceProvided}
                  onChange={(e) =>
                    handleChange("serviceProvided", e.target.value)
                  }
                  className="w-full border p-2 rounded text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-medium">Budget</label>
                <input
                  type="number"
                  value={formData.budget}
                  onChange={(e) => handleChange("budget", e.target.value)}
                  className="w-full border p-2 rounded text-xs"
                />
              </div>

              {/* IMAGE UPLOAD */}
              <div>
                <label className="text-xs font-medium">Quotation Image</label>
                <div className="mt-1 border rounded p-2 flex items-center gap-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleImageChange(e.target.files?.[0])
                    }
                    className="text-xs"
                  />
                </div>

                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="mt-2 h-24 w-full object-cover rounded"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end mt-4 border-t pt-4">
            <button
              type="submit"
              className="bg-violet-600 text-white px-4 py-2 rounded"
            >
              Create Quotation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminCreateQuotationModal;