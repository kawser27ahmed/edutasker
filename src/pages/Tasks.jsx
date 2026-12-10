import UserInfo from "../components/UserInfo";
import React, { useEffect, useState } from "react";
import { FaArrowRight, FaLayerGroup, FaList, FaPlus, FaSearch, FaTimes } from "react-icons/fa";
import { MdGridView, MdKeyboardArrowDown, MdKeyboardArrowUp, MdKeyboardDoubleArrowUp } from "react-icons/md";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import moment from "moment";
import clsx from "clsx";
import BoardView from "../components/BoardView";
import { useGetAllTaskQuery } from "../redux/slices/api/taskApiSlice";

const BASE_URL = (import.meta.env.VITE_APP_BASE_URL || "http://localhost:5000") + "/api";

const getInitials = (name = "U") =>
  name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

const ICONS = {
  high: <MdKeyboardDoubleArrowUp />,
  medium: <MdKeyboardArrowUp />,
  low: <MdKeyboardArrowDown />,
};

const Tasks = () => {
  const params = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [teamUsers, setTeamUsers] = useState([]);
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");

  // Create Task Modal States
  const [title, setTitle] = useState("");
  const [stage, setStage] = useState("todo");
  const [priority, setPriority] = useState("normal");
  const [date, setDate] = useState(moment().format("YYYY-MM-DD"));
  const [selectedTeam, setSelectedTeam] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [gradeMap, setGradeMap] = useState({});
  const [savingSubId, setSavingSubId] = useState(null);

  const status = params?.status || "";

  const { data, isLoading, refetch } = useGetAllTaskQuery({
    strQuery: status,
    isTrashed: "",
    search: "",
  });

  useEffect(() => {
    if (user?.isAdmin) {
      fetch(`${BASE_URL}/user/get-team`, { credentials: "include" })
        .then((r) => r.json())
        .then((d) => setTeamUsers(Array.isArray(d) ? d : d?.users || []))
        .catch(() => {});
    }
  }, [user]);

  const toggleMember = (id) => {
    setSelectedTeam((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return toast.error("Task title is required");
    setSubmitting(true);
    try {
      const res = await fetch(`${BASE_URL}/task/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title,
          stage,
          priority,
          date,
          team: selectedTeam.length > 0 ? selectedTeam : [user?._id],
        }),
      });
      const result = await res.json();
      if (result.status) {
        toast.success(result.message || "Task created successfully!");
        setTitle("");
        setSelectedTeam([]);
        setOpen(false);
        refetch();
      } else {
        toast.error(result.message || "Failed to create task");
      }
    } catch (err) {
      toast.error("Server error while creating task");
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-16 flex justify-center items-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const allTasks = Array.isArray(data?.tasks) ? data.tasks : [];
  const filteredTasks = allTasks.filter((t) => {
    const matchesSearch =
      !searchTerm.trim() ||
      t?.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority =
      priorityFilter === "all" ||
      t?.priority?.toLowerCase() === priorityFilter;
    return matchesSearch && matchesPriority;
  });

    const handleInlineGrade = async (taskId, sub) => {
    const entry = gradeMap[sub._id] || {};
    const grade = entry.grade !== undefined ? entry.grade : sub.grade || "";
    const feedback = entry.feedback !== undefined ? entry.feedback : sub.feedback || "";
    if (!String(grade).trim()) return toast.error("Enter marks or grade first.");

    setSavingSubId(sub._id);
    try {
      const res = await fetch(`${BASE_URL}/task/grade/${taskId}/${sub._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ grade, feedback }),
      });
      const result = await res.json();
      if (!res.ok || !result.status) throw new Error(result.message || "Failed to save grade");
      toast.success("Grade & feedback saved!");
      refetch();
    } catch (err) {
      toast.error(err.message || "Error saving grade");
    } finally {
      setSavingSubId(null);
    }
  };

  const isReviewMode = user?.isAdmin && status?.toLowerCase() === "completed";
  const pageTitle = isReviewMode ? "Submission Review & Grading" : status ? `${status} Tasks` : "Course Tasks & Assignments";

  return (
    <div className="w-full space-y-5">
      {/* Modern Header Banner */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center text-xl shadow-md shadow-blue-500/20 shrink-0">
            <FaLayerGroup />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl md:text-2xl font-extrabold text-gray-800 capitalize">
                {pageTitle}
              </h1>
              <span className="bg-blue-50 text-blue-600 text-xs font-extrabold px-3 py-0.5 rounded-full">
                {filteredTasks.length} {filteredTasks.length === 1 ? "Task" : "Tasks"}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Organize, filter, and track coursework progress across stages
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSelected(0)}
              className={clsx(
                "px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer",
                selected === 0
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-800"
              )}
            >
              <MdGridView className="text-base" /> Board View
            </button>
            <button
              type="button"
              onClick={() => setSelected(1)}
              className={clsx(
                "px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer",
                selected === 1
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-800"
              )}
            >
              <FaList className="text-xs" /> List View
            </button>
          </div>

          {!status && user?.isAdmin && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-md shadow-blue-500/20 transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              <FaPlus /> Create Task
            </button>
          )}
        </div>
      </div>

      {/* Interactive Search & Priority Filter Bar */}
      <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter tasks by title..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-700 outline-none focus:bg-white focus:border-blue-500 transition"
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

            {/* Instructor Submission Review & Grading Panel */}
      {isReviewMode && (
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-indigo-100 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-extrabold text-slate-800">
                Student Submissions & Grading Queue
              </h2>
              <p className="text-xs text-slate-500">
                Download student files, review links, and assign marks & feedback directly
              </p>
            </div>
            <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-purple-100 text-purple-700">
              {filteredTasks.reduce((acc, t) => acc + (t?.submissions?.length || 0), 0)} Total Submissions
            </span>
          </div>

          {filteredTasks.some((t) => (t?.submissions?.length || 0) > 0) ? (
            <div className="space-y-4">
              {filteredTasks
                .filter((t) => (t?.submissions?.length || 0) > 0)
                .map((task) => (
                  <div
                    key={task._id}
                    className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => navigate(/task/)}
                        className="text-sm font-extrabold text-blue-700 hover:underline cursor-pointer"
                      >
                        {task.title}
                      </button>
                      <span className="text-xs font-bold text-slate-500">
                        {task.submissions.length} submission(s)
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {task.submissions.map((sub, idx) => (
                        <div
                          key={sub._id || idx}
                          className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-extrabold text-slate-800">
                                {sub?.submittedBy?.name || "Student"}
                              </span>
                              {sub?.grade ? (
                                <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                                  Graded: {sub.grade}
                                </span>
                              ) : (
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                                  Needs Grading
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              {sub?.fileData && (
                                <a
                                  href={sub.fileData}
                                  download={sub.fileName || "submission-file"}
                                  className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 hover:bg-blue-200"
                                >
                                  Download {sub.fileName || "File"}
                                </a>
                              )}
                              {sub?.link && (
                                <a
                                  href={sub.link}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                                >
                                  Open Link
                                </a>
                              )}
                            </div>
                          </div>

                          {sub?.note && (
                            <p className="text-xs text-slate-600">{sub.note}</p>
                          )}

                          {sub?._id && (
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1">
                              <input
                                type="text"
                                placeholder="Marks / Grade (e.g. 90/100 or A+)"
                                value={
                                  gradeMap[sub._id]?.grade !== undefined
                                    ? gradeMap[sub._id].grade
                                    : sub.grade || ""
                                }
                                onChange={(e) =>
                                  setGradeMap((prev) => ({
                                    ...prev,
                                    [sub._id]: { ...prev[sub._id], grade: e.target.value },
                                  }))
                                }
                                className="sm:col-span-3 px-3 py-1.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-blue-500"
                              />
                              <input
                                type="text"
                                placeholder="Feedback comment..."
                                value={
                                  gradeMap[sub._id]?.feedback !== undefined
                                    ? gradeMap[sub._id].feedback
                                    : sub.feedback || ""
                                }
                                onChange={(e) =>
                                  setGradeMap((prev) => ({
                                    ...prev,
                                    [sub._id]: { ...prev[sub._id], feedback: e.target.value },
                                  }))
                                }
                                className="sm:col-span-6 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-blue-500"
                              />
                              <button
                                type="button"
                                disabled={savingSubId === sub._id}
                                onClick={() => handleInlineGrade(task._id, sub)}
                                className="sm:col-span-3 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-60"
                              >
                                {savingSubId === sub._id ? "Saving..." : "Submit Grade"}
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 py-3">
              No student submissions uploaded on completed tasks yet. Open any task to review submissions as they arrive.
            </p>
          )}
        </div>
      )}

      {/* Content View */}
      {filteredTasks.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl shadow-sm border border-gray-100 text-center space-y-2">
          <p className="text-base font-bold text-gray-700">No tasks match your filter</p>
          <p className="text-xs text-gray-400">Try clearing your search or switching priority filters</p>
        </div>
      ) : selected === 0 ? (
        <BoardView tasks={filteredTasks} />
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50/80 border-b border-gray-100">
              <tr className="text-left text-xs uppercase text-gray-500">
                <th className="py-3.5 px-4">Task Title</th>
                <th className="py-3.5 px-4">Stage</th>
                <th className="py-3.5 px-4">Priority</th>
                <th className="py-3.5 px-4">Team</th>
                <th className="py-3.5 px-4">Due Date</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredTasks.map((task) => (
                <tr
                  key={task._id}
                  onClick={() => navigate(`/task/${task._id}`)}
                  className="group cursor-pointer hover:bg-blue-50/60 transition"
                >
                  <td className="py-3.5 px-4 font-bold text-sm text-gray-800 group-hover:text-blue-600">
                    {task.title}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize bg-blue-50 text-blue-700">
                      {task.stage}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1 text-xs font-bold capitalize text-gray-700">
                      {ICONS[task.priority]} {task.priority}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex">
                      {task.team?.map((m, idx) => (
                        <div key={m?._id || idx} className="-mr-1.5">
                          <UserInfo
                            user={m}
                            sizeClass="w-7 h-7 text-[11px]"
                            bgClass={["bg-indigo-600", "bg-blue-600", "bg-emerald-600", "bg-purple-600"][idx % 4]}
                          />
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-gray-500">
                    {moment(task.date).format("DD MMM, YYYY")}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-600">
                      Open <FaArrowRight className="text-[10px]" />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Built-in Create Task Modal */}
      {open && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            style={{ padding: "28px" }}
            className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200/80 space-y-6 animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center text-lg font-extrabold shadow-md shadow-blue-200 shrink-0">
                  +
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                    Create New Task / Assignment
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Set task stage, priority, deadline, and assign students or team members
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-5">
              {/* Task Title */}
              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                  Task / Assignment Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Final Project Presentation & Report Submission"
                  style={{ padding: "12px 16px" }}
                  className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-2xl text-sm font-medium text-slate-800 outline-none transition-all"
                />
              </div>

              {/* Interactive Stage Selector */}
              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                  Workflow Stage
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: "todo", label: "To Do", dot: "bg-rose-500", activeCls: "border-rose-500 bg-rose-50/70 text-rose-700 ring-2 ring-rose-500/15" },
                    { value: "in progress", label: "In Progress", dot: "bg-amber-500", activeCls: "border-amber-500 bg-amber-50/70 text-amber-700 ring-2 ring-amber-500/15" },
                    { value: "completed", label: "Completed", dot: "bg-emerald-500", activeCls: "border-emerald-500 bg-emerald-50/70 text-emerald-700 ring-2 ring-emerald-500/15" },
                  ].map((item) => {
                    const isSelected = stage === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setStage(item.value)}
                        style={{ padding: "11px 14px" }}
                        className={clsx(
                          "flex items-center justify-center gap-2 rounded-2xl border text-xs font-extrabold transition-all cursor-pointer",
                          isSelected
                            ? item.activeCls
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        )}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full ${item.dot}`} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Priority & Due Date Row */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-7">
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                    Priority Level
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { value: "high", label: "High", activeCls: "border-rose-500 bg-rose-600 text-white shadow-sm shadow-rose-200" },
                      { value: "medium", label: "Medium", activeCls: "border-amber-500 bg-amber-500 text-white shadow-sm shadow-amber-200" },
                      { value: "normal", label: "Normal", activeCls: "border-blue-600 bg-blue-600 text-white shadow-sm shadow-blue-200" },
                      { value: "low", label: "Low", activeCls: "border-emerald-600 bg-emerald-600 text-white shadow-sm shadow-emerald-200" },
                    ].map((p) => {
                      const active = priority === p.value;
                      return (
                        <button
                          key={p.value}
                          type="button"
                          onClick={() => setPriority(p.value)}
                          style={{ padding: "10px 8px" }}
                          className={clsx(
                            "rounded-xl border text-xs font-extrabold transition-all cursor-pointer",
                            active
                              ? p.activeCls
                              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                          )}
                        >
                          {p.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="sm:col-span-5">
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                    Submission Due Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    style={{ padding: "10px 14px" }}
                    className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-blue-500 rounded-xl text-xs font-bold text-slate-700 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Assign Students / Team Interactive Cards */}
              {teamUsers.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                      Assign Students / Team ({selectedTeam.length} selected)
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedTeam.length === teamUsers.length) {
                          teamUsers.forEach((m) => toggleMember(m._id));
                        } else {
                          teamUsers.forEach((m) => {
                            if (!selectedTeam.includes(m._id)) toggleMember(m._id);
                          });
                        }
                      }}
                      className="text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
                    >
                      {selectedTeam.length === teamUsers.length ? "Clear All" : "Select All"}
                    </button>
                  </div>

                  <div
                    style={{ padding: "12px" }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-44 overflow-y-auto bg-slate-50/80 rounded-2xl border border-slate-200/70"
                  >
                    {teamUsers.map((member) => {
                      const active = selectedTeam.includes(member._id);
                      const initials = (member.name || "U")
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2);
                      return (
                        <button
                          type="button"
                          key={member._id}
                          onClick={() => toggleMember(member._id)}
                          style={{ padding: "10px 12px" }}
                          className={clsx(
                            "flex items-center justify-between gap-2.5 rounded-xl border text-left transition-all cursor-pointer",
                            active
                              ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-200/70"
                              : "bg-white border-slate-200/80 text-slate-700 hover:border-blue-300 hover:bg-blue-50/40"
                          )}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={clsx(
                                "w-8 h-8 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0",
                                active ? "bg-white/20 text-white" : "bg-indigo-100 text-indigo-700"
                              )}
                            >
                              {initials}
                            </span>
                            <div className="truncate">
                              <p className="text-xs font-bold truncate">{member.name}</p>
                              <p
                                className={clsx(
                                  "text-[10px] truncate",
                                  active ? "text-blue-100" : "text-slate-400"
                                )}
                              >
                                {member.role || member.title || member.email || "Student"}
                              </p>
                            </div>
                          </div>

                          <span
                            className={clsx(
                              "w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0",
                              active
                                ? "bg-white text-blue-600"
                                : "border border-slate-300 text-transparent"
                            )}
                          >
                            ✓
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Footer Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  style={{ padding: "10px 20px" }}
                  className="rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{ padding: "10px 24px" }}
                  className="rounded-xl text-xs font-extrabold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-200/80 disabled:opacity-60 transition-all cursor-pointer"
                >
                  {submitting ? "Creating Task..." : "Create & Assign Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;





