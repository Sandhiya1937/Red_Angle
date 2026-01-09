import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar/Sidebar';
import DashboardHeader from '../../components/DashboardHeader/DashboardHeader';
import KPICard from '../../components/KPICard/KPICard';
import { Download, ChevronLeft, ChevronRight } from 'lucide-react';
import { exportToExcel } from '../../utils/excelExport';

interface EarningsData {
  leadId: string;
  leadName: string;
  type: string;
  createdDate: string;
  projectValue: number;
  commissionPercent: number;
  earnings: number;
  status: 'Paid' | 'Unpaid' | 'Pending';
}

interface ApiResultItem {
  leadId: number;
  leadName: string;
  createdDate: string;
  projectValue: number;
  earning: number;
  status: string;
}

interface ApiResponse {
  success: boolean;
  message?: string;
  results: ApiResultItem[];
  totalEarnings: number;
}

const Earnings = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [earningsData, setEarningsData] = useState<EarningsData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const itemsPerPage = 5;

  const mapStatus = (status: string): 'Paid' | 'Unpaid' | 'Pending' => {
    const statusLower = status.toLowerCase();
    if (
      statusLower.includes('paid') ||
      statusLower === 'completed' ||
      statusLower === 'settled' ||
      statusLower === 'paid_out' ||
      statusLower === 'disbursed'
    ) {
      return 'Paid';
    } else if (
      statusLower.includes('unpaid') ||
      statusLower === 'due' ||
      statusLower === 'pending_payment' ||
      statusLower === 'not_paid'
    ) {
      return 'Unpaid';
    } else {
      return 'Pending';
    }
  };

  useEffect(() => {
    const fetchEarningsData = async () => {
      try {
        setLoading(true);
        setError(null);

        const token =
          localStorage.getItem('token') ||
          localStorage.getItem('authToken') ||
          '';

        if (!token) {
          throw new Error('No authentication token found. Please log in again.');
        }

        const response = await fetch('http://localhost:5000/api/leads/earnings', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          if (response.status === 401) {
            throw new Error('Authentication failed. Please log in again.');
          }
          throw new Error(
            `Failed to fetch earnings: ${response.status} ${response.statusText}`
          );
        }

        const result: ApiResponse = await response.json();
        console.log('API Response:', result);

        if (!result.success || !Array.isArray(result.results)) {
          setEarningsData([]);
          setError(result.message || 'No earnings data found.');
          return;
        }

        const dataArray = result.results;

        const transformedData: EarningsData[] = dataArray.map(
          (item: ApiResultItem, index: number) => {
            const projectValue = item.projectValue ?? 0;
            const commissionPercent = 2.0; // static for now
            const earnings =
              item.earning ?? Math.round((projectValue * commissionPercent) / 100);

            return {
              leadId: String(item.leadId ?? `LD-${1000 + index}`),
              leadName: item.leadName ?? 'Customer',
              type: 'Event', // adjust if you add type later
              createdDate: new Date(item.createdDate).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              }),
              projectValue,
              commissionPercent,
              earnings,
              status: mapStatus(item.status ?? 'pending'),
            };
          }
        );

        console.log('Transformed data:', transformedData);
        setEarningsData(transformedData);
      } catch (err) {
        console.error('Error fetching earnings data:', err);
        setError(
          err instanceof Error ? err.message : 'Failed to load earnings data'
        );
        setEarningsData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchEarningsData();
  }, []);

  const parseDateString = (dateStr: string): number => {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      const parts = dateStr.split(' ');
      if (parts.length === 3) {
        const monthNames = [
          'January',
          'February',
          'March',
          'April',
          'May',
          'June',
          'July',
          'August',
          'September',
          'October',
          'November',
          'December',
        ];
        const monthIndex = monthNames.indexOf(parts[0]);
        const day = parseInt(parts[1]);
        const year = parseInt(parts[2]);
        if (monthIndex !== -1 && !isNaN(day) && !isNaN(year)) {
          return new Date(year, monthIndex, day).getTime();
        }
      }
      return Date.now();
    }
    return date.getTime();
  };

  const sortByDate = (earnings: EarningsData[]) => {
    return [...earnings].sort((a, b) => {
      const dateA = parseDateString(a.createdDate);
      const dateB = parseDateString(b.createdDate);
      return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });
  };

  // Helper function to parse date strings
  // const parseDateString = (dateStr: string): number => {
  //   const date = new Date(dateStr);
  //   if (isNaN(date.getTime())) {
  //     // Fallback: parse custom format like "March 26 2025"
  //     const parts = dateStr.split(' ');
  //     if (parts.length === 3) {
  //       const monthNames = ["January", "February", "March", "April", "May", "June",
  //                         "July", "August", "September", "October", "November", "December"];
  //       const monthIndex = monthNames.indexOf(parts[0]);
  //       const day = parseInt(parts[1]);
  //       const year = parseInt(parts[2]);
  //       if (monthIndex !== -1 && !isNaN(day) && !isNaN(year)) {
  //         return new Date(year, monthIndex, day).getTime();
  //       }
  //     }
  //     return Date.now(); // Return current time as fallback
  //   }
  //   return date.getTime();
  // };

  const handleSortByDate = () => {
    setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    setCurrentPage(1);
  };

  const handleDownloadStatement = () => {
    if (earningsData.length === 0) {
      alert('No data available to download');
      return;
    }
    const sortedEarnings = sortByDate(earningsData);
    const excelData = sortedEarnings.map((earning) => ({
      'Lead ID': earning.leadId,
      'Lead Name': earning.leadName,
      Type: earning.type,
      'Created Date': earning.createdDate,
      'Project Value': earning.projectValue,
      'Commission %': earning.commissionPercent,
      Earnings: earning.earnings,
      Status: earning.status,
    }));

    exportToExcel(excelData, 'earnings_statement', [
      'Lead ID',
      'Lead Name',
      'Type',
      'Created Date',
      'Project Value',
      'Commission %',
      'Earnings',
      'Status',
    ]);
  };

  const sortedEarnings = sortByDate(earningsData);
  const totalPages = Math.ceil(sortedEarnings.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedEarnings = sortedEarnings.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const eligibleProjects = earningsData.length;
  const confirmedCommission = earningsData
    .filter((item) => item.status === 'Paid')
    .reduce((sum, item) => sum + item.earnings, 0);
  const pendingCommission = earningsData
    .filter((item) => item.status === 'Pending' || item.status === 'Unpaid')
    .reduce((sum, item) => sum + item.earnings, 0);

  const getStatusColor = (status: string) => {
    if (status === 'Paid') {
      return { bg: 'rgba(34, 197, 94, 0.2)', text: '#22c55e' };
    } else if (status === 'Unpaid') {
      return { bg: 'rgba(239, 68, 68, 0.2)', text: '#ef4444' };
    } else if (status === 'Pending') {
      return { bg: 'rgba(249, 115, 22, 0.2)', text: '#f97316' };
    }
    return { bg: 'rgba(105, 56, 239, 0.2)', text: '#6938ef' };
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="w-full h-screen bg-white flex overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden w-full">
          <DashboardHeader title="EARNINGS" />
          <main className="flex-1 overflow-auto p-4 w-full flex items-center justify-center">
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#6938ef] mb-4"></div>
              <div className="text-base font-semibold text-gray-600">
                Loading earnings data...
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen bg-white flex overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden w-full">
        <DashboardHeader title="EARNINGS" />

        <main className="flex-1 overflow-auto p-3 sm:p-4 w-full">
          {/* Top Section with Download Button */}
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-gray-900">
                Earnings
              </h1>
              <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
                Track your commissions and earnings
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleRefresh}
                className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors text-xs sm:text-sm whitespace-nowrap"
              >
                Refresh
              </button>
              <button
                onClick={handleDownloadStatement}
                className="px-3 py-1.5 bg-[#6938ef] text-white rounded-lg font-medium hover:bg-[#5a2dd4] transition-colors text-xs sm:text-sm whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                disabled={earningsData.length === 0}
              >
                <Download className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Download</span>
                <span className="sm:hidden">DL</span>
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-3 p-2 sm:p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div className="flex items-center">
                  <span className="text-red-600 font-medium text-xs sm:text-sm">
                    Note: {error}
                  </span>
                  <span className="ml-1 sm:ml-2 text-gray-600 text-xs">
                    (No data)
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 mb-3 sm:mb-4">
            <KPICard
              title="Eligible Projects"
              value={eligibleProjects}
              description={`Total projects`}
            />
            <KPICard
              title="Confirmed"
              value={`₹${formatCurrency(confirmedCommission)}`}
              description={`Paid earnings`}
            />
            <KPICard
  title="Pending"
  value={`₹${formatCurrency(pendingCommission)}`}
  description="Unpaid + Pending"
/>

          </div>

          {earningsData.length === 0 ? (
            <div className="bg-white rounded-lg sm:rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6 text-center">
              <div className="text-base sm:text-lg font-semibold text-gray-600 mb-1 sm:mb-2">
                No earnings data
              </div>
              <p className="text-gray-500 text-xs sm:text-sm mb-3 sm:mb-4">
                You haven't earned any commissions yet.
              </p>
              <button
                onClick={handleRefresh}
                className="px-3 py-1.5 sm:px-4 sm:py-2 bg-[#6938ef] text-white rounded-lg hover:bg-[#5a2dd4] transition-colors text-xs sm:text-sm"
              >
                Refresh Data
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-lg sm:rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-3 sm:p-4 border-b border-gray-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-gray-900">
                    Earnings Details
                  </h3>
                  <div className="text-xs sm:text-sm text-gray-600">
                    Total: {earningsData.length} records
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px]">
                  <thead>
                    <tr className="bg-gray-50 border-b-2 border-gray-200">
                      <th className="text-left py-2 px-3 text-xs sm:text-sm font-bold text-gray-700">
                        Lead ID
                      </th>
                      <th className="text-left py-2 px-3 text-xs sm:text-sm font-bold text-gray-700">
                        Lead Name
                      </th>
                      <th className="text-left py-2 px-3 text-xs sm:text-sm font-bold text-gray-700">
                        Type
                      </th>
                      <th className="text-left py-2 px-3 text-xs sm:text-sm font-bold text-gray-700">
                        <button
                          onClick={handleSortByDate}
                          className="flex items-center gap-0.5 hover:opacity-80 transition-opacity"
                        >
                          <span>Date</span>
                          <span className="text-xs">
                            {sortOrder === 'asc' ? '↑' : '↓'}
                          </span>
                        </button>
                      </th>
                      <th className="text-left py-2 px-3 text-xs sm:text-sm font-bold text-gray-700">
                        Value
                      </th>
                      <th className="text-left py-2 px-3 text-xs sm:text-sm font-bold text-gray-700">
                        Comm %
                      </th>
                      <th className="text-left py-2 px-3 text-xs sm:text-sm font-bold text-gray-700">
                        Earnings
                      </th>
                      <th className="text-left py-2 px-3 text-xs sm:text-sm font-bold text-gray-700">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedEarnings.map((earning, index) => {
                      const statusColors = getStatusColor(earning.status);
                      return (
                        <tr
                          key={`${earning.leadId}-${index}`}
                          className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                        >
                          <td className="py-2 px-3 text-xs sm:text-sm text-gray-900 font-semibold">
                            {earning.leadId}
                          </td>
                          <td className="py-2 px-3 text-xs sm:text-sm text-gray-900 font-semibold truncate max-w-[100px] sm:max-w-none">
                            {earning.leadName}
                          </td>
                          <td className="py-2 px-3">
                            <span
                              className="inline-block px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-xs font-bold"
                              style={{
                                backgroundColor: 'rgba(247, 245, 254, 0.7)',
                                color: '#6938ef',
                              }}
                            >
                              {earning.type}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-xs sm:text-sm text-gray-600 font-medium whitespace-nowrap">
                            {earning.createdDate}
                          </td>
                          <td className="py-2 px-3 text-xs sm:text-sm text-gray-600 font-medium">
                            ₹{formatCurrency(earning.projectValue)}
                          </td>
                          <td className="py-2 px-3 text-xs sm:text-sm text-gray-600 font-medium">
                            {earning.commissionPercent}%
                          </td>
                          <td className="py-2 px-3 text-xs sm:text-sm text-gray-600 font-medium">
                            ₹{formatCurrency(earning.earnings)}
                          </td>
                          <td className="py-2 px-3">
                            <span
                              className="inline-block px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-xs font-bold whitespace-nowrap"
                              style={{
                                backgroundColor: statusColors.bg,
                                color: statusColors.text,
                              }}
                            >
                              {earning.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between px-3 sm:px-4 py-2 sm:py-3 border-t border-gray-200 gap-2">
                  <div className="text-xs sm:text-sm text-gray-600">
                    Showing {startIndex + 1} to{' '}
                    {Math.min(startIndex + itemsPerPage, sortedEarnings.length)}{' '}
                    of {sortedEarnings.length}
                  </div>
                  <div className="flex items-center gap-1 sm:gap-2">
                    <button
                      onClick={() =>
                        setCurrentPage(Math.max(1, currentPage - 1))
                      }
                      disabled={currentPage === 1}
                      className="px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg transition-opacity disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-80 text-xs sm:text-sm font-medium flex items-center"
                      style={{
                        backgroundColor: 'rgba(105, 56, 239, 0.2)',
                        border: '1px solid rgba(105, 56, 239, 0.3)',
                        color: '#6938ef',
                      }}
                    >
                      <ChevronLeft className="w-3 h-3 sm:w-4 sm:h-4 mr-0.5 sm:mr-1" />
                      <span className="hidden sm:inline">Prev</span>
                      <span className="sm:hidden">P</span>
                    </button>
                    <div className="flex items-center gap-0.5 sm:gap-1">
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum;
                        if (totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`px-2 py-1 sm:px-3 sm:py-1.5 rounded text-xs sm:text-sm font-medium transition-opacity hover:opacity-80 ${
                              currentPage === pageNum
                                ? 'bg-[#6938ef] text-white'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      onClick={() =>
                        setCurrentPage(Math.min(totalPages, currentPage + 1))
                      }
                      disabled={currentPage === totalPages}
                      className="px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg transition-opacity disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-80 text-xs sm:text-sm font-medium flex items-center"
                      style={{
                        backgroundColor: 'rgba(105, 56, 239, 0.2)',
                        border: '1px solid rgba(105, 56, 239, 0.3)',
                        color: '#6938ef',
                      }}
                    >
                      <span className="hidden sm:inline">Next</span>
                      <span className="sm:hidden">N</span>
                      <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 ml-0.5 sm:ml-1" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Earnings;