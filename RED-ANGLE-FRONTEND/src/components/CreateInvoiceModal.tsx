// src/components/CreateInvoiceModal.tsx
import React, { useEffect, useState } from "react";
import { X, Plus, Trash2, Minus, Plus as PlusIcon } from "lucide-react";

export interface CreatedItem {
  id: string;          // stringified packageId from backend
  description: string; // packageTitle
  qty: number;
}

export interface PackageOption {
  id: number;
  packageTitle: string;
}

interface CreateInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (items: CreatedItem[]) => void;
  packages?: PackageOption[];
  initialItems?: CreatedItem[];
}

const CreateInvoiceModal: React.FC<CreateInvoiceModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  packages = [],
  initialItems,
}) => {
  const [selectedId, setSelectedId] = useState<string>("");
  const [items, setItems] = useState<CreatedItem[]>([]);

  useEffect(() => {
    if (!isOpen) {
      setSelectedId("");
      setItems([]);
      return;
    }

    if (initialItems && initialItems.length > 0) {
      // ensure every item has a non-empty id
      setItems(
        initialItems
          .filter((it) => it.id && it.id !== "0")
          .map((it) => ({
            ...it,
            id: String(it.id),
            qty: it.qty > 0 ? it.qty : 1,
          }))
      );
    } else {
      setItems([]);
    }
  }, [isOpen, initialItems]);

  const addSelected = () => {
    if (!selectedId) return;

    // avoid duplicates
    if (items.some((it) => it.id === selectedId)) {
      setSelectedId("");
      return;
    }

    const pkg = packages.find((p) => String(p.id) === selectedId);
    if (!pkg) {
      setSelectedId("");
      return;
    }

    setItems((prev) => [
      ...prev,
      {
        id: String(pkg.id),
        description: pkg.packageTitle,
        qty: 1,
      },
    ]);
    setSelectedId("");
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const inc = (id: string) => {
    setItems((prev) =>
      prev.map((it) =>
        it.id === id ? { ...it, qty: it.qty + 1 } : it
      )
    );
  };

  const dec = (id: string) => {
    setItems((prev) =>
      prev.map((it) =>
        it.id === id ? { ...it, qty: Math.max(1, it.qty - 1) } : it
      )
    );
  };

  const handleSubmit = () => {
    // filter out any items with invalid id before sending to backend
    const cleaned = items.filter((it) => {
      const n = Number(it.id);
      return Number.isFinite(n) && n > 0;
    });

    if (cleaned.length === 0) return;
    onSubmit(cleaned);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-start sm:items-center justify-center z-50 p-4 overflow-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-auto"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxHeight: "calc(100vh - 3.5rem)",
          overflowY: "auto",
          WebkitOverflowScrolling: "touch",
        }}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="text-lg font-semibold">
            Create Invoice - Add Packages
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <label className="block text-sm font-medium text-gray-700">
            Package
          </label>
          <div className="flex gap-2">
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="flex-1 rounded-lg border px-3 py-2 text-sm"
            >
              <option value="">Select package...</option>
              {packages.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.packageTitle}
                </option>
              ))}
            </select>
            <button
              onClick={addSelected}
              className="inline-flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-[#6938ef] to-[#5a2dd4] text-white rounded-lg text-sm"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>

          {items.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm text-gray-600">
                Selected packages
              </div>
              <div className="flex flex-col gap-2">
                {items.map((it) => (
                  <div
                    key={it.id} // guaranteed non-empty
                    className="flex items-center justify-between gap-3 bg-gray-50 rounded-lg px-3 py-2"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-gray-800">
                        {it.description}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => dec(it.id)}
                          className="p-1 rounded border hover:bg-gray-100"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <div className="px-3 py-1 bg-white border rounded text-sm w-12 text-center">
                          {it.qty}
                        </div>
                        <button
                          onClick={() => inc(it.id)}
                          className="p-1 rounded border hover:bg-gray-100"
                        >
                          <PlusIcon className="w-4 h-4" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(it.id)}
                        className="p-1 rounded hover:bg-gray-100"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 rounded-lg text-sm"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="px-4 py-2 bg-gradient-to-r from-[#6938ef] to-[#5a2dd4] text-white rounded-lg text-sm"
            >
              Save Invoice
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateInvoiceModal;
