import clsx from "clsx";
import moment from "moment";
import React, { useState } from "react";
import { FaBug, FaCloudUploadAlt, FaDownload, FaExternalLinkAlt, FaFileAlt, FaSpinner, FaTasks, FaThumbsUp, FaUser } from "react-icons/fa";
import { GrInProgress } from "react-icons/gr";
import {
  MdKeyboardArrowDown,
  MdKeyboardArrowUp,
  MdKeyboardDoubleArrowUp,
  MdOutlineDoneAll,
  MdOutlineMessage,
  MdTaskAlt,
} from "react-icons/md";
import { RxActivityLog } from "react-icons/rx";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { Button, Loading, Tabs } from "../components";
import { AddTask, TaskColor, TaskDialog } from "../components/tasks";
import {
  useChangeSubTaskStatusMutation,
  useGetSingleTaskQuery,
  usePostTaskActivityMutation,
  useSubmitTaskWorkMutation,
} from "../redux/slices/api/taskApiSlice";
import {
  PRIOTITYSTYELS,
  TASK_TYPE,
  getCompletedSubTasks,
  getInitials,
} from "../utils";

const ICONS = {
  high: <MdKeyboardDoubleArrowUp />,
  medium: <MdKeyboardArrowUp />,
  low: <MdKeyboardArrowDown />,
};

const bgColor = {
  high: "bg-red-200",
  medium: "bg-yellow-200",
  low: "bg-blue-200",
};

const TABS = [
  { title: "Task Detail", icon: <FaTasks /> },
  { title: "Activities/Timeline", icon: <RxActivityLog /> },
];

const TASKTYPEICON = {
  commented: (
    <div className="w-10 h-10 rounded-full bg-gray-500 flex items-center justify-center text-white">
      <MdOutlineMessage />
    </div>
  ),
  started: (
    <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white">
      <FaThumbsUp size={20} />
    </div>
  ),
  assigned: (
    <div className="w-6 h-6 flex items-center justify-center rounded-full bg-gray-500 text-white">
      <FaUser size={14} />
    </div>
  ),
  bug: (
    <div className="text-red-600">
      <FaBug size={24} />
    </div>
  ),
  completed: (
    <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center text-white">
      <MdOutlineDoneAll size={24} />
    </div>
  ),
  "in progress": (
    <div className="w-8 h-8 flex items-center justify-center rounded-full bg-violet-600 text-white">
      <GrInProgress size={16} />
    </div>
  ),
};

const act_types = [
  "Started",
  "Completed",
  "In Progress",
  "Commented",
  "Bug",
  "Assigned",
];

const Activities = ({ activity, id, refetch }) => {
  const [selected, setSelected] = useState("Started");
  const [text, setText] = useState("");

  const [postActivity, { isLoading }] = usePostTaskActivityMutation();

  const handleSubmit = async () => {
    try {
      const data = {
        type: selected?.toLowerCase(),
        activity: text,
      };
      const res = await postActivity({
        data,
        id,
      }).unwrap();
      setText("");
      toast.success(res?.message);
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || err.error);
    }
  };

  const Card = ({ item }) => (
    <div className="flex space-x-4">
      <div className="flex flex-col items-center flex-shrink-0">
        <div className="w-10 h-10 flex items-center justify-center">
          {TASKTYPEICON[item?.type]}
        </div>
        <div className="h-full flex items-center">
          <div className="w-0.5 bg-gray-300 h-full"></div>
        </div>
      </div>

      <div className="flex flex-col gap-y-1 mb-8">
        <p className="font-semibold">{item?.by?.name}</p>
        <div className="text-gray-500 space-x-2">
          <span className="capitalize">{item?.type}</span>
          <span className="text-sm">{moment(item?.date).fromNow()}</span>
        </div>
        <div className="text-gray-700">{item?.activity}</div>
      </div>
    </div>
  );

  return (
    <div className="w-full flex gap-10 2xl:gap-20 min-h-screen px-10 py-8 bg-white shadow rounded-md justify-between overflow-y-auto">
      <div className="w-full md:w-1/2">
        <h4 className="text-gray-600 font-semibold text-lg mb-5">Activities</h4>
        <div className="w-full space-y-0">
          {activity?.map((item, index) => (
            <Card key={item._id || index} item={item} />
          ))}
        </div>
      </div>

      <div className="w-full md:w-1/3">
        <h4 className="text-gray-600 font-semibold text-lg mb-5">Add Activity</h4>
        <div className="w-full flex flex-wrap gap-5">
          {act_types.map((item) => (
            <div key={item} className="flex gap-2 items-center">
              <input
                type="checkbox"
                className="w-4 h-4"
                checked={selected === item}
                onChange={() => setSelected(item)}
              />
              <p>{item}</p>
            </div>
          ))}
          <textarea
            rows={10}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type ......"
            className="bg-white w-full mt-10 border border-gray-300 outline-none p-4 rounded-md focus:ring-2 ring-blue-500"
          ></textarea>
          {isLoading ? (
            <Loading />
          ) : (
            <Button
              type="button"
              label="Submit"
              onClick={handleSubmit}
              className="bg-blue-600 text-white rounded"
            />
          )}
        </div>
      </div>
    </div>
  );
};

const TaskDetail = () => {
  const { id } = useParams();
  const { user } = useSelector((state) => state.auth);
  const [openEdit, setOpenEdit] = useState(false);
  const { data, isLoading, refetch } = useGetSingleTaskQuery(id);
  const [subTaskAction, { isLoading: isSubmitting }] = useChangeSubTaskStatusMutation();
  const [submitWork, { isLoading: isUploading }] = useSubmitTaskWorkMutation();

  const [selected, setSelected] = useState(0);
  const [note, setNote] = useState("");
  const [link, setLink] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileData, setFileData] = useState("");
  const [markCompleted, setMarkCompleted] = useState(true);

    const [gradeInputs, setGradeInputs] = useState({});
  const [gradingId, setGradingId] = useState(null);

  const handleGradeSubmit = async (subId, currentGrade = "", currentFeedback = "") => {
    const entry = gradeInputs[subId] || {};
    const gradeVal = entry.grade !== undefined ? entry.grade : currentGrade;
    const feedbackVal = entry.feedback !== undefined ? entry.feedback : currentFeedback;

    if (!String(gradeVal).trim()) {
      return toast.error("Please enter marks or grade first.");
    }

    setGradingId(subId);
    try {
      const base = (import.meta.env.VITE_APP_BASE_URL || "http://localhost:5000") + "/api";
      const res = await fetch(`${base}/task/grade/${id}/${subId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ grade: gradeVal, feedback: feedbackVal }),
      });
      const result = await res.json();
      if (!res.ok || !result.status) {
        throw new Error(result.message || "Failed to save grade");
      }
      toast.success(result.message || "Grade saved!");
      refetch();
    } catch (err) {
      toast.error(err.message || "Error saving grade");
    } finally {
      setGradingId(null);
    }
  };

  const task = data?.task || {};

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size must be under 10MB");
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setFileData(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleWorkSubmit = async (e) => {
    e.preventDefault();
    if (!note && !link && !fileData) {
      toast.warning("Please attach a file, provide a link, or write a submission note.");
      return;
    }
    try {
      const res = await submitWork({
        id,
        data: { note, link, fileName, fileData, markCompleted },
      }).unwrap();
      toast.success(res?.message || "Task submitted successfully!");
      setNote("");
      setLink("");
      setFileName("");
      setFileData("");
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || err.error || "Submission failed");
    }
  };

  const handleSubmitAction = async (el) => {
    try {
      const res = await subTaskAction({
        id: el.id,
        subId: el.subId,
        status: !el.status,
      }).unwrap();
      toast.success(res?.message);
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || err.error);
    }
  };

  if (isLoading) {
    return (
      <div className="py-10">
        <Loading />
      </div>
    );
  }

  const percentageCompleted =
    !task?.subTasks?.length
      ? 0
      : (getCompletedSubTasks(task?.subTasks) / task?.subTasks?.length) * 100;

  return (
    <div className="w-full flex flex-col gap-3 mb-4 overflow-y-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl text-gray-600 font-bold">{task?.title}</h1>
        {user?.isAdmin && task && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOpenEdit(true)}
              style={{ padding: "8px 16px" }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-sm transition-colors cursor-pointer"
            >
              <span>Edit Task</span>
            </button>
            <TaskDialog task={task} />
          </div>
        )}
      </div>
      {openEdit && task && (
        <AddTask open={openEdit} setOpen={setOpenEdit} task={task} />
      )}
      <Tabs tabs={TABS} setSelected={setSelected}>
        {selected === 0 ? (
          <div className="w-full flex flex-col md:flex-row gap-5 2xl:gap-8 bg-white shadow rounded-md px-8 py-8 overflow-y-auto">
            {/* Left Column: Task Meta & Team */}
            <div className="w-full md:w-1/2 space-y-6">
              <div className="flex items-center gap-5">
                <div
                  className={clsx(
                    "flex gap-1 items-center text-base font-semibold px-3 py-1 rounded-full",
                    PRIOTITYSTYELS[task?.priority],
                    bgColor[task?.priority]
                  )}
                >
                  <span className="text-lg">{ICONS[task?.priority]}</span>
                  <span className="uppercase">{task?.priority} Priority</span>
                </div>

                <div className="flex items-center gap-2">
                  <TaskColor className={TASK_TYPE[task?.stage]} />
                  <span className="text-black uppercase font-medium">{task?.stage}</span>
                </div>
              </div>

              <p className="text-gray-500">
                Created At: {task?.date ? new Date(task.date).toDateString() : "N/A"}
              </p>

              <div className="flex items-center gap-8 p-4 border-y border-gray-200">
                <div className="space-x-2">
                  <span className="font-semibold">Assets :</span>
                  <span>{task?.assets?.length || 0}</span>
                </div>
                <span className="text-gray-400">|</span>
                <div className="space-x-2">
                  <span className="font-semibold">Sub-Task :</span>
                  <span>{task?.subTasks?.length || 0}</span>
                </div>
                <span className="text-gray-400">|</span>
                <div className="space-x-2">
                  <span className="font-semibold">Submissions :</span>
                  <span>{task?.submissions?.length || 0}</span>
                </div>
              </div>

              <div className="space-y-4 py-2">
                <p className="text-gray-500 font-semibold text-sm">TASK TEAM</p>
                <div className="space-y-3">
                  {task?.team?.map((m, index) => (
                    <div
                      key={index + (m?._id || "")}
                      className="flex gap-4 py-2 items-center border-t border-gray-200"
                    >
                      <div className="w-10 h-10 rounded-full text-white flex items-center justify-center text-sm bg-blue-600">
                        <span className="text-center">{getInitials(m?.name)}</span>
                      </div>
                      <div>
                        <p className="text-lg font-semibold">{m?.name}</p>
                        <span className="text-gray-500">{m?.title}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {task?.subTasks?.length > 0 && (
                <div className="space-y-4 py-4">
                  <div className="flex items-center gap-5">
                    <p className="text-gray-500 font-semibold text-sm">SUB-TASKS</p>
                    <div
                      className={`w-fit h-8 px-2 rounded-full flex items-center justify-center text-white ${
                        percentageCompleted < 50
                          ? "bg-rose-600"
                          : percentageCompleted < 80
                          ? "bg-amber-600"
                          : "bg-emerald-600"
                      }`}
                    >
                      <p>{percentageCompleted.toFixed(2)}%</p>
                    </div>
                  </div>
                  <div className="space-y-6">
                    {task?.subTasks?.map((el, index) => (
                      <div key={index + (el?._id || "")} className="flex gap-3">
                        <div className="w-10 h-10 flex items-center justify-center rounded-full bg-violet-200">
                          <MdTaskAlt className="text-violet-600" size={26} />
                        </div>

                        <div className="space-y-1">
                          <div className="flex gap-2 items-center">
                            <span className="text-sm text-gray-500">
                              {new Date(el?.date).toDateString()}
                            </span>
                            <span className="px-2 py-0.5 text-center text-sm rounded-full bg-violet-100 text-violet-700 font-semibold lowercase">
                              {el?.tag}
                            </span>
                            <span
                              className={`px-2 py-0.5 text-center text-sm rounded-full font-semibold ${
                                el?.isCompleted
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-amber-50 text-amber-600"
                              }`}
                            >
                              {el?.isCompleted ? "done" : "in progress"}
                            </span>
                          </div>
                          <p className="text-gray-700 pb-2">{el?.title}</p>

                          <button
                            disabled={isSubmitting}
                            className={`text-sm outline-none bg-gray-100 text-gray-800 p-1 rounded ${
                              el?.isCompleted
                                ? "hover:bg-rose-100 hover:text-rose-800"
                                : "hover:bg-emerald-100 hover:text-emerald-800"
                            } disabled:cursor-not-allowed`}
                            onClick={() =>
                              handleSubmitAction({
                                status: el?.isCompleted,
                                id: task?._id,
                                subId: el?._id,
                              })
                            }
                          >
                            {isSubmitting ? (
                              <FaSpinner className="animate-spin" />
                            ) : el?.isCompleted ? (
                              " Mark as Undone"
                            ) : (
                              " Mark as Done"
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Student Task Upload / Submission Form & History */}
            <div className="w-full md:w-1/2 space-y-6">
              <div className="bg-blue-50/70 border border-blue-200 rounded-lg p-5">
                <h3 className="text-lg font-bold text-blue-900 flex items-center gap-2 mb-3">
                  <FaCloudUploadAlt className="text-blue-600 text-xl" />
                  Submit / Upload Task Work
                </h3>

                <form onSubmit={handleWorkSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Upload Assignment / Presentation File (PDF, PPTX, DOCX, ZIP, Image)
                    </label>
                    <input
                      type="file"
                      onChange={handleFileChange}
                      className="w-full text-sm text-gray-700 bg-white border border-gray-300 rounded-md p-2 cursor-pointer"
                    />
                    {fileName && (
                      <p className="text-xs text-green-700 mt-1 font-medium">
                        Selected: {fileName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Google Drive / GitHub / Presentation Link (Optional)
                    </label>
                    <input
                      type="url"
                      value={link}
                      onChange={(e) => setLink(e.target.value)}
                      placeholder="https://drive.google.com/..."
                      className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Submission Note / Remarks
                    </label>
                    <textarea
                      rows={3}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Write details about your completed work..."
                      className="w-full bg-white border border-gray-300 rounded-md p-3 text-sm outline-none focus:ring-2 ring-blue-500"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      id="markCompleted"
                      type="checkbox"
                      checked={markCompleted}
                      onChange={(e) => setMarkCompleted(e.target.checked)}
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                    <label htmlFor="markCompleted" className="text-sm text-gray-700">
                      Mark task status as <strong>Completed</strong> upon submission
                    </label>
                  </div>

                  {isUploading ? (
                    <Loading />
                  ) : (
                    <Button
                      type="submit"
                      label="Submit Task Work"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-md"
                    />
                  )}
                </form>
              </div>

              {/* Submitted Work List */}
              <div className="space-y-3">
                <h4 className="text-base font-bold text-gray-700 border-b pb-2">
                  Submitted Work ({task?.submissions?.length || 0})
                </h4>

                {task?.submissions?.length > 0 ? (
                  <div className="space-y-3">
                    {task.submissions.map((sub, idx) => (
                      <div
                        key={sub._id || idx}
                        className="p-4 border border-slate-200 rounded-2xl bg-white shadow-xs space-y-3"
                      >
                        <div className="flex flex-wrap justify-between items-center gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-slate-800">
                              {sub?.submittedBy?.name || "Student"}
                            </span>
                            {sub?.grade ? (
                              <span className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
                                Grade: {sub.grade}
                              </span>
                            ) : (
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                                Pending Review
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-slate-500">
                            {sub?.submittedAt ? moment(sub.submittedAt).fromNow() : ""}
                          </span>
                        </div>

                        {sub?.note && (
                          <p className="text-sm text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                            {sub.note}
                          </p>
                        )}

                        <div className="flex flex-wrap gap-3 pt-1">
                          {sub?.fileData && (
                            <a
                              href={sub.fileData}
                              download={sub.fileName || "submission-file"}
                              className="inline-flex items-center gap-1.5 text-xs font-bold bg-blue-100 text-blue-700 px-3 py-1.5 rounded-full hover:bg-blue-200"
                            >
                              <FaFileAlt />
                              {sub.fileName || "Download File"}
                              <FaDownload className="ml-1" />
                            </a>
                          )}

                          {sub?.link && (
                            <a
                              href={sub.link}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-full hover:bg-emerald-200"
                            >
                              <FaExternalLinkAlt />
                              Open Submitted Link
                            </a>
                          )}
                        </div>

                        {sub?.feedback && (
                          <div className="text-xs bg-indigo-50/70 border border-indigo-100 text-indigo-900 p-2.5 rounded-xl">
                            <strong>Instructor Feedback:</strong> {sub.feedback}
                          </div>
                        )}

                        {user?.isAdmin && sub?._id && (
                          <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                            <input
                              type="text"
                              placeholder="Marks / Grade (e.g. 95/100 or A+)"
                              value={
                                gradeInputs[sub._id]?.grade !== undefined
                                  ? gradeInputs[sub._id].grade
                                  : sub.grade || ""
                              }
                              onChange={(e) =>
                                setGradeInputs((prev) => ({
                                  ...prev,
                                  [sub._id]: {
                                    ...prev[sub._id],
                                    grade: e.target.value,
                                  },
                                }))
                              }
                              className="sm:col-span-4 px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500"
                            />
                            <input
                              type="text"
                              placeholder="Write feedback for student..."
                              value={
                                gradeInputs[sub._id]?.feedback !== undefined
                                  ? gradeInputs[sub._id].feedback
                                  : sub.feedback || ""
                              }
                              onChange={(e) =>
                                setGradeInputs((prev) => ({
                                  ...prev,
                                  [sub._id]: {
                                    ...prev[sub._id],
                                    feedback: e.target.value,
                                  },
                                }))
                              }
                              className="sm:col-span-5 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500"
                            />
                            <button
                              type="button"
                              disabled={gradingId === sub._id}
                              onClick={() =>
                                handleGradeSubmit(sub._id, sub.grade, sub.feedback)
                              }
                              className="sm:col-span-3 px-3 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-60"
                            >
                              {gradingId === sub._id ? "Saving..." : "Save Grade"}
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No submissions uploaded yet.</p>
                )}
              </div>

              {task?.description && (
                <div className="pt-2">
                  <p className="text-base font-semibold text-gray-700">TASK DESCRIPTION</p>
                  <div className="w-full text-sm text-gray-600 mt-1">{task?.description}</div>
                </div>
              )}

              {task?.assets?.length > 0 && (
                <div className="pt-2">
                  <p className="text-base font-semibold text-gray-700">ASSETS</p>
                  <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                    {task?.assets?.map((el, index) => (
                      <img
                        key={index}
                        src={el}
                        alt={`asset-${index}`}
                        className="w-full rounded h-auto md:h-40 object-cover"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <Activities activity={task?.activities} refetch={refetch} id={id} />
        )}
      </Tabs>
    </div>
  );
};

export default TaskDetail;




