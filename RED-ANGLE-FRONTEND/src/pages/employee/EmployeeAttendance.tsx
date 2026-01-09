// src/pages/employee/EmployeeAttendance.tsx
import { useEffect, useMemo, useState, useCallback } from "react";
import apiClient from "../../Services/apiClient";
import Sidebar from "../../components/Sidebar/Sidebar";
import Header from "../../components/Header/Header";
import * as XLSX from "xlsx";

/* ================= TYPES ================= */

interface AttendanceApiItem {
  date: string;
  checkIn?: string | null;
  checkOut?: string | null;
}

interface AttendanceRow {
  inTime: string;
  outTime: string;
  hours: string;
  status: "In Progress" | "Completed";
  badgeClass: string;
}

/* ================= HELPERS ================= */

const formatTime = (time?: string | null): string => {
  if (!time) return "--:--";
  return new Date(time).toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
};

const calculateDuration = (start?: string | null, end?: string | null) => {
  if (!start) return "--";
  const startMs = new Date(start).getTime();
  const endMs = end ? new Date(end).getTime() : Date.now();
  const diff = endMs - startMs;
  if (diff <= 0) return "--";

  const hrs = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);

  return `${hrs.toString().padStart(2, "0")}h ${mins
    .toString()
    .padStart(2, "0")}m ${secs.toString().padStart(2, "0")}s`;
};

const getMonthRange = (year: number, month: number) => {
  const from = new Date(year, month - 1, 1);
  const to = new Date(year, month, 0);
  return {
    from: from.toISOString().split("T")[0],
    to: to.toISOString().split("T")[0],
  };
};

/* ================= COMPONENT ================= */

const EmployeeAttendance = () => {
  const [attendance, setAttendance] = useState<AttendanceApiItem[]>([]);
  const [punchIn, setPunchIn] = useState<string | null>(null);
  const [punchOut, setPunchOut] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [, tick] = useState(0);

  const todayKey = new Date().toISOString().split("T")[0];

  const [selectedMonth, setSelectedMonth] = useState(
    new Date().getMonth() + 1
  );
  const [selectedYear, setSelectedYear] = useState(
    new Date().getFullYear()
  );

  /* ================= FETCH ATTENDANCE ================= */

  const fetchAttendance = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/attendance/me", {
        params: { from: "2020-01-01", to: todayKey },
      });

      const records: AttendanceApiItem[] = res.data?.attendance ?? [];
      setAttendance(records);

      const today = records.find((r) => r.date.startsWith(todayKey));
      setPunchIn(today?.checkIn ?? null);
      setPunchOut(today?.checkOut ?? null);
    } catch {
      setAttendance([]);
      setPunchIn(null);
      setPunchOut(null);
    } finally {
      setLoading(false);
    }
  }, [todayKey]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  useEffect(() => {
    if (!punchIn || punchOut) return;
    const id = setInterval(() => tick((v) => v + 1), 1000);
    return () => clearInterval(id);
  }, [punchIn, punchOut]);

  /* ================= ACTIONS ================= */

  const handlePunchIn = async () => {
    if (actionLoading || punchIn) return;
    setActionLoading(true);
    await apiClient.post("/attendance/checkin", {
      timestamp: new Date().toISOString(),
    });
    await fetchAttendance();
    setActionLoading(false);
  };

  const handlePunchOut = async () => {
    if (actionLoading || !punchIn || punchOut) return;
    setActionLoading(true);
    await apiClient.post("/attendance/checkout", {
      timestamp: new Date().toISOString(),
    });
    await fetchAttendance();
    setActionLoading(false);
  };

  /* ================= EXCEL DOWNLOAD ================= */

const downloadAttendanceExcel = async () => {
  try {
    const { from, to } = getMonthRange(selectedYear, selectedMonth);

    const res = await apiClient.get("/attendance/me/download", {
      params: { from, to },
      responseType: "blob",
    });

    const blob = new Blob([res.data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance-${selectedYear}-${selectedMonth}.xlsx`;
    a.click();
    window.URL.revokeObjectURL(url);
  } catch (err) {
    console.error(err);
    alert("Failed to download attendance report");
  }
};

  /* ================= TODAY ROW ================= */

  const todayRow: AttendanceRow | null = useMemo(() => {
    if (!punchIn) return null;
    const inProgress = punchIn && !punchOut;

    return {
      inTime: formatTime(punchIn),
      outTime: formatTime(punchOut),
      hours: calculateDuration(punchIn, punchOut),
      status: inProgress ? "In Progress" : "Completed",
      badgeClass: inProgress
        ? "bg-blue-50 text-blue-700 border-blue-200"
        : "bg-slate-100 text-slate-700 border-slate-300",
    };
  }, [punchIn, punchOut]);

  /* ================= UI ================= */

  return (
    <div className="fixed inset-0 flex bg-slate-50 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />

        <main className="flex-1 overflow-y-auto px-10 py-8 space-y-10">

          {/* FILTER + DOWNLOAD */}
          <div className="flex justify-end gap-3">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="border rounded px-3 py-2 text-sm"
            >
              {[
                "Jan","Feb","Mar","Apr","May","Jun",
                "Jul","Aug","Sep","Oct","Nov","Dec",
              ].map((m, i) => (
                <option key={i} value={i + 1}>{m}</option>
              ))}
            </select>

            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="border rounded px-3 py-2 text-sm"
            >
              {[0,1,2,3,4].map((i) => {
                const y = new Date().getFullYear() - i;
                return <option key={y} value={y}>{y}</option>;
              })}
            </select>

            <button
              onClick={downloadAttendanceExcel}
              className="px-5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium hover:bg-slate-100"
            >
              Download Attendance Report
            </button>
          </div>

          {/* ACTION CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <ActionCard title="Punch In" time={formatTime(punchIn)}>
              {!punchIn && (
                <button
                  onClick={handlePunchIn}
                  disabled={actionLoading}
                  className="px-8 py-3 rounded-lg bg-blue-600 text-white"
                >
                  Punch In
                </button>
              )}
            </ActionCard>

            <ActionCard title="Punch Out" time={formatTime(punchOut)}>
              {punchIn && !punchOut && (
                <button
                  onClick={handlePunchOut}
                  disabled={actionLoading}
                  className="px-8 py-3 rounded-lg bg-slate-800 text-white"
                >
                  Punch Out
                </button>
              )}
            </ActionCard>
          </div>

          {/* TODAY TABLE */}
          <section>
            <h2 className="text-lg font-semibold mb-4">
              Today’s Attendance
            </h2>

            <div className="bg-white rounded-xl border overflow-hidden">
              <div className="grid grid-cols-5 px-6 py-3 bg-slate-100 text-sm">
                <span>Date</span>
                <span>In</span>
                <span>Out</span>
                <span>Hours</span>
                <span className="text-right">Status</span>
              </div>

              {todayRow && (
                <div className="grid grid-cols-5 px-6 py-4 text-sm">
                  <span>Today</span>
                  <span>{todayRow.inTime}</span>
                  <span>{todayRow.outTime}</span>
                  <span>{todayRow.hours}</span>
                  <span className="justify-self-end">
                    <span className={`px-4 py-1 rounded-full border ${todayRow.badgeClass}`}>
                      {todayRow.status}
                    </span>
                  </span>
                </div>
              )}
            </div>
          </section>

        </main>
      </div>
    </div>
  );
};

/* ================= UI PART ================= */

const ActionCard = ({
  title,
  time,
  children,
}: {
  title: string;
  time: string;
  children?: React.ReactNode;
}) => (
  <div className="rounded-xl border bg-white p-6 shadow-sm">
    <p className="text-sm uppercase text-slate-500">{title}</p>
    <h2 className="text-3xl font-semibold mt-4">{time}</h2>
    {children && <div className="mt-6">{children}</div>}
  </div>
);

export default EmployeeAttendance;
