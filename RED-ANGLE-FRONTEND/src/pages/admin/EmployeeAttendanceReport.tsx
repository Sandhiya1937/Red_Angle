import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Download,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import * as XLSX from "xlsx";

import Sidebar from "../../components/Sidebar/Sidebar";
import Header from "../../components/Header/Header";
import api from "../../Services/apiClient";

interface AttendanceRecord {
  id: string;
  serialNo: number;
  name: string;
  date: string;
  month: string;
  punchIn: string;
  punchOut: string;
  totalHours: string;
  status: "Present" | "Absent";
}

interface AvailableReport {
  id: string;
  reportName: string;
}

interface SummaryState {
  totalEmployees: number;
  presentCount: number;
  absentCount: number;
  date: string;
}

const EmployeeAttendanceReport = () => {
  const navigate = useNavigate();

  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedReport, setSelectedReport] =
    useState<string>("employee");
  const [sortOrder, setSortOrder] =
    useState<"asc" | "desc">("asc");
  const itemsPerPage = 8;

  const [availableReports] = useState<AvailableReport[]>([
    {
      id: "employee",
      reportName: "Employee Attendance Report",
    },
    { id: "client", reportName: "Clients Report" },
    { id: "invoice", reportName: "Invoice" },
  ]);

  const [attendanceRecords, setAttendanceRecords] =
    useState<AttendanceRecord[]>([]);
  const [summary, setSummary] = useState<SummaryState>({
    totalEmployees: 0,
    presentCount: 0,
    absentCount: 0,
    date: "",
  });
  const [loading, setLoading] = useState(false);

  const year = 2025;
  const month = 12;
  const monthLabel = "Dec 2025";
  const selectedDate = new Date().toISOString().split("T")[0];

  const formatDateOnly = (value: string | null) =>
    value
      ? new Date(value).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
      : "-";

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // 1) daily summary
        const dailyRes = await api.get("/employees/report/daily");
        const report = dailyRes.data?.report;
        setSummary({
          totalEmployees: report?.totalEmployees ?? 0,
          presentCount: report?.presentCount ?? 0,
          absentCount: report?.absentCount ?? 0,
          date: report?.date ?? "",
        });

        // 2) all employees
        const empRes = await api.get("/employees");
        const empWrapper = empRes.data?.employees;
        const employeesRaw: any[] = Array.isArray(
          empWrapper?.employees
        )
          ? empWrapper.employees
          : [];

        const records: AttendanceRecord[] = [];

        for (let i = 0; i < employeesRaw.length; i++) {
          const emp = employeesRaw[i];
          const employeeId = emp.employeeId;
          if (!employeeId) continue;

          const firstName = emp.firstName ?? "";
          const lastName = emp.lastName ?? "";
          const name =
            `${firstName} ${lastName}`.trim() ||
            `Employee ${employeeId}`;

          let presentDays = 0;

          let punchIn = "-";
          let punchOut = "-";
          let totalHours = "-";
          let status: "Present" | "Absent" = "Absent";

          try {
           const dailyAtt = await api.get(
    `/attendance/${employeeId}/date`,
    {
      params: { date: selectedDate },
    }
  );
             const record = dailyAtt.data?.attendance;
           if (record) {
    punchIn = record.checkIn
      ? new Date(record.checkIn).toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      : "-";

    punchOut = record.checkOut
      ? new Date(record.checkOut).toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      : "-";

    totalHours = record.totalHours ?? "-";
    status = record.checkIn ? "Present" : "Absent";
  }
} catch {
  // no attendance for this date
}


         

          records.push({
  id: String(employeeId),
  serialNo: records.length + 1,
  name,
  date: formatDateOnly(selectedDate),
  month: monthLabel,
  punchIn,
  punchOut,
  totalHours,
  status,
});
        }

        setAttendanceRecords(records);
        setCurrentPage(1);
      } catch (err) {
        console.error("Failed to fetch attendance report", err);
        setAttendanceRecords([]);
        setSummary({
          totalEmployees: 0,
          presentCount: 0,
          absentCount: 0,
          date: "",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredRecords = attendanceRecords.filter((record) =>
    record.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  const sortedRecords = [...filteredRecords].sort((a, b) => {
    const dateA = a.date;
    const dateB = b.date;
    if (dateA === dateB) return 0;
    return sortOrder === "asc"
      ? dateA.localeCompare(dateB)
      : dateB.localeCompare(dateA);
  });

  const totalPages = Math.ceil(
    sortedRecords.length / itemsPerPage
  );
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentRecords = sortedRecords.slice(
    startIndex,
    endIndex
  );

  const handleReportClick = (reportId: string) => {
    setSelectedReport(reportId);

    if (reportId === "client") {
      navigate("/admin/report/client");
    } else if (reportId === "invoice") {
      navigate("/admin/report/invoice");
    } else {
      navigate("/admin/report/employee-attendance");
    }
  };

  const getStatusColor = (status: string) => {
    if (status === "Present")
      return "bg-green-100 text-green-800";
    return "bg-red-100 text-red-800";
  };

  const handleSortByDate = () => {
    setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  const handleExportToExcel = () => {
    const worksheetData = sortedRecords.map((record, index) => ({
      "S.No": index + 1,
      Name: record.name,
      "Month / Date": record.date,
      "Punch In": record.punchIn,
      "Punch Out": record.punchOut,
      "Total Hours": record.totalHours,
      Status: record.status,
    }));
    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Employee Attendance"
    );
    XLSX.writeFile(workbook, "EmployeeAttendanceReport.xlsx");
  };

  return (
    <div className="fixed inset-0 w-full h-full bg-gray-50 flex overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden w-full min-w-0">
        <Header />

        <main className="flex-1 overflow-y-auto p-3 sm:p-4 w-full">
          {/* Title row */}
          <div className="flex justify-between mb-3">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">
              All Employees Attendance Monthly
            </h1>
          </div>

          {/* Available Reports dropdown row (like Quotation) */}
          <div className="mb-4 flex items-center gap-3">
            <label className="text-sm font-semibold">
              Available Reports:
            </label>
            <select
              value={selectedReport}
              onChange={(e) =>
                handleReportClick(e.target.value)
              }
              className="border rounded px-3 py-2 text-sm w-72"
            >
              {availableReports.map((report) => (
                <option key={report.id} value={report.id}>
                  {report.reportName}
                </option>
              ))}
            </select>
          </div>

          {/* Daily summary line */}
          {summary.date && (
            <p className="text-xs text-gray-600 mb-3">
              Daily summary date:{" "}
              <span className="font-medium">
                {formatDateOnly(summary.date)}
              </span>
            </p>
          )}

          {/* Search and actions */}
          <div className="bg-white rounded-xl shadow-md p-3 border border-gray-100 mb-4">
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by employee name"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pl-8 pr-3 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6938ef] text-xs"
                />
              </div>
              <button
                onClick={handleSortByDate}
                className="px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-1.5 text-xs"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                Sort by month{" "}
                {sortOrder === "asc" ? "↑" : "↓"}
              </button>
              <button
                onClick={handleExportToExcel}
                className="px-2.5 py-1.5 bg-gradient-to-r from-[#6938ef] to-[#5a2dd4] text-white rounded-md font-medium hover:from-[#5a2dd4] hover:to-[#4a23c3] transition-all shadow-sm text-xs flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Download Excel
              </button>
            </div>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="bg-white rounded-xl shadow-md border border-gray-100 p-3">
              <p className="text-xs text-gray-600 mb-1">
                Total Employees (API)
              </p>
              <p className="text-lg font-bold text-[#6938ef]">
                {summary.totalEmployees}
              </p>
            </div>
            <div className="bg-white rounded-xl shadow-md border border-gray-100 p-3">
              <p className="text-xs text-gray-600 mb-1">
                Present (daily summary)
              </p>
              <p className="text-lg font-bold text-[#6938ef]">
                {summary.presentCount}
              </p>
            </div>
            <div className="bg-white rounded-xl shadow-md border border-gray-100 p-3">
              <p className="text-xs text-gray-600 mb-1">
                Absent (daily summary)
              </p>
              <p className="text-lg font-bold text-[#6938ef]">
                {summary.absentCount}
              </p>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ backgroundColor: "#e6edf5" }}>
                    {[
                      "S.No",
                      "Name",
                      "Month",
                      "Punch In",
                      "Punch Out",
                      "Total Hours",
                      "Status",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left text-xs font-bold text-gray-900"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr>
                      <td
                        colSpan={8}
                        className="text-center py-6 text-xs text-gray-500"
                      >
                        Loading attendance...
                      </td>
                    </tr>
                  )}
                  {!loading &&
                    currentRecords.map((record) => (
                      <tr
                        key={record.id}
                        className="border-b border-gray-100 hover:bg-gray-50"
                      >
                        <td className="px-4 py-3 text-xs text-gray-900">
                          {String(record.serialNo).padStart(
                            2,
                            "0"
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-900">
                          {record.name}
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-900">
                          {record.date}
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-900">
                          {record.punchIn}
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-900">
                          {record.punchOut}
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-900">
                          {record.totalHours}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${getStatusColor(
                              record.status
                            )}`}
                          >
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  {!loading && !currentRecords.length && (
                    <tr>
                      <td
                        colSpan={8}
                        className="text-center py-6 text-xs text-gray-500"
                      >
                        No records found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-white rounded-xl shadow-md p-3 border border-gray-100 mt-4">
              <div className="flex items-center justify-end gap-2">
                <div className="text-xs text-gray-600">
                  {startIndex + 1}-
                  {Math.min(
                    endIndex,
                    sortedRecords.length
                  )}{" "}
                  of {sortedRecords.length}
                </div>
                <button
                  onClick={() =>
                    setCurrentPage((prev) =>
                      Math.max(1, prev - 1)
                    )
                  }
                  disabled={currentPage === 1}
                  className="text-gray-600 disabled:opacity-50"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() =>
                    setCurrentPage((prev) =>
                      Math.min(totalPages, prev + 1)
                    )
                  }
                  disabled={currentPage === totalPages}
                  className="text-gray-600 disabled:opacity-50"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default EmployeeAttendanceReport;