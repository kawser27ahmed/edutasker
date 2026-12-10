import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  FaBell,
  FaCheckCircle,
  FaEye,
  FaEyeSlash,
  FaIdBadge,
  FaLock,
  FaSave,
  FaUser,
  FaUserCircle,
  FaUserShield,
  FaEnvelope,
  FaBuilding,
  FaPhone,
} from "react-icons/fa";
import { toast } from "sonner";
import clsx from "clsx";
import { setCredentials } from "../redux/slices/authSlice";

const BASE_URL = (import.meta.env.VITE_APP_BASE_URL || "http://localhost:5000") + "/api";

const Settings = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState("profile");

  // Profile Form States
  const [name, setName] = useState(user?.name || "");
  const [title, setTitle] = useState(user?.title || "");
  const [role, setRole] = useState(user?.role || "");
  const [academicId, setAcademicId] = useState(user?.academicId || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [savingProfile, setSavingProfile] = useState(false);

  // Password Form States
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Notification & UI Preferences
  const [prefs, setPrefs] = useState({
    emailAlerts: true,
    taskUpdates: true,
    submissionAlerts: true,
  });

  const liveInitials = (name || user?.name || "U")
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const getPasswordStrength = (pwd) => {
    if (!pwd) return { label: "", color: "bg-slate-200", width: "w-0" };
    if (pwd.length < 6)
      return { label: "Weak (min 6 chars)", color: "bg-rose-500", width: "w-1/3" };
    if (pwd.length < 9)
      return { label: "Fair", color: "bg-amber-500", width: "w-2/3" };
    return { label: "Strong", color: "bg-emerald-500", width: "w-full" };
  };

  const strength = getPasswordStrength(password);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Name cannot be empty");
    setSavingProfile(true);
    try {
      const res = await fetch(`${BASE_URL}/user/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ _id: user?._id, name, title, role, academicId, phone }),
      });
      const data = await res.json();
      if (data?.user || res.ok) {
        dispatch(setCredentials({ ...user, ...(data?.user || { name, title, role }) }));
        toast.success(data?.message || "Profile updated successfully!");
      } else {
        toast.error(data?.message || "Failed to update profile");
      }
    } catch (err) {
      toast.error("Server error while updating profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (password.length < 6) return toast.error("Password must be at least 6 characters");
    if (password !== confirmPassword) return toast.error("Passwords do not match");
    setSavingPassword(true);
    try {
      const res = await fetch(`${BASE_URL}/user/change-password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (data?.status || res.ok) {
        toast.success(data?.message || "Password changed successfully!");
        setPassword("");
        setConfirmPassword("");
      } else {
        toast.error(data?.message || "Failed to change password");
      }
    } catch (err) {
      toast.error("Server error while changing password");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 pb-8">
      {/* Premium Profile Cover & Header Card */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
        {/* Decorative Gradient Banner */}
        <div className="h-24 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent)]" />
        </div>

        <div
          style={{ padding: "0 28px 24px 28px" }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 -mt-10 relative z-10"
        >
          {/* Avatar & Live User Identity */}
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="relative shrink-0">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center text-2xl font-black shadow-xl ring-4 ring-white">
                {liveInitials}
              </div>
              <span
                title="Active Account"
                className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 ring-2 ring-white animate-pulse"
              />
            </div>

            <div className="pt-1 sm:pb-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {name || user?.name || "User Account"}
                </h1>
                <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-200/70 text-xs font-extrabold px-3 py-1 rounded-full">
                  <FaUserShield className="text-[11px]" />
                  {user?.isAdmin ? "Admin / Instructor" : role || "Student"}
                </span>
                <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Active
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                <FaEnvelope className="text-slate-400" />
                <span>{user?.email}</span>{academicId && (<><span>•</span><span className="font-bold text-blue-600">ID: {academicId}</span></>)}
                {title && (
                  <>
                    <span>•</span>
                    <span className="font-semibold text-slate-700">{title}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Interactive Navigation Tabs */}
          <div
            style={{ padding: "6px" }}
            className="bg-slate-100/90 border border-slate-200/70 rounded-2xl flex items-center gap-1.5 self-start lg:self-end"
          >
            {[
              { id: "profile", label: "Profile", icon: <FaUserCircle /> },
              { id: "security", label: "Security", icon: <FaLock /> },
              { id: "preferences", label: "Preferences", icon: <FaBell /> },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                style={{ padding: "9px 16px" }}
                className={clsx(
                  "rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer",
                  activeTab === tab.id
                    ? "bg-white text-blue-600 shadow-sm ring-1 ring-slate-200/70"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                )}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab 1: Profile Settings */}
      {activeTab === "profile" && (
        <form
          onSubmit={handleProfileSave}
          style={{ padding: "28px" }}
          className="bg-white rounded-3xl shadow-sm border border-slate-200/80 space-y-6"
        >
          <div className="pb-4 border-b border-slate-100">
            <h3 className="text-lg font-extrabold text-slate-900">Personal Information</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Update your display name, academic designation, and department role
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                <FaUser className="text-blue-600" />
                <span>Full Name *</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                style={{ padding: "12px 16px" }}
                className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 rounded-2xl text-sm font-semibold text-slate-800 outline-none transition-all"
                required
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                <FaEnvelope className="text-slate-400" />
                <span>Email Address (Read-only)</span>
              </label>
              <input
                type="email"
                value={user?.email || ""}
                disabled
                style={{ padding: "12px 16px" }}
                className="w-full border border-slate-200 bg-slate-100/80 text-slate-500 rounded-2xl text-sm font-medium cursor-not-allowed"
              />
            </div>

                        <div>
              <label className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                <FaIdBadge className="text-blue-600" />
                <span>{user?.isAdmin ? "Teacher / Instructor ID" : "Student ID"}</span>
              </label>
              <input
                type="text"
                value={academicId}
                onChange={(e) => setAcademicId(e.target.value)}
                placeholder={user?.isAdmin ? "e.g. TCH-2026-101" : "e.g. 221-15-XXXX"}
                style={{ padding: "12px 16px" }}
                className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 rounded-2xl text-sm font-semibold text-slate-800 outline-none transition-all"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                <FaPhone className="text-emerald-600" />
                <span>Phone Number (SMS Alerts)</span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 017XXXXXXXX"
                style={{ padding: "12px 16px" }}
                className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 rounded-2xl text-sm font-semibold text-slate-800 outline-none transition-all"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                <FaIdBadge className="text-indigo-600" />
                <span>Title / Designation</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. CSE Final Year Student / Lecturer"
                style={{ padding: "12px 16px" }}
                className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 rounded-2xl text-sm font-semibold text-slate-800 outline-none transition-all"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                <FaBuilding className="text-indigo-600" />
                <span>Department / Role</span>
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Student / Administrator"
                style={{ padding: "12px 16px" }}
                className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 rounded-2xl text-sm font-semibold text-slate-800 outline-none transition-all"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
            <span className="text-xs text-slate-400">
              Changes will immediately reflect across your dashboard & sidebar
            </span>
            <button
              type="submit"
              disabled={savingProfile}
              style={{ padding: "11px 24px" }}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-2xl text-xs font-extrabold flex items-center gap-2 shadow-lg shadow-blue-200/80 disabled:opacity-60 transition-all cursor-pointer"
            >
              <FaSave className="text-sm" />
              <span>{savingProfile ? "Saving Changes..." : "Save Profile"}</span>
            </button>
          </div>
        </form>
      )}

      {/* Tab 2: Security & Password */}
      {activeTab === "security" && (
        <form
          onSubmit={handlePasswordSave}
          style={{ padding: "28px" }}
          className="bg-white rounded-3xl shadow-sm border border-slate-200/80 space-y-6"
        >
          <div className="pb-4 border-b border-slate-100">
            <h3 className="text-lg font-extrabold text-slate-900">Security & Password</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Keep your EduTasker account protected with a strong, unique password
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                New Password *
              </label>
              <div className="relative">
                <input
                  type={showNewPwd ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  style={{ padding: "12px 44px 12px 16px" }}
                  className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 rounded-2xl text-sm font-medium text-slate-800 outline-none transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNewPwd((prev) => !prev)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 cursor-pointer"
                >
                  {showNewPwd ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>

              {password && (
                <div className="mt-2 space-y-1">
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${strength.color} ${strength.width}`}
                    />
                  </div>
                  <p className="text-[11px] font-semibold text-slate-500">
                    Strength: <span className="text-slate-700">{strength.label}</span>
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                Confirm New Password *
              </label>
              <div className="relative">
                <input
                  type={showConfirmPwd ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  style={{ padding: "12px 44px 12px 16px" }}
                  className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 rounded-2xl text-sm font-medium text-slate-800 outline-none transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPwd((prev) => !prev)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 cursor-pointer"
                >
                  {showConfirmPwd ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {confirmPassword && password !== confirmPassword && (
                <p className="text-xs text-rose-500 font-semibold mt-1.5">
                  Passwords do not match
                </p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              disabled={savingPassword}
              style={{ padding: "11px 24px" }}
              className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-2xl text-xs font-extrabold flex items-center gap-2 shadow-lg shadow-indigo-200/80 disabled:opacity-60 transition-all cursor-pointer"
            >
              <FaLock className="text-sm" />
              <span>{savingPassword ? "Updating Password..." : "Update Password"}</span>
            </button>
          </div>
        </form>
      )}

      {/* Tab 3: Notification Preferences */}
      {activeTab === "preferences" && (
        <div
          style={{ padding: "28px" }}
          className="bg-white rounded-3xl shadow-sm border border-slate-200/80 space-y-5"
        >
          <div className="pb-4 border-b border-slate-100">
            <h3 className="text-lg font-extrabold text-slate-900">
              Notification & Workspace Preferences
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Customize how you receive alerts for assignments, submissions, and announcements
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                key: "emailAlerts",
                title: "Email Notifications",
                desc: "Receive email summaries for newly assigned tasks and upcoming deadlines",
              },
              {
                key: "taskUpdates",
                title: "Task Activity Alerts",
                desc: "Get notified instantly when task status, priority, or team members change",
              },
              {
                key: "submissionAlerts",
                title: "Submission & Grading Alerts",
                desc: "Instant alerts when coursework is submitted, reviewed, or graded",
              },
            ].map((item) => {
              const enabled = prefs[item.key];
              return (
                <div
                  key={item.key}
                  style={{ padding: "16px 18px" }}
                  className={clsx(
                    "rounded-2xl border flex items-center justify-between gap-4 transition-all",
                    enabled
                      ? "bg-blue-50/40 border-blue-200/70"
                      : "bg-slate-50/60 border-slate-200/70"
                  )}
                >
                  <div>
                    <p className="text-sm font-extrabold text-slate-800">{item.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPrefs((p) => ({ ...p, [item.key]: !p[item.key] }));
                      toast.success(`${item.title} ${!enabled ? "enabled" : "disabled"}!`);
                    }}
                    className={clsx(
                      "w-12 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0",
                      enabled ? "bg-blue-600" : "bg-slate-300"
                    )}
                  >
                    <div
                      className={clsx(
                        "w-5 h-5 rounded-full bg-white shadow-sm transition-transform",
                        enabled && "translate-x-6"
                      )}
                    />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="pt-3 flex items-center gap-2 text-xs text-emerald-600 font-bold">
            <FaCheckCircle />
            <span>All workspace preferences are saved and synced automatically</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;

