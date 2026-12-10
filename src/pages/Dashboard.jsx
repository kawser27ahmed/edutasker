import UserInfo from "../components/UserInfo";
import React, { useEffect, useState } from "react";
import { MdAdminPanelSettings, MdKeyboardArrowDown, MdKeyboardArrowUp, MdKeyboardDoubleArrowUp, MdOutlinePendingActions, MdTaskAlt } from "react-icons/md";
import { FaArrowRight, FaAward, FaCalendarDay, FaChartArea, FaChartBar, FaCloudUploadAlt, FaComments, FaLayerGroup, FaTasks } from "react-icons/fa";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import moment from "moment";
import clsx from "clsx";

const BASE_URL = (import.meta.env.VITE_APP_BASE_URL || "http://localhost:5000") + "/api";
const getInitials = (name = "U") => name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

const PRIORITY_META = [
  { key: "high", label: "High", color: "#ef4444", gradId: "gradHigh", pill: "bg-red-50 text-red-600 border-red-100", dot: "bg-red-500" },
  { key: "medium", label: "Medium", color: "#f59e0b", gradId: "gradMedium", pill: "bg-amber-50 text-amber-600 border-amber-100", dot: "bg-amber-500" },
  { key: "normal", label: "Normal", color: "#3b82f6", gradId: "gradNormal", pill: "bg-blue-50 text-blue-600 border-blue-100", dot: "bg-blue-500" },
  { key: "low", label: "Low", color: "#10b981", gradId: "gradLow", pill: "bg-emerald-50 text-emerald-600 border-emerald-100", dot: "bg-emerald-500" },
];

const CustomTooltip = ({ active, payload, totalTasks }) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  const pct = totalTasks > 0 ? Math.round((item.total / totalTasks) * 100) : 0;

  return (
    <div className="bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl border border-slate-700 text-xs space-y-1">
      <div className="flex items-center gap-2 font-bold text-sm">
        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
        <span>{item.label} Priority</span>
      </div>
      <p className="text-slate-300">
        Tasks Count: <span className="font-extrabold text-white">{item.total}</span>
      </p>
      <p className="text-slate-300">
        Share of Total: <span className="font-extrabold text-emerald-400">{pct}%</span>
      </p>
    </div>
  );
};

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [chartType, setChartType] = useState("bar");
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${BASE_URL}/task/dashboard`, { credentials: "include" })
      .then((res) => res.json())
      .then((resData) => {
        setData(resData);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setIsLoading(false);
      });
  }, []);

  if (isLoading) return <div className="py-16 flex justify-center"><div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>;

  const totals = data?.tasks || {};
  const totalTasks = data?.totalTasks || 0;
  const completedTasks = totals["completed"] || 0;
  const inProgressTasks = totals["in progress"] || 0;
  const todoTasks = totals["todo"] || 0;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const rawGraph = Array.isArray(data?.graphData) ? data.graphData : [];
  const last10Task = Array.isArray(data?.last10Task) ? data.last10Task : [];
  const users = Array.isArray(data?.users) ? data.users : [];
  const memberTargetRoute = user?.isAdmin ? "/team" : "/classmates";

  const detailedGraphData = PRIORITY_META.map((p) => {
    const found = rawGraph.find((g) => g?.name?.toLowerCase() === p.key);
    const count = found ? found.total : 0;
    const share = totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0;
    return { ...p, name: p.label, total: count, share };
  });

  const stats = [
    { _id: "1", label: "TOTAL TASKS", total: totalTasks, icon: <FaLayerGroup />, gradient: "from-blue-600 to-indigo-600", badgeBg: "bg-blue-50 text-blue-600", subtitle: "All assigned work", link: "/tasks" },
    { _id: "2", label: "COMPLETED", total: completedTasks, icon: <MdTaskAlt />, gradient: "from-emerald-500 to-teal-600", badgeBg: "bg-emerald-50 text-emerald-600", subtitle: `${completionRate}% completion rate`, link: "/completed/completed" },
    { _id: "3", label: "IN PROGRESS", total: inProgressTasks, icon: <MdOutlinePendingActions />, gradient: "from-amber-500 to-orange-500", badgeBg: "bg-amber-50 text-amber-600", subtitle: "Currently active", link: "/in-progress/in progress" },
    { _id: "4", label: "TO DO", total: todoTasks, icon: <FaTasks />, gradient: "from-rose-500 to-pink-600", badgeBg: "bg-rose-50 text-rose-600", subtitle: "Pending to start", link: "/todo/todo" },
  ];

  const ICONS = { high: <MdKeyboardDoubleArrowUp />, medium: <MdKeyboardArrowUp />, low: <MdKeyboardArrowDown /> };

  return (
    <div className="h-full py-2 space-y-6">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 p-6 text-white shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-white/15 px-3 py-1 rounded-full text-xs font-semibold mb-2">
              <FaCalendarDay /><span>{moment().format("dddd, DD MMMM YYYY")}</span><span>|</span><span>{user?.isAdmin ? "Instructor / Admin" : "Student Portal"}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold">Welcome back, {user?.name || "User"}!</h1>
            <p className="text-sm text-blue-100 mt-1">{user?.isAdmin ? "Monitor student submissions, track course progress, and manage tasks." : "Stay on top of your deadlines, submit assignments, and collaborate with classmates."}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to={user?.isAdmin ? "/admin-submissions" : "/submissions"} className="bg-white text-blue-700 hover:bg-blue-50 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition">
              {user?.isAdmin ? <FaAward /> : <FaCloudUploadAlt />}{user?.isAdmin ? "Review Submissions" : "My Submissions"}
            </Link>
            <Link to={user?.isAdmin ? "/admin-reports" : "/chat"} className="bg-white/15 hover:bg-white/25 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition">
              {user?.isAdmin ? <MdAdminPanelSettings className="text-base" /> : <FaComments />}{user?.isAdmin ? "View Reports" : "Class Chat"}
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat) => (
          <div key={stat._id} onClick={() => navigate(stat.link)} className="group cursor-pointer bg-white p-5 rounded-2xl shadow-sm border border-gray-100 transition-all hover:-translate-y-1 hover:shadow-md flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold tracking-wider text-gray-400 uppercase">{stat.label}</p>
                <h3 className="text-3xl font-extrabold text-gray-800 mt-1.5 group-hover:text-blue-600 transition-colors">{stat.total}</h3>
              </div>
              <div className={clsx("w-12 h-12 rounded-2xl bg-gradient-to-br flex items-center justify-center text-white text-xl shadow-md transition-transform group-hover:scale-110", stat.gradient)}>{stat.icon}</div>
            </div>
            <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between">
              <span className={clsx("text-[11px] font-semibold px-2.5 py-0.5 rounded-full", stat.badgeBg)}>{stat.subtitle}</span>
              <span className="text-xs text-gray-400 group-hover:text-blue-600 flex items-center gap-1 font-medium">Open <FaArrowRight className="text-[10px]" /></span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h4 className="text-lg font-bold text-gray-800">Tasks Priority Analytics</h4>
              <p className="text-xs text-gray-400">Detailed breakdown across High, Medium, Normal & Low priority levels</p>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
              <button
                onClick={() => setChartType("bar")}
                className={clsx(
                  "px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition",
                  chartType === "bar" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-800"
                )}
              >
                <FaChartBar /> Bar
              </button>
              <button
                onClick={() => setChartType("area")}
                className={clsx(
                  "px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition",
                  chartType === "area" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-800"
                )}
              >
                <FaChartArea /> Trend
              </button>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={240}>
            {chartType === "bar" ? (
              <BarChart data={detailedGraphData} margin={{ top: 20, right: 20, left: -15, bottom: 5 }}>
                <defs>
                  <linearGradient id="gradHigh" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity={1} />
                    <stop offset="100%" stopColor="#f87171" stopOpacity={0.75} />
                  </linearGradient>
                  <linearGradient id="gradMedium" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity={1} />
                    <stop offset="100%" stopColor="#fbbf24" stopOpacity={0.75} />
                  </linearGradient>
                  <linearGradient id="gradNormal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={1} />
                    <stop offset="100%" stopColor="#60a5fa" stopOpacity={0.75} />
                  </linearGradient>
                  <linearGradient id="gradLow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={1} />
                    <stop offset="100%" stopColor="#34d399" stopOpacity={0.75} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#334155", fontSize: 12, fontWeight: 700 }} />
                <YAxis allowDecimals={false} domain={[0, (dataMax) => Math.max(dataMax, 1)]} axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <Tooltip cursor={{ fill: "#f8fafc" }} content={<CustomTooltip totalTasks={totalTasks} />} />
                <Bar
                  dataKey="total"
                  radius={[10, 10, 6, 6]}
                  maxBarSize={56} minPointSize={6}
                  background={{ fill: "#f8fafc", radius: 10 }}
                  onClick={() => navigate("/tasks")}
                  className="cursor-pointer"
                >
                  {detailedGraphData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={`url(#${entry.gradId})`} />
                  ))}
                  <LabelList dataKey="total" position="top" style={{ fill: "#334155", fontSize: 12, fontWeight: 800 }} />
                </Bar>
              </BarChart>
            ) : (
              <AreaChart data={detailedGraphData} margin={{ top: 20, right: 20, left: -15, bottom: 5 }}>
                <defs>
                  <linearGradient id="areaPriority" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#334155", fontSize: 12, fontWeight: 700 }} />
                <YAxis allowDecimals={false} domain={[0, (dataMax) => Math.max(dataMax, 1)]} axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <Tooltip content={<CustomTooltip totalTasks={totalTasks} />} />
                <Area type="monotone" dataKey="total" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#areaPriority)" />
              </AreaChart>
            )}
          </ResponsiveContainer>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 pt-3 border-t border-gray-100">
            {detailedGraphData.map((item) => (
              <div
                key={item.key}
                onClick={() => navigate("/tasks")}
                className={clsx("cursor-pointer p-2.5 rounded-xl border flex items-center justify-between transition hover:scale-[1.02]", item.pill)}
              >
                <div className="flex items-center gap-2">
                  <span className={clsx("w-2.5 h-2.5 rounded-full", item.dot)} />
                  <div>
                    <p className="text-[11px] font-bold leading-none">{item.label}</p>
                    <p className="text-[10px] opacity-75 mt-0.5">{item.share}% share</p>
                  </div>
                </div>
                <span className="text-sm font-extrabold">{item.total}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div>
            <h4 className="text-lg font-bold text-gray-800">Completion Progress</h4>
            <p className="text-xs text-gray-400 mt-0.5">Overall task workflow status</p>
            <div className="mt-6 flex items-end justify-between">
              <span className="text-4xl font-extrabold text-gray-800">{completionRate}%</span>
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">{completedTasks} of {totalTasks} Done</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-3 mt-3 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-emerald-500 h-3 rounded-full transition-all duration-500" style={{ width: `${completionRate}%` }} />
            </div>
          </div>
          <div className="space-y-3 mt-6 pt-4 border-t border-gray-100 text-xs">
            <div className="flex items-center justify-between"><span className="flex items-center gap-2 font-medium text-gray-600"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Completed</span><span className="font-bold text-gray-800">{completedTasks}</span></div>
            <div className="flex items-center justify-between"><span className="flex items-center gap-2 font-medium text-gray-600"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> In Progress</span><span className="font-bold text-gray-800">{inProgressTasks}</span></div>
            <div className="flex items-center justify-between"><span className="flex items-center gap-2 font-medium text-gray-600"><span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> To Do</span><span className="font-bold text-gray-800">{todoTasks}</span></div>
          </div>
        </div>
      </div>

      <div className="w-full flex flex-col lg:flex-row gap-5">
        <div className="w-full lg:w-2/3 bg-white p-5 shadow-sm border border-gray-100 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <div onClick={() => navigate("/tasks")} className="cursor-pointer group">
              <h4 className="text-lg font-bold text-gray-800 group-hover:text-blue-600 transition">Recent Tasks</h4>
              <p className="text-xs text-gray-400">Click any row to open task details & submissions</p>
            </div>
            <Link to="/tasks" className="text-xs font-semibold text-blue-600 hover:bg-blue-100 bg-blue-50 px-3 py-1.5 rounded-full flex items-center gap-1 transition">
              View All <FaArrowRight className="text-[10px]" />
            </Link>
          </div>
          <div className="overflow-visible">
            <table className="w-full">
              <thead className="border-b border-gray-100 bg-slate-50/70">
                <tr className="text-gray-600 text-left text-xs uppercase">
                  <th className="py-3 px-3">Task Title</th>
                  <th className="py-3 px-3">Priority</th>
                  <th className="py-3 px-3">Team</th>
                  <th className="py-3 px-3 hidden md:table-cell">Created At</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {last10Task.length === 0 ? (<tr><td colSpan="5" className="py-8 text-center text-sm text-gray-400">No tasks available</td></tr>) : (
                  last10Task.map((task, id) => (
                    <tr
                      key={task?._id || id}
                      onClick={() => navigate(`/task/${task._id}`)}
                      className="group cursor-pointer hover:bg-blue-50/70 transition-all"
                    >
                      <td className="py-3.5 px-3 font-semibold text-sm text-gray-800 group-hover:text-blue-600 transition">
                        {task.title}
                      </td>
                      <td className="py-3.5 px-3 capitalize text-xs font-semibold">
                        <span className="inline-flex items-center gap-1">{ICONS[task.priority]} {task.priority}</span>
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="flex">
                          {task.team?.map((m, idx) => (
                            <div key={idx} className="-mr-1.5"><UserInfo user={m} /></div>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 hidden md:table-cell text-xs text-gray-500">
                        {moment(task?.date).fromNow()}
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 opacity-75 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all">
                          Open <FaArrowRight className="text-[10px]" />
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {user?.isAdmin ? (
          <div className="w-full lg:w-1/3 bg-white p-5 shadow-sm border border-gray-100 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <div onClick={() => navigate(memberTargetRoute)} className="cursor-pointer group">
                <h4 className="text-lg font-bold text-gray-800 group-hover:text-purple-600 transition">Active Members</h4>
                <p className="text-xs text-gray-400">Click to manage team & users</p>
              </div>
              <Link to={memberTargetRoute} className="text-xs font-bold bg-purple-50 hover:bg-purple-100 text-purple-600 px-3 py-1.5 rounded-full flex items-center gap-1 transition">
                {users.length} Users <FaArrowRight className="text-[10px]" />
              </Link>
            </div>
            <div className="space-y-2">
              {users.map((u, idx) => (
                <div
                  key={u?._id || idx}
                  onClick={() => navigate(memberTargetRoute)}
                  className="group cursor-pointer flex items-center justify-between p-2.5 rounded-xl hover:bg-purple-50/70 border border-transparent hover:border-purple-100 transition-all"
                >
                  <div className="flex items-center gap-2.5">
                    <div className=""><UserInfo user={u} sizeClass="w-9 h-9 text-xs" bgClass="bg-indigo-600" /></div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800 group-hover:text-purple-700 transition">{u.name}</p>
                      <p className="text-[11px] text-gray-400">{u.role}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={clsx("px-2 py-0.5 rounded-full text-[11px] font-semibold", u?.isActive ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700")}>
                      {u?.isActive ? "Active" : "Disabled"}
                    </span>
                    <FaArrowRight className="text-[10px] text-gray-300 group-hover:text-purple-600 group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="w-full lg:w-1/3 bg-white p-5 shadow-sm border border-gray-100 rounded-2xl">
            {(() => {
              const upcomingEvents = last10Task
                .filter((t) => t?.stage !== "completed")
                .slice(0, 5);
              return (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <div onClick={() => navigate("/tasks")} className="cursor-pointer group">
                      <h4 className="text-lg font-bold text-gray-800 group-hover:text-blue-600 transition">
                        Upcoming Events
                      </h4>
                      <p className="text-xs text-gray-400">Deadlines, presentations & coursework</p>
                    </div>
                    <Link
                      to="/tasks"
                      className="text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-600 px-3 py-1.5 rounded-full flex items-center gap-1 transition"
                    >
                      {upcomingEvents.length} Events <FaArrowRight className="text-[10px]" />
                    </Link>
                  </div>

                  <div className="space-y-2.5">
                    {upcomingEvents.length === 0 ? (
                      <div className="py-8 text-center bg-slate-50/70 rounded-2xl border border-dashed border-slate-200">
                        <FaCalendarDay className="mx-auto text-2xl text-blue-400 mb-1.5" />
                        <p className="text-xs font-bold text-slate-600">No upcoming events right now</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">All assigned deadlines are up to date!</p>
                      </div>
                    ) : (
                      upcomingEvents.map((ev, idx) => {
                        const eventDate = ev?.date ? moment(ev.date) : moment();
                        return (
                          <div
                            key={ev?._id || idx}
                            onClick={() => navigate(`/task/${ev._id}`)}
                            className="group cursor-pointer flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50/60 hover:bg-blue-50/70 border border-slate-100 hover:border-blue-200 transition-all"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex flex-col items-center justify-center shrink-0 shadow-xs">
                                <span className="text-[9px] font-extrabold uppercase leading-none">
                                  {eventDate.format("MMM")}
                                </span>
                                <span className="text-sm font-black leading-tight">
                                  {eventDate.format("DD")}
                                </span>
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-slate-800 group-hover:text-blue-600 truncate transition">
                                  {ev.title}
                                </p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-[11px] font-medium text-slate-500 capitalize">
                                    {ev.stage || "Scheduled"}
                                  </span>
                                  <span className="text-slate-300">•</span>
                                  <span className="text-[11px] font-semibold text-blue-600">
                                    {eventDate.fromNow()}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span
                                className={clsx(
                                  "px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase",
                                  ev?.priority === "high"
                                    ? "bg-rose-100 text-rose-700"
                                    : ev?.priority === "medium"
                                    ? "bg-amber-100 text-amber-700"
                                    : "bg-blue-100 text-blue-700"
                                )}
                              >
                                {ev?.priority || "normal"}
                              </span>
                              <FaArrowRight className="text-[10px] text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;








