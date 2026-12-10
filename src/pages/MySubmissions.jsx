import React from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import moment from "moment";
import { FaDownload, FaExternalLinkAlt, FaFileAlt, FaCheckCircle } from "react-icons/fa";
import { Loading, Title } from "../components";
import { useGetAllTaskQuery } from "../redux/slices/api/taskApiSlice";

const MySubmissions = () => {
  const { user } = useSelector((state) => state.auth);
  const { data, isLoading } = useGetAllTaskQuery({ strQuery: "", isTrashed: "", search: "" });

  if (isLoading) return <div className="py-10"><Loading /></div>;

  const allTasks = data?.tasks || [];
  const submissionList = [];

  allTasks.forEach((task) => {
    (task.submissions || []).forEach((sub) => {
      if (user?.isAdmin || sub?.submittedBy === user?._id || sub?.submittedBy?._id === user?._id) {
        submissionList.push({ ...sub, taskId: task._id, taskTitle: task.title, stage: task.stage });
      }
    });
  });

  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <Title title={user?.isAdmin ? "All Student Submissions" : "My Submissions"} />
        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
          Total: {submissionList.length}
        </span>
      </div>

      {submissionList.length === 0 ? (
        <div className="bg-white p-10 rounded-lg shadow text-center text-gray-500">
          No submissions found yet. Open any task to upload your work!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {submissionList.map((item, idx) => (
            <div key={item._id || idx} className="bg-white p-5 rounded-lg shadow-md border-l-4 border-blue-600 space-y-3">
              <div className="flex justify-between items-start">
                <Link to={`/task/${item.taskId}`} className="text-lg font-bold text-gray-800 hover:text-blue-600">
                  {item.taskTitle}
                </Link>
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 uppercase">
                  <FaCheckCircle /> {item.stage}
                </span>
              </div>

              {item.note && <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">{item.note}</p>}
              {(item.grade || item.feedback) && (
                <div className="bg-violet-50 border border-violet-200 p-3 rounded-lg text-xs space-y-1">
                  {item.grade && <p className="font-bold text-violet-800">Grade / Marks: {item.grade}</p>}
                  {item.feedback && <p className="text-violet-700">Teacher Feedback: {item.feedback}</p>}
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-1">
                {item.fileData && (
                  <a
                    href={item.fileData}
                    download={item.fileName || "submission"}
                    className="inline-flex items-center gap-1.5 text-xs font-medium bg-blue-100 text-blue-700 px-3 py-1.5 rounded-full hover:bg-blue-200"
                  >
                    <FaFileAlt /> {item.fileName || "Download File"} <FaDownload />
                  </a>
                )}
                {item.link && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-full hover:bg-emerald-200"
                  >
                    <FaExternalLinkAlt /> View Link
                  </a>
                )}
              </div>

              <p className="text-xs text-gray-400 pt-1">
                Submitted {item.submittedAt ? moment(item.submittedAt).fromNow() : "recently"}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MySubmissions;

