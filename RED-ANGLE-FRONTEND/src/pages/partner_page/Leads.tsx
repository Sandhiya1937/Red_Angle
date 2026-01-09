// src/pages/partner/Leads.tsx
import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar/Sidebar';
import * as LeadService from '../../Services/leadService';
import DashboardHeader from '../../components/DashboardHeader/DashboardHeader';
import LeadModal from '../../components/LeadModal/LeadModal';
import {
  Search,
  Download,
  Plus,
  ArrowUpDown,
  MoreVertical,
  Eye,
} from 'lucide-react';
import { exportToExcel } from '../../utils/excelExport';

interface Lead {
  leadId: string;
  leadName: string;
  type: string;
  createdDate: string;
  createdAtRaw?: string;
  editedDate: string;
  status: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  priority?: string;
  contactNumber?: string;
  address?: string;
  eventType?: string;
  leadSource?: string;
  budget?: string;
  eventDate?: string;
  assignee?: string;
  description?: string;
  currentStage?: string;
  createdByUserId?: number;
  assignedPartnerId?: number; // <- map admin-assigned partner id here
}

const Leads = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'view'>('add');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

const mapBackendToClientLead = (l: any): Lead => {
  const leadName =
    l.lead_name ||
    `${l.firstName || ''} ${l.lastName || ''}`.trim() ||
    'Unnamed Lead';

  const formatDateForDisplay = (dateString?: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return {
    leadId: String(l.lead_id ?? l.leadId ?? ''),
    leadName,
    type: l.eventType || 'Not specified',
    createdDate: formatDateForDisplay(l.created_at),
    editedDate: '',
    status: l.source === 'ASSIGNED' ? 'Assigned' : 'Lead',
    currentStage: 'Lead',
  };
};

  const formatError = (err: any) => {
    if (!err) return 'Unknown error';
    if (typeof err === 'string') return err;
    if (err.message) return err.message;
    if (err.status) {
      const body = err.body;
      const bodyMsg =
        body && typeof body === 'object'
          ? body.message || body.error || JSON.stringify(body)
          : body;
      return `Request failed (${err.status})${
        bodyMsg ? `: ${bodyMsg}` : ''
      }`;
    }
    try {
      return JSON.stringify(err);
    } catch {
      return String(err);
    }
  };

  const searchTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

 const fetchLeads = useCallback(async () => {
  setLoading(true);
  setError(null);

  try {
    const res: any = await LeadService.getPartnerAssignedLeads();

    const items = Array.isArray(res?.data) ? res.data : [];

    const mappedLeads = items.map(mapBackendToClientLead);

    setLeads(mappedLeads);
  } catch (err: any) {
    console.error("❌ Failed to fetch leads:", err);
    setError(formatError(err));
  } finally {
    setLoading(false);
  }
}, []);

  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      fetchLeads();
    }, 500);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery, fetchLeads]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const sortByDate = (list: Lead[]) => {
    return [...list].sort((a, b) => {
      const dateA = a.createdAtRaw ? new Date(a.createdAtRaw).getTime() : 0;
      const dateB = b.createdAtRaw ? new Date(b.createdAtRaw).getTime() : 0;
      return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });
  };

  const handleSortByDate = () => {
    setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
  };

  const handleDownload = () => {
    const sortedLeads = sortByDate(leads);
    const excelData = sortedLeads.map(lead => ({
      'Lead ID': lead.leadId,
      'Lead Name': lead.leadName,
      Type: lead.type,
      'Created Date': lead.createdDate,
      'Edited Date': lead.editedDate,
      Status: lead.status,
    }));

    exportToExcel(excelData, 'leads', [
      'Lead ID',
      'Lead Name',
      'Type',
      'Created Date',
      'Edited Date',
      'Status',
    ]);
  };

  const getStatusColor = (status: string) => {
    const statusLower = status.toLowerCase();

    if (
      statusLower.includes('done') ||
      statusLower.includes('completed') ||
      statusLower.includes('finalize') ||
      statusLower.includes('finalized')
    ) {
      return { bg: 'rgba(34, 197, 94, 0.2)', text: '#22c55e' };
    } else if (
      statusLower.includes('new') ||
      statusLower.includes('lead') ||
      statusLower.includes('leads') ||
      statusLower.includes('quotation') ||
      statusLower.includes('confirmation')
    ) {
      return { bg: 'rgba(105, 56, 239, 0.2)', text: '#6938ef' };
    } else if (
      statusLower.includes('progress') ||
      statusLower.includes('prospect') ||
      statusLower.includes('qualified') ||
      statusLower.includes('negotiation')
    ) {
      return { bg: 'rgba(234, 179, 8, 0.2)', text: '#eab308' };
    } else if (statusLower.includes('closed lost')) {
      return { bg: 'rgba(239, 68, 68, 0.2)', text: '#ef4444' };
    }

    return { bg: 'rgba(105, 56, 239, 0.2)', text: '#6938ef' };
  };

  const sortedLeads = sortByDate(leads);

  const handleViewLead = (leadId: string) => {
    navigate(`/partner/lead/${leadId}/overview`);
  };

  const handleAddNew = () => {
    setSelectedLead(null);
    setModalMode('add');
    setShowModal(true);
  };

  const handleSaveLead = async (leadData: Partial<Lead>) => {
    setError(null);
    setSaving(true);
    setSuccess(null);

    const token = localStorage.getItem('token');
    if (!token) {
      setError('No authentication token found. Please log in again.');
      setSaving(false);
      navigate('/login');
      return;
    }

    try {
      const payload: any = {
        firstName: leadData.firstName || '',
        lastName: leadData.lastName || '',
        email: leadData.email || '',
        contactNumber: leadData.contactNumber || '',
        address: leadData.address || '',
        eventType: leadData.eventType || '',
        leadSource: leadData.leadSource || '',
        priority: leadData.priority || 'Medium',
        description: leadData.description || '',
        currentStage: leadData.currentStage || 'Lead',
        status: leadData.currentStage || 'Lead',
      };

      if (leadData.budget) {
        payload.budget = leadData.budget;
      } else {
        payload.budget = '0';
      }

      if (leadData.eventDate) {
        payload.eventDate = new Date(leadData.eventDate).toISOString();
      }

      if (modalMode === 'add') {
        await LeadService.createLead(payload);
        await fetchLeads();
        setSuccess('Lead created successfully!');
        setTimeout(() => setSuccess(null), 4000);
      }

      setShowModal(false);
      setSelectedLead(null);
    } catch (err: any) {
      console.error('❌ Save lead failed:', err);
      if (err.status === 401) {
        setError('Session expired. Please log in again.');
        localStorage.removeItem('token');
        navigate('/login');
      } else {
        setError(formatError(err));
      }
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
    }
  }, [navigate]);

  return (
    <div className="fixed inset-0 flex bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden w_full min-w-0">
        <DashboardHeader title="LEADS" />

        <main className="flex-1 overflow-y-auto p-2 sm:p-3 md:p-4 lg:p-5 w-full">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-4 sm:mb-5">
            <div className="relative flex-1 w-full sm:w-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search name, email, or type"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 sm:py-2.5 bg.white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6938ef] focus:border-transparent text-sm sm:text-base border border-gray-300"
              />
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                className="p-2 rounded-lg transition-colors hover:opacity-80"
                style={{
                  backgroundColor: 'rgba(105, 56, 239, 0.7)',
                  color: '#ffffff',
                }}
              >
                <MoreVertical className="w-5 h-5" />
              </button>

              <button
                onClick={handleSortByDate}
                className="px-3 py-1.5 bg-[#6938ef] text-white rounded-lg font-medium hover:bg-[#5a2dd4] transition-colors text-xs sm:text-sm whitespace-nowrap flex items-center gap-1"
              >
                <ArrowUpDown className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>Sort by date</span>
              </button>

              <button
                onClick={handleDownload}
                className="px-3 py-1.5 bg-[#6938ef] text-white rounded-lg font-medium hover:bg-[#5a2dd4] transition-colors text-xs sm:text-sm whitespace-nowrap flex items-center gap-1"
              >
                <Download className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>Download</span>
              </button>

              <button
                onClick={handleAddNew}
                className="p-2 sm:p-2.5 bg-[#6938ef] text-white rounded-full hover:opacity-90 transition-opacity"
              >
                <Plus className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              {success && (
                <div className="p-3 mb-2 rounded text-sm text-green-800 bg-green-100 flex items-center justify-between">
                  <span>{success}</span>
                  <button
                    onClick={() => setSuccess(null)}
                    className="text-sm underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              <table className="w-full min-w-max">
                <thead>
                  <tr className="bg-gray-50 border-b-2 border-gray-200">
                    <th className="text-left py-2 px-4 sm:px-6 md:px-8 lg:px-10 text-xs sm:text-sm md:text-base font-bold text-gray-700">
                      Lead id
                    </th>
                    <th className="text-left py-2 px-4 sm:px-6 md:px-8 lg:px-10 text-xs sm:text-sm md:text-base font-bold text-gray-700">
                      Lead name
                    </th>
                    <th className="text-left py-2 px-4 sm:px-6 md:px-8 lg:px-10 text-xs sm:text-sm md:text-base font-bold text-gray-700">
                      Type
                    </th>
                    <th className="text-left py-2 px-4 sm:px-6 md:px-8 lg:px-10 text-xs sm:text-sm md:text-base font-bold text-gray-700">
                      Created Date
                    </th>
                    <th className="text-left py-2 px-4 sm:px-6 md:px-8 lg:px-10 text-xs sm:text-sm md:text-base font-bold text-gray-700">
                      Status
                    </th>
                    <th className="text-left py-2 px-4 sm:px-6 md:px-8 lg:px-10 text-xs sm:text-sm md:text-base font-bold text-gray-700">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-6 text-center">
                        <div className="flex items-center justify-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#6938ef]" />
                          <span className="ml-2">Loading leads...</span>
                        </div>
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="py-6 text-center text-red-600"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <div className="font-medium">
                            Error loading leads:
                          </div>
                          <div className="text-sm">{error}</div>
                          <button
                            onClick={() => fetchLeads()}
                            className="mt-2 px-3 py-1 bg-[#6938ef] text-white rounded-lg hover:opacity-90"
                          >
                            Retry
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : sortedLeads.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-6 text-center">
                        {searchQuery
                          ? 'No leads found for your search'
                          : 'No leads found. Create your first lead!'}
                      </td>
                    </tr>
                  ) : (
                    sortedLeads.map(lead => {
                      const statusColors = getStatusColor(lead.status);
                      return (
                        <tr
                          key={lead.leadId}
                          className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                        >
                          <td className="py-2 px-4 sm:px-6 md:px-8 lg:px-10 text-xs sm:text-sm md:text-base text-gray-900 font-semibold">
                            {lead.leadId}
                          </td>
                          <td className="py-2 px-4 sm:px-6 md:px-8 lg:px-10 text-xs sm:text-sm md:text-base text-gray-900 font-semibold">
                            {lead.leadName}
                          </td>
                          <td className="py-2 px-4 sm:px-6 md:px-8 lg:px-10">
                            <span
                              className="inline-block px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-bold"
                              style={{
                                backgroundColor: 'rgba(247, 245, 254, 0.7)',
                                color: '#6938ef',
                              }}
                            >
                              {lead.type || 'Not specified'}
                            </span>
                          </td>
                          <td className="py-2 px-4 sm:px-6 md:px-8 lg:px-10 text-xs sm:text-sm md:text-base text-gray-600 font-medium">
                            {lead.createdDate || '-'}
                          </td>
                          <td className="py-2 px-4 sm:px-6 md:px-8 lg:px-10">
                            <span
                              className="inline-block px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-bold"
                              style={{
                                backgroundColor: statusColors.bg,
                                color: statusColors.text,
                              }}
                            >
                              {lead.status}
                            </span>
                          </td>
                          <td className="py-2 px-4 sm:px-6 md:px-8 lg:px-10">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleViewLead(lead.leadId)}
                                className="flex items-center gap-1 px-3 py-1 rounded text-xs sm:text-sm md:text-base font-semibold transition-opacity hover:opacity-80"
                                style={{
                                  backgroundColor:
                                    'rgba(105, 56, 239, 0.7)',
                                  color: '#ffffff',
                                }}
                              >
                                <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
                                View
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-t border-gray-200">
              <div className="text-sm text-gray-600 font-medium">
                Total: {sortedLeads.length} lead
                {sortedLeads.length !== 1 ? 's' : ''}
              </div>
            </div>
          </div>
        </main>
      </div>

      <LeadModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setSelectedLead(null);
        }}
        onSave={handleSaveLead}
        leadData={selectedLead}
        mode={modalMode}
        isSaving={saving}
      />
    </div>
  );
};

export default Leads;