import { Dialog } from "@headlessui/react";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import {
  MdPersonAdd,
  MdClose,
  MdPerson,
  MdBadge,
  MdEmail,
  MdPhone,
  MdAdminPanelSettings,
  MdInfoOutline,
} from "react-icons/md";
import { useRegisterMutation } from "../redux/slices/api/authApiSlice";
import { useUpdateUserMutation } from "../redux/slices/api/userApiSlice";
import { setCredentials } from "../redux/slices/authSlice";
import { Loading, ModalWrapper } from "./";
import clsx from "clsx";

const ROLE_PRESETS = [
  { label: "Student", title: "Undergraduate Student" },
  { label: "Teaching Assistant", title: "Course TA" },
  { label: "Instructor", title: "Course Instructor" },
  { label: "Administrator", title: "Department Admin" },
];

const AddUser = ({ open, setOpen, userData }) => {
  const defaultValues = userData ?? {
    name: "",
    title: "",
    email: "",
    phone: "",
    academicId: "",
    role: "Student",
  };
  const { user } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({ defaultValues });

  useEffect(() => {
    reset(
      userData ?? {
        name: "",
        title: "",
        email: "",
    phone: "",
    academicId: "",
        role: "Student",
      }
    );
  }, [userData, open, reset]);

  const dispatch = useDispatch();
  const [addNewUser, { isLoading }] = useRegisterMutation();
  const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation();

  const watchedName = watch("name") || "New Member";
  const watchedTitle = watch("title") || "Academic Member";
  const watchedEmail = watch("email") || "kawser27ahmed@gmail.com";
  const watchedPhone = watch("phone") || "";
  const watchedRole = watch("role") || "Student";

  const initials = watchedName
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "NM";

  const handleOnSubmit = async (data) => {
    try {
      if (userData) {
        const res = await updateUser(data).unwrap();
        toast.success(res?.message || "Profile updated successfully");
        if (userData?._id === user?._id) {
          dispatch(setCredentials({ ...res?.user }));
        }
      } else {
        await addNewUser({
          ...data,
          password: data?.email,
        }).unwrap();
        toast.success("New User added successfully");
      }

      setTimeout(() => {
        setOpen(false);
      }, 1000);
    } catch (err) {
      console.log(err);
      toast.error(err?.data?.message || err.error);
    }
  };

  return (
    <ModalWrapper open={open} setOpen={setOpen}>
      <form onSubmit={handleSubmit(handleOnSubmit)} className="space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center text-xl shadow-md shadow-blue-200 shrink-0">
              <MdPersonAdd />
            </div>
            <div>
              <Dialog.Title
                as="h2"
                className="text-xl font-extrabold text-slate-900 tracking-tight"
              >
                {userData ? "Update Member Profile" : "Add New Team Member"}
              </Dialog.Title>
              <p className="text-xs text-slate-500 mt-0.5">
                {userData
                  ? "Modify member designation, role, and account details"
                  : "Invite a student, TA, or instructor to your EduTasker workspace"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <MdClose className="text-lg" />
          </button>
        </div>

        {/* Live Member Preview Card */}
        <div
          style={{ padding: "14px 16px" }}
          className="rounded-2xl bg-gradient-to-r from-slate-50 via-blue-50/60 to-indigo-50/60 border border-blue-100/80 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center text-sm font-extrabold shadow-sm shrink-0">
              {initials}
            </div>
            <div className="truncate">
              <p className="text-sm font-extrabold text-slate-800 truncate">
                {watchedName}
              </p>
              <p className="text-xs text-slate-500 truncate">
                {watchedTitle} • <span className="text-blue-600">{watchedEmail}</span>{watchedPhone ? ` • ${watchedPhone}` : ""}
              </p>
            </div>
          </div>

          <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-blue-600 text-white shrink-0">
            {watchedRole}
          </span>
        </div>

        {/* Form Fields */}
        <div className="space-y-4">
          {/* Full Name & Email Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                <MdPerson className="text-blue-600 text-sm" />
                <span>Full Name *</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Md Kawser Ahmed"
                style={{ padding: "11px 14px" }}
                className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl text-sm font-medium text-slate-800 outline-none transition-all"
                {...register("name", { required: "Full name is required!" })}
              />
              {errors.name && (
                <p className="text-xs text-rose-500 font-semibold mt-1">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                <MdEmail className="text-blue-600 text-sm" />
                <span>Email Address *</span>
              </label>
              <input
                type="email"
                placeholder="e.g. kawser27ahmed@gmail.com"
                style={{ padding: "11px 14px" }}
                className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl text-sm font-medium text-slate-800 outline-none transition-all"
                {...register("email", {
                  required: "Email Address is required!",
                })}
              />
              {errors.email && (
                <p className="text-xs text-rose-500 font-semibold mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>
          </div>

                              {/* Student / Teacher ID */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
              <MdBadge className="text-blue-600 text-sm" />
              <span>Student / Teacher ID</span>
            </label>
            <input
              type="text"
              placeholder="e.g. 221-15-XXXX or TCH-101"
              style={{ padding: "11px 14px" }}
              className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl text-sm font-medium text-slate-800 outline-none transition-all"
              {...register("academicId")}
            />
          </div>

          {/* Phone Number (SMS) */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
              <MdPhone className="text-emerald-600 text-sm" />
              <span>Phone Number (SMS Alerts)</span>
            </label>
            <input
              type="tel"
              placeholder="e.g. 017XXXXXXXX"
              style={{ padding: "11px 14px" }}
              className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl text-sm font-medium text-slate-800 outline-none transition-all"
              {...register("phone")}
            />
          </div>

          {/* Interactive Quick Role Selector */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
              <MdAdminPanelSettings className="text-indigo-600 text-sm" />
              <span>Quick Select Role</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ROLE_PRESETS.map((preset) => {
                const isSelected =
                  watchedRole.toLowerCase() === preset.label.toLowerCase();
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setValue("role", preset.label, { shouldValidate: true });
                      if (!watch("title")) {
                        setValue("title", preset.title, { shouldValidate: true });
                      }
                    }}
                    style={{ padding: "9px 10px" }}
                    className={clsx(
                      "rounded-xl border text-xs font-extrabold transition-all cursor-pointer truncate",
                      isSelected
                        ? "bg-blue-600 border-blue-600 text-white shadow-sm shadow-blue-200"
                        : "bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:bg-blue-50/50"
                    )}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title & Custom Role Input Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                <MdBadge className="text-indigo-600 text-sm" />
                <span>Title / Designation *</span>
              </label>
              <input
                type="text"
                placeholder="e.g. CSE Final Year Student"
                style={{ padding: "11px 14px" }}
                className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl text-sm font-medium text-slate-800 outline-none transition-all"
                {...register("title", { required: "Title is required!" })}
              />
              {errors.title && (
                <p className="text-xs text-rose-500 font-semibold mt-1">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                <MdAdminPanelSettings className="text-indigo-600 text-sm" />
                <span>Role *</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Student / Admin"
                style={{ padding: "11px 14px" }}
                className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl text-sm font-medium text-slate-800 outline-none transition-all"
                {...register("role", { required: "User role is required!" })}
              />
              {errors.role && (
                <p className="text-xs text-rose-500 font-semibold mt-1">
                  {errors.role.message}
                </p>
              )}
            </div>
          </div>

          {!userData && (
            <div className="flex items-center gap-2 text-[11px] text-slate-500 bg-slate-50 px-3 py-2 rounded-xl border border-slate-100">
              <MdInfoOutline className="text-blue-500 text-base shrink-0" />
              <span>
                Default login password will automatically be set to the member&apos;s email address.
              </span>
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        {isLoading || isUpdating ? (
          <div className="py-4">
            <Loading />
          </div>
        ) : (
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
              style={{ padding: "10px 24px" }}
              className="rounded-xl text-xs font-extrabold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-200/80 transition-all cursor-pointer"
            >
              {userData ? "Save Changes" : "Add Member"}
            </button>
          </div>
        )}
      </form>
    </ModalWrapper>
  );
};

export default AddUser;



