import React, { useState } from "react";
import { FaExclamationTriangle, FaSearch, FaTrashAlt, FaTrashRestore, FaArrowLeft } from "react-icons/fa";
import { MdDeleteForever, MdKeyboardArrowDown, MdKeyboardArrowUp, MdKeyboardDoubleArrowUp, MdRestore } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import moment from "moment";
import clsx from "clsx";
import { useGetAllTaskQuery } from "../redux/slices/api/taskApiSlice";

const BASE_URL = (import.meta.env.VITE_APP_BASE_URL || "http://localhost:5000") + "/api";

const ICONS = {
  high: <MdKeyboardDoubleArrowUp />,
  medium: <MdKeyboardArrowUp />,
  low: <MdKeyboardArrowDown />,
};

const Trash = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [confirmModal, setConfirmModal] = useState(null);
  const [processing, setProcessing] = useState(false);

  const { data, isLoading, refetch } = useGetAllTaskQuery({
    strQuery: "",
    isTrashed: "true",
    search: "",
  });

  if (isLoading) {
    return (
      <div className="py-16 flex justify-center items-center">
        <div className="w-10 h-10 border-4 border-rose-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const trashedTasks = Array.isArray(data?.tasks) ? data.tasks : [];

  const filteredTasks = trashedTasks.filter((t) => {
    const matchesSearch =
      !searchTerm.trim() ||
      t?.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority =
      priorityFilter === "all" ||
      t?.priority?.toLowerCase() === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  const executeAction = async () => {
    if (!confirmModal) return;
    const { type, id } = confirmModal;
    setProcessing(true);

    try {
      const targetId = id || "all";
      const res = await fetch(
        `${BASE_URL}/task/delete-restore/${targetId}?actionType=${type}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );
      const result = await res.json();
      if (result.status) {
        toast.success(result.message || "Action completed successfully!");
        refetch();
      } else {
        toast.error(result.message || "Operation failed");
      }
    } catch (err) {
      toast.error("Server error while updating trash");
    } finally {
      setProcessing(false);
      setConfirmModal(null);
    }
  };

  return (
    <div className="w-full space-y-5">
      {/* Modern Header Banner */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 text-white flex items-center justify-center text-xl shadow-md shadow-rose-500/20 shrink-0">
            <FaTrashAlt />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl md:text-2xl font-extrabold text-gray-800">
                Trash & Recovery Center
              </h1>
              <span className="bg-rose-50 text-rose-600 text-xs font-extrabold px-3 py-0.5 rounded-full">
                {trashedTasks.length} {trashedTasks.length === 1 ? "Item" : "Items"}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Restore accidentally deleted tasks or permanently remove them from database
            </p>
          </div>
        </div>

        {trashedTasks.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                setConfirmModal({
                  type: "restoreAll",
                  title: "Restore All Trashed Tasks?",
                  message: `All ${trashedTasks.length} trashed tasks will be moved back to active tasks.`,
                  btnText: "Yes, Restore All",
                  isDanger: false,
                })
              }
              className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer"
            >
              <MdRestore className="text-base" /> Restore All
            </button>

            <button
              type="button"
              onClick={() =>
                setConfirmModal({
                  type: "deleteAll",
                  title: "Empty Entire Trash?",
                  message: `This will permanently delete all ${trashedTasks.length} tasks. This action cannot be undone.`,
                  btnText: "Delete All Forever",
                  isDanger: true,
                })
              }
              className="bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-md shadow-rose-500/20 transition cursor-pointer"
            >
              <MdDeleteForever className="text-base" /> Empty Trash
            </button>
          </div>
        )}
      </div>

      {/* Search & Filter Bar */}
      {trashedTasks.length > 0 && (
        <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search deleted tasks..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-700 outline-none focus:bg-white focus:border-rose-500 transition"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            <span className="text-[11px] font-bold text-gray-400 uppercase mr-1">Priority:</span>
            {[
              { id: "all", label: "All", active: "bg-slate-800 text-white" },
              { id: "high", label: "High", active: "bg-red-600 text-white" },
              { id: "medium", label: "Medium", active: "bg-amber-500 text-white" },
              { id: "low", label: "Low", active: "bg-emerald-600 text-white" },
            ].map((p) => (
              <button
                type="button"
                key={p.id}
                onClick={() => setPriorityFilter(p.id)}
                className={clsx(
                  "px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer",
                  priorityFilter === p.id
                    ? p.active
                    : "bg-slate-100 text-gray-600 hover:bg-slate-200"
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Trashed Tasks List or Polished Empty State */}
      {trashedTasks.length === 0 ? (
        <div className="bg-white p-14 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center text-2xl">
            <FaTrashRestore />
          </div>
          <h3 className="text-lg font-extrabold text-gray-800">Trash is Clean & Empty</h3>
          <p className="text-xs text-gray-400 max-w-sm">
            No deleted tasks found. Any task you move to trash from the Tasks board will appear here for safe recovery.
          </p>
          <button
            type="button"
            onClick={() => navigate("/tasks")}
            className="mt-2 inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition cursor-pointer"
          >
            <FaArrowLeft className="text-[10px]" /> Back to Active Tasks
          </button>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl shadow-sm border border-gray-100 text-center space-y-2">
          <p className="text-base font-bold text-gray-700">No trashed tasks match your search</p>
          <p className="text-xs text-gray-400">Try resetting the search keyword or priority filter</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50/80 border-b border-gray-100">
              <tr className="text-left text-xs uppercase text-gray-500">
                <th className="py-3.5 px-4">Task Title</th>
                <th className="py-3.5 px-4">Priority</th>
                <th className="py-3.5 px-4">Stage</th>
                <th className="py-3.5 px-4 hidden md:table-cell">Modified On</th>
                <th className="py-3.5 px-4 text-right">Recovery Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredTasks.map((task) => (
                <tr key={task._id} className="hover:bg-rose-50/30 transition">
                  <td className="py-3.5 px-4 font-bold text-sm text-gray-800">
                    {task.title}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={clsx(
                        "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold capitalize",
                        task.priority === "high"
                          ? "bg-red-50 text-red-600"
                          : task.priority === "medium"
                          ? "bg-amber-50 text-amber-600"
                          : "bg-emerald-50 text-emerald-600"
                      )}
                    >
                      {ICONS[task.priority]} {task.priority}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize bg-slate-100 text-slate-700">
                      {task.stage}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 hidden md:table-cell text-xs text-gray-500">
                    {moment(task.updatedAt || task.date).format("DD MMM, YYYY")}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmModal({
                            type: "restore",
                            id: task._id,
                            title: "Restore This Task?",
                            message: `"${task.title}" will be restored back to your active tasks list.`,
                            btnText: "Restore Task",
                            isDanger: false,
                          })
                        }
                        className="inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 hover:border-emerald-600 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
                      >
                        <MdRestore className="text-sm" /> Restore
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setConfirmModal({
                            type: "delete",
                            id: task._id,
                            title: "Delete Permanently?",
                            message: `"${task.title}" will be erased forever. You cannot recover it later.`,
                            btnText: "Delete Forever",
                            isDanger: true,
                          })
                        }
                        className="inline-flex items-center gap-1.5 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 hover:border-rose-600 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
                      >
                        <MdDeleteForever className="text-sm" /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Interactive Confirmation Dialog */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-gray-100 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div
                className={clsx(
                  "w-11 h-11 rounded-full flex items-center justify-center text-lg shrink-0",
                  confirmModal.isDanger
                    ? "bg-rose-100 text-rose-600"
                    : "bg-emerald-100 text-emerald-600"
                )}
              >
                {confirmModal.isDanger ? <FaExclamationTriangle /> : <MdRestore className="text-2xl" />}
              </div>
              <div>
                <h3 className="text-base font-extrabold text-gray-800">{confirmModal.title}</h3>
                <p className="text-xs text-gray-500 mt-0.5">{confirmModal.message}</p>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-gray-100">
              <button
                type="button"
                disabled={processing}
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={processing}
                onClick={executeAction}
                className={clsx(
                  "px-4 py-2 rounded-xl text-xs font-bold text-white shadow-sm transition cursor-pointer",
                  confirmModal.isDanger
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-emerald-600 hover:bg-emerald-700"
                )}
              >
                {processing ? "Processing..." : confirmModal.btnText}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Trash;
