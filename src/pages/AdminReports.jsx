import React, { useEffect, useState } from "react";
import { FaChartBar, FaCheckCircle, FaClock, FaUsers } from "react-icons/fa";
import { Loading, Title } from "../components";
import { useGetAllTaskQuery } from "../redux/slices/api/taskApiSlice";

const BASE_URL = (import.meta.env.VITE_APP_BASE_URL || "http://localhost:5000") + "/api";

const AdminReports = () => {
  const { data, isLoading } = useGetAllTaskQuery({ strQuery: "", isTrashed: "", search: "" });
  const [members, setMembers] = useState([]);

  useEffect(() => {
    fetch(`${BASE_URL}/extra/classmates`, { credentials: "include" })
      .then((res) => res.json())
      .then((d) => {
        if (d.status) setMembers(d.users.filter((u) => !u.isAdmin));
      })
      .catch(console.error);
  }, []);

  if (isLoading) return <div className="py-10"><Loading /></div>;

  const tasks = data?.tasks || [];
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.stage === "completed").length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <FaChartBar className="text-blue-600 text-2xl" />
        <Title title="Analytics & Student Performance Reports" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-xl shadow-md border-l-4 border-blue-600">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase">Active Students</span>
            <FaUsers className="text-blue-600 text-xl" />
          </div>
          <p className="text-3xl font-extrabold text-gray-800 mt-2">{members.length}</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-md border-l-4 border-emerald-600">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase">Overall Completion</span>
            <FaCheckCircle className="text-emerald-600 text-xl" />
          </div>
          <p className="text-3xl font-extrabold text-gray-800 mt-2">{completionRate}%</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-md border-l-4 border-amber-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase">Pending Tasks</span>
            <FaClock className="text-amber-500 text-xl" />
          </div>
          <p className="text-3xl font-extrabold text-gray-800 mt-2">{totalTasks - completedTasks}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b bg-slate-50">
          <h3 className="font-bold text-gray-800">Student Progress Breakdown</h3>
        </div>
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 border-b text-xs uppercase text-gray-600">
            <tr>
              <th className="py-3.5 px-5">Student Name</th>
              <th className="py-3.5 px-5">Role / Dept</th>
              <th className="py-3.5 px-5">Assigned</th>
              <th className="py-3.5 px-5">Completed</th>
              <th className="py-3.5 px-5">Progress</th>
            </tr>
          </thead>
          <tbody>
            {members.length === 0 ? (
              <tr>
                <td colSpan="5" className="py-8 text-center text-gray-500">No student accounts found.</td>
              </tr>
            ) : (
              members.map((st) => {
                const assigned = tasks.filter((t) => t.team?.some((m) => m._id === st._id));
                const done = assigned.filter((t) => t.stage === "completed").length;
                const pct = assigned.length > 0 ? Math.round((done / assigned.length) * 100) : 0;

                return (
                  <tr key={st._id} className="border-b hover:bg-slate-50/70">
                    <td className="py-3.5 px-5 font-semibold text-gray-800">{st.name}</td>
                    <td className="py-3.5 px-5 text-sm text-gray-500">{st.title || st.role}</td>
                    <td className="py-3.5 px-5 text-sm font-medium">{assigned.length}</td>
                    <td className="py-3.5 px-5 text-sm font-semibold text-emerald-600">{done}</td>
                    <td className="py-3.5 px-5 w-48">
                      <div className="flex items-center gap-2">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs font-bold text-gray-700">{pct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminReports;
