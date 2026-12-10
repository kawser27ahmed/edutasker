import UserInfo from "./UserInfo";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import clsx from "clsx";
import { MdEdit, MdKeyboardArrowDown, MdKeyboardArrowUp, MdKeyboardDoubleArrowUp, MdOutlineMessage } from "react-icons/md";
import { FaArrowRight, FaCalendarAlt, FaListUl, FaPaperclip } from "react-icons/fa";
import { AddTask, TaskDialog } from "./tasks";

const STAGES = [
  { key: "todo", label: "To Do", dot: "bg-blue-600", badge: "bg-blue-100 text-blue-700", border: "border-t-blue-600" },
  { key: "in progress", label: "In Progress", dot: "bg-amber-500", badge: "bg-amber-100 text-amber-700", border: "border-t-amber-500" },
  { key: "completed", label: "Completed", dot: "bg-emerald-600", badge: "bg-emerald-100 text-emerald-700", border: "border-t-emerald-600" },
];

const PRIORITY_BADGE = {
  high: { label: "High Priority", style: "bg-red-50 text-red-600 border-red-100", icon: <MdKeyboardDoubleArrowUp /> },
  medium: { label: "Medium Priority", style: "bg-amber-50 text-amber-600 border-amber-100", icon: <MdKeyboardArrowUp /> },
  normal: { label: "Normal Priority", style: "bg-blue-50 text-blue-600 border-blue-100", icon: <MdKeyboardArrowUp /> },
  low: { label: "Low Priority", style: "bg-emerald-50 text-emerald-600 border-emerald-100", icon: <MdKeyboardArrowDown /> },
};

const BoardView = ({ tasks = [] }) => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [editTask, setEditTask] = useState(null);

  return (
    <>
      <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-5">
        {STAGES.map((stage) => {
          const stageTasks = tasks.filter((t) => t?.stage?.toLowerCase() === stage.key);
          return (
            <div
              key={stage.key}
              className={`bg-slate-100/75 p-3.5 rounded-2xl border border-gray-200/80 border-t-4 ${stage.border} flex flex-col gap-3 min-h-[340px]`}
            >
              <div className="flex items-center justify-between px-1 py-1">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${stage.dot}`} />
                  <h3 className="text-sm font-extrabold text-gray-700 uppercase tracking-wide">
                    {stage.label}
                  </h3>
                </div>
                <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${stage.badge}`}>
                  {stageTasks.length}
                </span>
              </div>

              <div className="flex flex-col gap-3.5">
                {stageTasks.length === 0 ? (
                  <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center text-xs text-gray-400">
                    No tasks in {stage.label}
                  </div>
                ) : (
                  stageTasks.map((task) => {
                    const pKey = task?.priority?.toLowerCase() || "normal";
                    const pMeta = PRIORITY_BADGE[pKey] || PRIORITY_BADGE.normal;
                    const subCount = task?.subTasks?.length || 0;

                    return (
                      <div
                        key={task._id}
                        onClick={() => navigate(`/task/${task._id}`)}
                        className="group cursor-pointer bg-white p-4 rounded-xl shadow-xs border border-gray-100 hover:border-blue-300 hover:shadow-md hover:-translate-y-0.5 transition-all space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={clsx("inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border", pMeta.style)}>
                            {pMeta.icon} {pMeta.label}
                          </span>

                          <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                            {user?.isAdmin && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setEditTask(task)}
                                  title="Edit Task"
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-600 text-blue-600 hover:text-white text-[11px] font-bold transition-colors cursor-pointer"
                                >
                                  <MdEdit className="text-xs" />
                                  <span>Edit</span>
                                </button>
                                <TaskDialog task={task} />
                              </>
                            )}
                            {!user?.isAdmin && (
                              <span
                                onClick={() => navigate(`/task/${task._id}`)}
                                className="text-[11px] font-semibold text-blue-600 opacity-0 group-hover:opacity-100 flex items-center gap-1 transition"
                              >
                                Details <FaArrowRight className="text-[9px]" />
                              </span>
                            )}
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${stage.dot}`} />
                            <h4 className="font-bold text-sm text-gray-800 group-hover:text-blue-600 transition line-clamp-1">
                              {task.title}
                            </h4>
                          </div>
                          <p className="text-[11px] text-gray-400 mt-1 flex items-center gap-1.5">
                            <FaCalendarAlt className="text-[10px]" />
                            {moment(task?.date).format("DD MMM, YYYY")}
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between">
                          <div className="flex items-center gap-3 text-xs text-gray-500 font-medium">
                            <span className="inline-flex items-center gap-1">
                              <MdOutlineMessage /> {task?.activities?.length || 0}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <FaPaperclip className="text-[11px]" /> {task?.assets?.length || 0}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <FaListUl className="text-[11px]" /> {subCount}
                            </span>
                          </div>

                          <div className="flex">
                            {task?.team?.map((m, idx) => (
                              <div key={m?._id || idx} className="-mr-1.5">
                                <UserInfo
                                  user={m}
                                  sizeClass="w-7 h-7 text-[10px]"
                                  bgClass={["bg-blue-600", "bg-indigo-600", "bg-emerald-600", "bg-amber-600"][idx % 4]}
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {editTask && (
        <AddTask
          open={Boolean(editTask)}
          setOpen={(val) => {
            if (!val) setEditTask(null);
          }}
          task={editTask}
        />
      )}
    </>
  );
};

export default BoardView;
