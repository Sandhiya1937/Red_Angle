import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar/Sidebar";
import Header from "../../components/Header/Header";
import apiClient from "../../Services/apiClient";

/* ================= TYPES ================= */

type TaskStatus = "ToDo" | "InProgress" | "InReview" | "Approved";

interface TaskItem {
  id: string;
  leadId?: number | string;
  leadName?: string;
  sno: string;
  task: string;
  assignee: string;
  avatar: string;
  due: string;
  estimate: string;
  status: TaskStatus;
}

/* ================= HELPERS ================= */

const mapStageToStatus = (stage?: string): TaskStatus => {
  if (!stage) return "ToDo";

  switch (stage.toLowerCase()) {
    case "lead":
      return "ToDo";
    case "quotation":
      return "InProgress";
    case "confirmation":
      return "InReview";
    case "finalised":
    case "finalized":
    case "completed":
      return "Approved";
    default:
      return "ToDo";
  }
};

/* ================= COMPONENT ================= */

const TaskBoard: React.FC = () => {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const handleView = useCallback(
    (leadId?: number | string) => {
      if (!leadId) return;
      navigate(`/employee/leads/${leadId}/overview`);
    },
    [navigate]
  );

  useEffect(() => {
    const controller = new AbortController();

    const fetchTasks = async () => {
      try {
        const response = await apiClient.get("/leads/tasks/my", {
          signal: controller.signal as any,
        });

        const data: any[] = Array.isArray(response.data?.data)
          ? response.data.data
          : [];

        const mappedTasks: TaskItem[] = data.map(
          (task: any, index: number) => ({
            id: String(task.taskId ?? index),
            leadId: task.lead?.leadId,
            leadName:
              `${task.lead?.firstName ?? ""} ${task.lead?.lastName ?? ""}`.trim() ||
              "—",
            sno: String(index + 1).padStart(2, "0."),
            task: task.taskName ?? "",
            assignee: task.assignedBy?.role ?? "-",
            avatar: "https://i.pravatar.cc/150?img=12",
            due: task.dueDate
              ? new Date(task.dueDate).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : "-",
            estimate: task.estimatedDuration
              ? `${task.estimatedDuration}h`
              : "-",
            status: mapStageToStatus(task.lead?.currentStage),
          })
        );

        setTasks(mappedTasks);
      } catch (err) {
        console.error("Failed to fetch tasks", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
    return () => controller.abort();
  }, []);

  return (
    <div className="fixed inset-0 flex bg-white overflow-hidden">
      <Sidebar forceOpen />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />

        <div className="flex-1 overflow-y-auto p-10 space-y-8">

          {/* ================= HEADER ================= */}
          <div className="bg-[#EEF3F9] rounded-full px-6 py-3">
            <div className="grid grid-cols-12 text-sm font-semibold text-gray-700">
              <div className="col-span-1">S.NO</div>
              <div className="col-span-3">Lead Name</div>
              <div className="col-span-3">Task</div>
              <div className="col-span-2">Assigned By</div>
              <div className="col-span-1">Due</div>
              <div className="col-span-1 text-center">Status</div>
              <div className="col-span-1 text-right">Action</div>
            </div>
          </div>

          {loading && (
            <div className="text-center py-10 text-gray-500">
              Loading tasks
            </div>
          )}

          {!loading && tasks.length === 0 && (
            <div className="text-center py-10 text-gray-500">
              No tasks assigned
            </div>
          )}

          {/* ================= ROWS ================= */}
          <div className="space-y-6">
            {!loading &&
              tasks.map((task) => (
                <div
                  key={task.id}
                  className="grid grid-cols-12 items-center bg-white rounded-2xl px-6 py-4 shadow"
                >
                  <div className="col-span-1 font-semibold">
                    {task.sno}
                  </div>

                  <div className="col-span-3 font-medium text-gray-800 truncate">
                    {task.leadName}
                  </div>

                  <div className="col-span-3 font-medium truncate">
                    {task.task}
                  </div>

                  <div className="col-span-2 flex items-center gap-2">
                    <img
                      src={task.avatar}
                      alt="avatar"
                      className="w-7 h-7 rounded-full"
                    />
                    <span className="text-sm truncate">
                      {task.assignee}
                    </span>
                  </div>

                  <div className="col-span-1 text-sm">
                    {task.due}
                  </div>

                  <div className="col-span-1 flex justify-center">
                    <span
                      className={`px-3 py-1 rounded-full text-xs border ${
                        task.status === "ToDo"
                          ? "border-gray-400 text-gray-600"
                          : task.status === "InProgress"
                          ? "border-yellow-400 text-yellow-600"
                          : task.status === "InReview"
                          ? "border-orange-400 text-orange-600"
                          : "border-green-400 text-green-600"
                      }`}
                    >
                      {task.status}
                    </span>
                  </div>

                  <div className="col-span-1 flex justify-end">
                    <button
                      onClick={() => handleView(task.leadId)}
                      className="text-purple-600 hover:underline font-medium text-sm"
                    >
                      View
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskBoard;
