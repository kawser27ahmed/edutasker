import { Dialog } from "@headlessui/react";
import {
  getDownloadURL,
  getStorage,
  ref,
  uploadBytesResumable,
} from "firebase/storage";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { BiImages } from "react-icons/bi";
import {
  FaCalendarAlt,
  FaCheckCircle,
  FaCloudUploadAlt,
  FaLink,
  FaTasks,
  FaTimes,
} from "react-icons/fa";
import {
  MdEditNote,
  MdKeyboardArrowDown,
  MdKeyboardArrowUp,
  MdKeyboardDoubleArrowUp,
} from "react-icons/md";
import { toast } from "sonner";
import clsx from "clsx";

import {
  useCreateTaskMutation,
  useUpdateTaskMutation,
} from "../../redux/slices/api/taskApiSlice";
import { dateFormatter } from "../../utils";
import { app } from "../../utils/firebase";
import Loading from "../Loading";
import ModalWrapper from "../ModalWrapper";
import UserList from "./UsersSelect";

const STAGE_OPTIONS = [
  {
    value: "TODO",
    label: "To Do",
    dot: "bg-blue-600",
    active: "bg-blue-50 border-blue-500 text-blue-700 ring-2 ring-blue-500/20",
  },
  {
    value: "IN PROGRESS",
    label: "In Progress",
    dot: "bg-amber-500",
    active: "bg-amber-50 border-amber-500 text-amber-700 ring-2 ring-amber-500/20",
  },
  {
    value: "COMPLETED",
    label: "Completed",
    dot: "bg-emerald-600",
    active: "bg-emerald-50 border-emerald-500 text-emerald-700 ring-2 ring-emerald-500/20",
  },
];

const PRIORITY_OPTIONS = [
  {
    value: "HIGH",
    label: "High",
    icon: <MdKeyboardDoubleArrowUp className="text-sm" />,
    active: "bg-rose-50 border-rose-500 text-rose-700 ring-2 ring-rose-500/20",
  },
  {
    value: "MEDIUM",
    label: "Medium",
    icon: <MdKeyboardArrowUp className="text-sm" />,
    active: "bg-amber-50 border-amber-500 text-amber-700 ring-2 ring-amber-500/20",
  },
  {
    value: "NORMAL",
    label: "Normal",
    icon: <MdKeyboardArrowUp className="text-sm" />,
    active: "bg-blue-50 border-blue-500 text-blue-700 ring-2 ring-blue-500/20",
  },
  {
    value: "LOW",
    label: "Low",
    icon: <MdKeyboardArrowDown className="text-sm" />,
    active: "bg-emerald-50 border-emerald-500 text-emerald-700 ring-2 ring-emerald-500/20",
  },
];

const uploadedFileURLs = [];

const uploadFile = async (file) => {
  const storage = getStorage(app);
  const name = new Date().getTime() + file.name;
  const storageRef = ref(storage, name);
  const uploadTask = uploadBytesResumable(storageRef, file);

  return new Promise((resolve, reject) => {
    uploadTask.on(
      "state_changed",
      () => {},
      (error) => reject(error),
      () => {
        getDownloadURL(uploadTask.snapshot.ref)
          .then((downloadURL) => {
            uploadedFileURLs.push(downloadURL);
            resolve();
          })
          .catch((error) => reject(error));
      }
    );
  });
};

const AddTask = ({ open, setOpen, task }) => {
  const isEdit = Boolean(task?._id);

  const defaultValues = {
    title: task?.title || "",
    date: dateFormatter(task?.date || new Date()),
    description: task?.description || "",
    links: Array.isArray(task?.links) ? task.links.join(", ") : task?.links || "",
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues });

  const [stage, setStage] = useState(task?.stage?.toUpperCase() || "TODO");
  const [team, setTeam] = useState(task?.team || []);
  const [priority, setPriority] = useState(task?.priority?.toUpperCase() || "NORMAL");
  const [assets, setAssets] = useState([]);
  const [uploading, setUploading] = useState(false);

  const [createTask, { isLoading }] = useCreateTaskMutation();
  const [updateTask, { isLoading: isUpdating }] = useUpdateTaskMutation();
  const existingAssets = task?.assets ? [...task.assets] : [];

  const handleOnSubmit = async (data) => {
    uploadedFileURLs.length = 0;
    for (const file of assets) {
      setUploading(true);
      try {
        await uploadFile(file);
      } catch (error) {
        console.error("Error uploading file:", error.message);
        toast.error("Asset upload failed");
        return;
      } finally {
        setUploading(false);
      }
    }

    try {
      const newData = {
        ...data,
        assets: [...existingAssets, ...uploadedFileURLs],
        team,
        stage,
        priority,
      };

      const res = isEdit
        ? await updateTask({ ...newData, _id: task._id }).unwrap()
        : await createTask(newData).unwrap();

      toast.success(res?.message || (isEdit ? "Task updated successfully!" : "Task created successfully!"));

      setTimeout(() => {
        setOpen(false);
      }, 400);
    } catch (err) {
      console.log(err);
      toast.error(err?.data?.message || err.error || "Something went wrong");
    }
  };

  const handleSelect = (e) => {
    const selected = Array.from(e.target.files || []);
    setAssets((prev) => [...prev, ...selected]);
  };

  const removeSelectedAsset = (idx) => {
    setAssets((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <ModalWrapper open={open} setOpen={setOpen}>
      <form onSubmit={handleSubmit(handleOnSubmit)} className="w-full text-left">
        {/* Interactive Gradient Header */}
        <div
          style={{ padding: "18px 22px" }}
          className="rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white flex items-center justify-between shadow-md mb-5"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-xs flex items-center justify-center text-xl shrink-0">
              {isEdit ? <MdEditNote className="text-2xl" /> : <FaTasks />}
            </div>
            <div>
              <span className="inline-block text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-white/20 text-blue-50 mb-0.5">
                {isEdit ? "Instructor Edit Mode" : "New Coursework"}
              </span>
              <Dialog.Title as="h2" className="text-lg font-black tracking-tight leading-tight">
                {isEdit ? "Update Task Details" : "Create New Task"}
              </Dialog.Title>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
            title="Close"
          >
            <FaTimes className="text-sm" />
          </button>
        </div>

        {/* Form Body */}
        <div className="space-y-5 max-h-[68vh] overflow-y-auto pr-1">
          {/* Task Title */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Lab Evaluation, Final Presentation..."
              {...register("title", { required: "Task title is required!" })}
              style={{ padding: "11px 14px" }}
              className="w-full rounded-xl bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 text-sm font-semibold text-slate-800 outline-none transition-all"
            />
            {errors.title && (
              <p className="text-xs font-semibold text-rose-600 mt-1">{errors.title.message}</p>
            )}
          </div>

          {/* Assign Students / Team */}
          <div className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80">
            <UserList setTeam={setTeam} team={team} />
          </div>

          {/* Interactive Stage Selector */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2">
              Workflow Stage
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {STAGE_OPTIONS.map((opt) => {
                const isSelected = stage === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStage(opt.value)}
                    style={{ padding: "10px 12px" }}
                    className={clsx(
                      "rounded-xl border text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer",
                      isSelected
                        ? opt.active
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    <span className={clsx("w-2 h-2 rounded-full", opt.dot)} />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Priority Selector */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2">
              Priority Level
            </label>
            <div className="grid grid-cols-4 gap-2">
              {PRIORITY_OPTIONS.map((opt) => {
                const isSelected = priority === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setPriority(opt.value)}
                    style={{ padding: "9px 10px" }}
                    className={clsx(
                      "rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1 transition-all cursor-pointer",
                      isSelected
                        ? opt.active
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    {opt.icon}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Due Date & Asset Upload */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5">
                <FaCalendarAlt className="text-blue-600" />
                <span>Due / Task Date</span>
              </label>
              <input
                type="date"
                {...register("date", { required: "Date is required!" })}
                style={{ padding: "10px 14px" }}
                className="w-full rounded-xl bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 text-sm font-semibold text-slate-800 outline-none transition-all"
              />
              {errors.date && (
                <p className="text-xs font-semibold text-rose-600 mt-1">{errors.date.message}</p>
              )}
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5">
                <BiImages className="text-indigo-600 text-sm" />
                <span>Attachments</span>
              </label>
              <label
                htmlFor="imgUpload"
                style={{ padding: "10px 14px" }}
                className="w-full rounded-xl border-2 border-dashed border-blue-200 hover:border-blue-500 bg-blue-50/40 hover:bg-blue-50 text-blue-700 flex items-center justify-center gap-2 text-xs font-extrabold cursor-pointer transition-all"
              >
                <input
                  type="file"
                  className="hidden"
                  id="imgUpload"
                  onChange={handleSelect}
                  accept=".jpg, .png, .jpeg, .pdf"
                  multiple
                />
                <FaCloudUploadAlt className="text-base" />
                <span>
                  {assets.length > 0 ? `${assets.length} file(s) ready` : "Upload Images / Assets"}
                </span>
              </label>
            </div>
          </div>

          {/* Selected New File Chips */}
          {assets.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {assets.map((f, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-full"
                >
                  <span className="truncate max-w-[160px]">{f.name}</span>
                  <button
                    type="button"
                    onClick={() => removeSelectedAsset(i)}
                    className="text-indigo-400 hover:text-rose-600 cursor-pointer"
                  >
                    <FaTimes className="text-[10px]" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Description */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5">
              Instructions & Description
            </label>
            <textarea
              rows={3}
              placeholder="Write clear instructions, grading rubric, or task guidelines for students..."
              {...register("description")}
              style={{ padding: "11px 14px" }}
              className="w-full rounded-xl bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 text-sm text-slate-800 outline-none transition-all resize-none"
            />
          </div>

          {/* Resource Links */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5">
              <FaLink className="text-blue-600" />
              <span>Reference Links</span>
              <span className="text-[10px] font-semibold normal-case text-slate-400">
                (separated by comma)
              </span>
            </label>
            <input
              type="text"
              placeholder="https://drive.google.com/..., https://github.com/..."
              {...register("links")}
              style={{ padding: "10px 14px" }}
              className="w-full rounded-xl bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 text-sm text-slate-800 outline-none transition-all"
            />
          </div>
        </div>

        {/* Footer Actions */}
        {isLoading || isUpdating || uploading ? (
          <div className="py-4">
            <Loading />
          </div>
        ) : (
          <div className="pt-4 mt-5 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{ padding: "10px 20px" }}
              className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-extrabold text-slate-600 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{ padding: "10px 24px" }}
              className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-extrabold flex items-center gap-2 shadow-md shadow-blue-200/80 transition-all cursor-pointer"
            >
              <FaCheckCircle />
              <span>{isEdit ? "Save Changes" : "Create Task"}</span>
            </button>
          </div>
        )}
      </form>
    </ModalWrapper>
  );
};

export default AddTask;
