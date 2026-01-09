import { useState } from 'react';
import { Calendar, X } from 'lucide-react';
import { EmployeeAPI } from '../api/employees.api';

interface AddEmployeeModalProps {
  onClose: () => void;
  onSave?: (formData: any) => void;
}

const AddEmployeeModal = ({ onClose, onSave }: AddEmployeeModalProps) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: '',
    contactNumber: '',
    dob: '',
    address: '',
    workLocation: '',
    salesType: 'Photography',
    position: '',
    experience: '',
    dateOfJoin: '',
    portfolio: '',
    photographyKnowledge: '',
    commission: '', // only for partner

    profileImage: null as File | null,
    documentPdf: null as File | null,
  });

  const getCurrentDate = () => {
    const now = new Date();
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${days[now.getDay()]} ${months[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
  };
  const handleFileChange = (field: 'profileImage' | 'documentPdf', file: File | null) => {
  setFormData(prev => ({ ...prev, [field]: file }));
  };
  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    const role = formData.role === "employee" ? "employee" : "partner";

    const formPayload = new FormData();

    formPayload.append(
      "uniqueId",
      `${role === "employee" ? "EMP" : "PAR"}-${formData.firstName
        .charAt(0)
        .toUpperCase()}-${Date.now()}`
    );

    formPayload.append("firstName", formData.firstName.trim());
    formPayload.append("lastName", formData.lastName.trim());
    formPayload.append("email", formData.email.trim());
    formPayload.append("password", formData.password);
    formPayload.append("role", role);

    formPayload.append("contactNumber", formData.contactNumber || "");
    formPayload.append("workLocation", formData.workLocation || "");
    formPayload.append("salesType", formData.salesType || "Photography");
    formPayload.append("position", formData.position || "");
    formPayload.append(
      "experience",
      String(Number(formData.experience) || 0)
    );
    formPayload.append("portfolioPath", formData.portfolio || "");
    formPayload.append(
      "photographyDescription",
      formData.photographyKnowledge || ""
    );

    formPayload.append(
      "commission",
      role === "partner" ? String(formData.commission || 0) : "0"
    );

    if (formData.dob) {
      formPayload.append("dob", formData.dob);
    }

    if (formData.dateOfJoin) {
      formPayload.append("dateOfJoin", formData.dateOfJoin);
    }

    // ✅ FILES
    if (formData.profileImage) {
      formPayload.append("profileImage", formData.profileImage);
    }

    if (formData.documentPdf) {
      formPayload.append("documentPdf", formData.documentPdf);
    }

    console.log("FINAL FORM DATA →", Array.from(formPayload.entries()));

    await EmployeeAPI.createEmployee(formPayload);

    if (onSave) onSave(formData);
    onClose();
  } catch (error: any) {
    if (error.response?.data) {
      console.error(
        "Validation error:",
        JSON.stringify(error.response.data, null, 2)
      );
    } else {
      console.error(error);
    }
    alert("Failed to add employee. Check console.");
  }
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
        <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between rounded-t-2xl">
          <div>
            <h2 className="text-base font-bold text-gray-900">Add New Employee</h2>
            <p className="text-xs text-gray-600 mt-0.5">{getCurrentDate()}</p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
          >
            <X className="w-4 h-4 text-red-600" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4">
          {/* Basic Details */}
          <div className="mb-4">
            <h3 className="text-sm font-bold mb-3">Basic Details</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">First Name</label>
                <input
                  className="w-full px-2.5 py-1.5 border rounded-lg text-xs"
                  value={formData.firstName}
                  onChange={e => handleChange('firstName', e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Last Name</label>
                <input
                  className="w-full px-2.5 py-1.5 border rounded-lg text-xs"
                  value={formData.lastName}
                  onChange={e => handleChange('lastName', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Communication Details */}
          <div className="mb-4">
            <h3 className="text-sm font-bold mb-3">Communication Details</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Email</label>
                <input
                  className="w-full px-2.5 py-1.5 border rounded-lg text-xs"
                  value={formData.email}
                  onChange={e => handleChange('email', e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Password</label>
                <input
                  type="password"
                  className="w-full px-2.5 py-1.5 border rounded-lg text-xs"
                  value={formData.password}
                  onChange={e => handleChange('password', e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Role</label>
                <select
                  value={formData.role}
                  onChange={e => handleChange('role', e.target.value)}
                  className="w-full px-2.5 py-1.5 border rounded-lg text-xs bg-white"
                >
                  <option value="">Select Role</option>
                  <option value="employee">Employee</option>
                  <option value="partner">Channel Partner</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Contact Number</label>
                <input
                  className="w-full px-2.5 py-1.5 border rounded-lg text-xs"
                  value={formData.contactNumber}
                  onChange={e => handleChange('contactNumber', e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Date of Birth</label>
                <div className="relative">
                  <input
                    type="date"
                    className="w-full px-2.5 py-1.5 border rounded-lg text-xs"
                    value={formData.dob}
                    onChange={e => handleChange('dob', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Address</label>
                <input
                  className="w-full px-2.5 py-1.5 border rounded-lg text-xs"
                  value={formData.address}
                  onChange={e => handleChange('address', e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="mb-4">
            <h3 className="text-sm font-bold mb-3">Professional Details</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Work Location</label>
                <input
                  className="w-full px-2.5 py-1.5 border rounded-lg text-xs"
                  value={formData.workLocation}
                  onChange={e => handleChange('workLocation', e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Sales Type</label>
                <select
                  value={formData.salesType}
                  onChange={e => handleChange('salesType', e.target.value)}
                  className="w-full px-2.5 py-1.5 border rounded-lg text-xs bg-white"
                >
                  <option value="Photography">Photography</option>
                  <option value="Videography">Videography</option>
                  <option value="Editing">Editing</option>
                  <option value="Marketing">Marketing</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Position</label>
                <input
                  className="w-full px-2.5 py-1.5 border rounded-lg text-xs"
                  value={formData.position}
                  onChange={e => handleChange('position', e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Experience (Years)</label>
                <input
                  className="w-full px-2.5 py-1.5 border rounded-lg text-xs"
                  value={formData.experience}
                  onChange={e => handleChange('experience', e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Date of Joining</label>
                <div className="relative">
                  <input
                    type="date"
                    className="w-full px-2.5 py-1.5 border rounded-lg text-xs"
                    value={formData.dateOfJoin}
                    onChange={e => handleChange('dateOfJoin', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Portfolio</label>
                <input
                  className="w-full px-2.5 py-1.5 border rounded-lg text-xs"
                  value={formData.portfolio}
                  onChange={e => handleChange('portfolio', e.target.value)}
                />
              </div>

              <div className="col-span-2">
                <label className="block text-xs font-medium mb-1">Photography Knowledge</label>
                <textarea
                  rows={3}
                  className="w-full px-2.5 py-1.5 border rounded-lg text-xs"
                  value={formData.photographyKnowledge}
                  onChange={e => handleChange('photographyKnowledge', e.target.value)}
                />
              </div>
              <div>
              <label className="block text-xs font-medium mb-1">
                Profile Image (JPG / PNG)
              </label>
              <input
                type="file"
                accept="image/*"
                className="w-full text-xs"
                onChange={e => handleFileChange('profileImage', e.target.files?.[0] || null)}
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">
                Upload Document (PDF)
              </label>
              <input
                type="file"
                accept="application/pdf"
                className="w-full text-xs"
                onChange={e => handleFileChange('documentPdf', e.target.files?.[0] || null)}
              />
            </div>


              {formData.role === "partner" && (
                <div>
                  <label className="block text-xs font-medium mb-1">Commission (%)</label>
                  <input
                    type="number"
                    className="w-full px-2.5 py-1.5 border rounded-lg text-xs"
                    value={formData.commission}
                    onChange={e => handleChange('commission', e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end pt-4 border-t">
            <button
              type="submit"
              className="px-2.5 py-1.5 bg-gradient-to-r from-[#6938ef] to-[#5a2dd4] text-white rounded-md text-xs"
            >
              Save Details
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEmployeeModal;