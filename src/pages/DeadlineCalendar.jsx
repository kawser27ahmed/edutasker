import React from "react";
import { Link } from "react-router-dom";
import moment from "moment";
import clsx from "clsx";
import { FaCalendarAlt, FaClock } from "react-icons/fa";
import { Loading, Title } from "../components";
import { useGetAllTaskQuery } from "../redux/slices/api/taskApiSlice";
import { PRIOTITYSTYELS, TASK_TYPE } from "../utils";

const DeadlineCalendar = () => {
  const { data, isLoading } = useGetAllTaskQuery({ strQuery: "", isTrashed: "", search: "" });

  if (isLoading) return <div className="py-10"><Loading /></div>;

  const tasks = [...(data?.tasks || [])].sort((a, b) => new Date(a.date) - new Date(b.date));

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="mb-6 flex items-center gap-2">
        <FaCalendarAlt className="text-blue-600 text-2xl" />
        <Title title="Task Deadlines & Schedule" />
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 border-b">
            <tr className="text-gray-700 text-sm">
              <th className="py-3.5 px-4">Date & Deadline</th>
              <th className="py-3.5 px-4">Task Title</th>
              <th className="py-3.5 px-4">Priority</th>
              <th className="py-3.5 px-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {tasks.length === 0 ? (
              <tr>
                <td colSpan="4" className="py-8 text-center text-gray-500">No scheduled tasks found.</td>
              </tr>
            ) : (
              tasks.map((task) => {
                const isOverdue = task.stage !== "completed" && moment(task.date).isBefore(moment(), "day");
                return (
                  <tr key={task._id} className="border-b hover:bg-blue-50/40 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2 font-medium text-gray-800">
                        <FaClock className={isOverdue ? "text-red-500" : "text-blue-600"} />
                        <span>{moment(task.date).format("DD MMM YYYY")}</span>
                      </div>
                      <span className={`text-xs ${isOverdue ? "text-red-600 font-semibold" : "text-gray-400"}`}>
                        {moment(task.date).fromNow()}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <Link to={`/task/${task._id}`} className="font-semibold text-gray-800 hover:text-blue-600 hover:underline">
                        {task.title}
                      </Link>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={clsx("capitalize font-medium text-sm", PRIOTITYSTYELS[task.priority])}>
                        {task.priority}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase px-2.5 py-1 rounded-full bg-gray-100">
                        <span className={clsx("w-2.5 h-2.5 rounded-full", TASK_TYPE[task.stage])} />
                        {task.stage}
                      </span>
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

export default DeadlineCalendar;
