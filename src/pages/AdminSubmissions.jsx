import React, { useState } from "react";
import { Link } from "react-router-dom";
import moment from "moment";
import { FaAward, FaCheckCircle, FaDownload, FaExternalLinkAlt, FaFileAlt, FaSave } from "react-icons/fa";
import { toast } from "sonner";
import { Loading, Title } from "../components";
import { useGetAllTaskQuery } from "../redux/slices/api/taskApiSlice";

const BASE_URL = (import.meta.env.VITE_APP_BASE_URL || "http://localhost:5000") + "/api";

const AdminSubmissions = () => {
  const { data, isLoading, refetch } = useGetAllTaskQuery({ strQuery: "", isTrashed: "", search: "" });
  const [grades, setGrades] = useState({});
  const [feedbacks, setFeedbacks] = useState({});
  const [savingId, setSavingId] = useState(null);

  if (isLoading) return <div className="py-10"><Loading /></div>;

  const allTasks = data?.tasks || [];
  const submissionList = [];

  allTasks.forEach((task) => {
    (task.submissions || []).forEach((sub) => {
      submissionList.push({
        ...sub,
        taskId: task._id,
        taskTitle: task.title,
        stage: task.stage,
      });
    });
  });

  const handleSaveGrade = async (taskId, sub) => {
    const subId = sub._id;
    const grade = grades[subId] !== undefined ? grades[subId] : (sub.grade || "");
    const feedback = feedbacks[subId] !== undefined ? feedbacks[subId] : (sub.feedback || "");

    setSavingId(subId);
    try {
      const res = await fetch(`${BASE_URL}/extra/grade/${taskId}/${subId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ grade, feedback }),
      });
      const result = await res.json();
      if (result.status) {
        toast.success(result.message);
        refetch();
      } else {
        toast.error(result.message);
      }
    } catch (err) {
      toast.error("Failed to save grade");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FaAward className="text-violet-600 text-2xl" />
          <Title title="Submission Review & Grading" />
        </div>
        <span className="bg-violet-100 text-violet-700 px-3.5 py-1 rounded-full text-sm font-semibold">
          Submissions: {submissionList.length}
        </span>
      </div>

      {submissionList.length === 0 ? (
        <div className="bg-white p-10 rounded-xl shadow text-center text-gray-500">
          No student submissions available for review yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {submissionList.map((item) => (
            <div key={item._id} className="bg-white p-5 rounded-xl shadow-md border-t-4 border-violet-600 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <Link to={`/task/${item.taskId}`} className="text-lg font-bold text-gray-800 hover:text-violet-600">
                    {item.taskTitle}
                  </Link>
                  <p className="text-xs text-gray-500">
                    Submitted by: <strong>{item?.submittedBy?.name || "Student"}</strong> | {moment(item.submittedAt).fromNow()}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 uppercase">
                  <FaCheckCircle /> {item.stage}
                </span>
              </div>

              {item.note && (
                <p className="text-sm text-gray-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <strong>Student Note:</strong> {item.note}
                </p>
              )}

              <div className="flex flex-wrap gap-3">
                {item.fileData && (
                  <a href={item.fileData} download={item.fileName || "submission"} className="inline-flex items-center gap-1.5 text-xs font-semibold bg-blue-100 text-blue-700 px-3 py-1.5 rounded-full hover:bg-blue-200">
                    <FaFileAlt /> {item.fileName || "Download File"} <FaDownload />
                  </a>
                )}
                {item.link && (
                  <a href={item.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-full hover:bg-emerald-200">
                    <FaExternalLinkAlt /> Open Link
                  </a>
                )}
              </div>

              <div className="pt-3 border-t space-y-2.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Marks / Grade (e.g. 95/100 or A+)"
                    value={grades[item._id] !== undefined ? grades[item._id] : (item.grade || "")}
                    onChange={(e) => setGrades({ ...grades, [item._id]: e.target.value })}
                    className="w-1/2 border rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 ring-violet-500"
                  />
                  <button
                    onClick={() => handleSaveGrade(item.taskId, item)}
                    disabled={savingId === item._id}
                    className="w-1/2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg px-3 py-1.5 text-sm font-semibold flex items-center justify-center gap-1.5 transition"
                  >
                    <FaSave /> {savingId === item._id ? "Saving..." : "Save Grade"}
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Teacher feedback / remarks for student..."
                  value={feedbacks[item._id] !== undefined ? feedbacks[item._id] : (item.feedback || "")}
                  onChange={(e) => setFeedbacks({ ...feedbacks, [item._id]: e.target.value })}
                  className="w-full border rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 ring-violet-500"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminSubmissions;
