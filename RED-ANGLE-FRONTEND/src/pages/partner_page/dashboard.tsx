import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar/Sidebar';
import DashboardHeader from '../../components/DashboardHeader/DashboardHeader';
import KPICard from '../../components/KPICard/KPICard';
import ChartSection from '../../components/ChartSection/ChartSection';
import LeadModal from '../../components/LeadModal/LeadModal';
import * as LeadService from '../../Services/leadService';

interface Lead {
  leadId: string;
  leadName: string;
  type: string;
  createdDate: string;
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
  assignee?: string;
  currentStage?: string;
  createdByUserId?: number;
}

interface ChartData {
  month: string;
  leads: number;
}

const Dashboard = () => {
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'view'>('view');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [recentLeadsLoading, setRecentLeadsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalLeads, setTotalLeads] = useState(0);
  const [pendingLeads, setPendingLeads] = useState(0);
  const [currentMonthLeads, setCurrentMonthLeads] = useState(0);
  const [allLeads, setAllLeads] = useState<Lead[]>([]);
  const [recentLeads, setRecentLeads] = useState<Lead[]>([]);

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

  const isLeadDone = (lead: Lead): boolean => {
    const statusLower = lead.status.toLowerCase();
    return (
      statusLower.includes('done') ||
      statusLower.includes('completed') ||
      statusLower.includes('closed won') ||
      statusLower.includes('finalize') ||
      statusLower.includes('finalized')
    );
  };

  const getMonthFromDate = (dateString: string): number => {
    try {
      const date = new Date(dateString);
      if (!isNaN(date.getTime())) {
        return date.getMonth();
      }
    } catch {
      // ignore
    }
    return new Date().getMonth();
  };

  const generateChartDataFromLeads = (leads: Lead[]): ChartData[] => {
    const monthNames = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    const monthCounts = new Array(12).fill(0);
    leads.forEach((lead) => {
      const monthIndex = getMonthFromDate(lead.createdDate);
      monthCounts[monthIndex]++;
    });
    return monthNames.map((month, index) => ({
      month,
      leads: monthCounts[index],
    }));
  };

 const fetchAllLeads = async (): Promise<Lead[]> => {
  try {
    const res: any = await LeadService.getPartnerAssignedLeads();

    // backend returns: { success: true, data: [...] }
    const items = Array.isArray(res?.data) ? res.data : [];

    const mapped = items.map(mapBackendToClientLead);

    console.log(`Fetched ${mapped.length} partner leads for dashboard`);
    return mapped;
  } catch (err) {
    console.error('Error fetching partner leads for dashboard:', err);
    return [];
  }
};


  const getRecentLeads = (leads: Lead[]): Lead[] =>
    leads
      .filter((lead) => !isLeadDone(lead))
      .sort((a, b) => {
        const dA = new Date(a.createdDate).getTime();
        const dB = new Date(b.createdDate).getTime();
        return dB - dA;
      })
      .slice(0, 3);

  const countPendingLeads = (leads: Lead[]): number =>
    leads.filter((lead) => !isLeadDone(lead)).length;

  const fetchDashboardData = async () => {
    setLoading(true);
    setRecentLeadsLoading(true);
    setError(null);
    try {
      const leadsData = await fetchAllLeads();

      if (leadsData.length === 0) {
        // you can keep your existing sample fallback here if you want
        setAllLeads([]);
        setChartData([]);
        setRecentLeads([]);
        setTotalLeads(0);
        setPendingLeads(0);
        setCurrentMonthLeads(0);
      } else {
        const chartData = generateChartDataFromLeads(leadsData);
        const recentLeads = getRecentLeads(leadsData);
        const total = leadsData.length;
        const pending = countPendingLeads(leadsData);
        const currentMonthIndex = new Date().getMonth();
        const currentMonthCount =
          chartData[currentMonthIndex]?.leads || 0;

        setAllLeads(leadsData);
        setChartData(chartData);
        setRecentLeads(recentLeads);
        setTotalLeads(total);
        setPendingLeads(pending);
        setCurrentMonthLeads(currentMonthCount);
      }
    } catch (err) {
      console.error('Error in fetchDashboardData:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRecentLeadsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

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

  const handleViewLead = (leadId: string) => {
    const lead =
      allLeads.find((l) => l.leadId === leadId) ||
      recentLeads.find((l) => l.leadId === leadId);
    if (lead) {
      setSelectedLead(lead);
      setModalMode('view');
      setShowModal(true);
    }
  };

  const handleSaveLead = (leadData: Partial<Lead>) => {
    console.log('Save lead:', leadData);
    setShowModal(false);
    setSelectedLead(null);
    fetchDashboardData();
  };

  const handleRefresh = () => {
    fetchDashboardData();
  };

  return (
    <div className="w-full h-screen bg-white flex overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden w-full">
        <DashboardHeader />
        <main className="flex-1 overflow-y-auto p-3 sm:p-4 w-full">
          <div className="flex justify-end mb-3 sm:mb-4">
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="px-3 py-1.5 sm:px-4 sm:py-2 bg-[#6938ef] text-white rounded-lg hover:opacity-90 transition-opacity text-xs sm:text-sm font-medium flex items-center gap-1 sm:gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span className="hidden sm:inline">Loading...</span>
                  <span className="sm:hidden">Load...</span>
                </>
              ) : (
                <>
                  <span className="hidden sm:inline">Refresh Data</span>
                  <span className="sm:hidden">Refresh</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3 mb-3 sm:mb-4">
            <KPICard
              title="Total Leads"
              value={totalLeads.toString()}
              description={`Year ${new Date().getFullYear()}`}
              icon=""
              trend={totalLeads > 0 ? 'up' : 'neutral'}
            />
            <KPICard
              title="Current Month"
              value={currentMonthLeads.toString()}
              description={new Date().toLocaleString('en-US', {
                month: 'long',
              })}
              icon=""
              trend={currentMonthLeads > 0 ? 'up' : 'neutral'}
            />
            <KPICard
              title="Pending"
              value={pendingLeads.toString()}
              description="Active leads (excluding done/completed)"
              icon=""
              trend="neutral"
            />
          </div>

          <div className="mb-4 sm:mb-5">
            <ChartSection
              data={chartData}
              loading={loading}
              error={error}
              onRetry={fetchDashboardData}
            />
          </div>

          <div className="bg-white rounded-lg sm:rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-4">
            <div className="p-3 sm:p-4 border-b border-gray-200">
              <h3 className="text-base sm:text-lg font-bold text-gray-900">
                Recent Leads
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">
                Latest lead activities
              </p>
            </div>

            {recentLeadsLoading ? (
              <div className="p-6 sm:p-8 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 border-2 sm:border-3 border-[#6938ef] border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="text-xs sm:text-sm text-gray-500 mt-2 sm:mt-3">
                    Loading recent leads...
                  </p>
                </div>
              </div>
            ) : recentLeads.length === 0 ? (
              <div className="p-6 sm:p-8 text-center">
                <p className="text-sm text-gray-500">
                  No recent leads found.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px]">
                  <thead>
                    <tr className="bg-gray-50 border-b-2 border-gray-200">
                      <th className="text-left py-2 px-3 sm:py-3 sm:px-4 text-xs sm:text-sm font-bold text-gray-700">
                        Lead ID
                      </th>
                      <th className="text-left py-2 px-3 sm:py-3 sm:px-4 text-xs sm:text-sm font-bold text-gray-700">
                        Lead Name
                      </th>
                      <th className="text-left py-2 px-3 sm:py-3 sm:px-4 text-xs sm:text-sm font-bold text-gray-700">
                        Type
                      </th>
                      <th className="text-left py-2 px-3 sm:py-3 sm:px-4 text-xs sm:text-sm font-bold text-gray-700">
                        Created Date
                      </th>
                      <th className="text-left py-2 px-3 sm:py-3 sm:px-4 text-xs sm:text-sm font-bold text-gray-700">
                        Status
                      </th>
                      <th className="text-left py-2 px-3 sm:py-3 sm:px-4 text-xs sm:text-sm font-bold text-gray-700">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentLeads.map((lead, index) => {
                      const statusColors = getStatusColor(lead.status);
                      return (
                        <tr
                          key={index}
                          className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                        >
                          <td className="py-2 px-3 sm:py-3 sm:px-4 text-xs sm:text-sm text-gray-900 font-semibold">
                            {lead.leadId}
                          </td>
                          <td className="py-2 px-3 sm:py-3 sm:px-4 text-xs sm:text-sm text-gray-900 font-semibold truncate max-w-[120px] sm:max-w-none">
                            {lead.leadName}
                          </td>
                          <td className="py-2 px-3 sm:py-3 sm:px-4">
                            <span
                              className="inline-block px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-xs font-bold"
                              style={{
                                backgroundColor:
                                  'rgba(247, 245, 254, 0.7)',
                                color: '#6938ef',
                              }}
                            >
                              {lead.type || 'Not specified'}
                            </span>
                          </td>
                          <td className="py-2 px-3 sm:py-3 sm:px-4 text-xs sm:text-sm text-gray-600 font-medium whitespace-nowrap">
                            {lead.createdDate || '-'}
                          </td>
                          <td className="py-2 px-3 sm:py-3 sm:px-4">
                            <span
                              className="inline-block px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-xs font-bold"
                              style={{
                                backgroundColor: statusColors.bg,
                                color: statusColors.text,
                              }}
                            >
                              {lead.status}
                            </span>
                          </td>
                          <td className="py-2 px-3 sm:py-3 sm:px-4">
                            <div className="flex gap-1 sm:gap-2">
                              <button
                                onClick={() => handleViewLead(lead.leadId)}
                                className="px-2 py-1 sm:px-3 sm:py-1.5 rounded text-xs sm:text-sm font-semibold transition-opacity hover:opacity-80 whitespace-nowrap"
                                style={{
                                  backgroundColor:
                                    'rgba(105, 56, 239, 0.7)',
                                  color: '#ffffff',
                                }}
                              >
                                <span className="hidden sm:inline">
                                  View
                                </span>
                                <span className="sm:hidden">👁</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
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
      />
    </div>
  );
};

export default Dashboard;