import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  MdEmail,
  MdLock,
  MdVisibility,
  MdVisibilityOff,
  MdCheckCircle,
  MdTaskAlt,
  MdInsights,
  MdGroups,
  MdArrowForward,
  MdLockReset,
  MdClose,
} from "react-icons/md";
import { Loading } from "../components";
import { useLoginMutation } from "../redux/slices/api/authApiSlice";
import { setCredentials } from "../redux/slices/authSlice";

const BASE_URL = (import.meta.env.VITE_APP_BASE_URL || "http://localhost:5000") + "/api";

const Login = () => {
  const { user } = useSelector((state) => state.auth);
  const [showPassword, setShowPassword] = useState(false);

  // Forgot Password Modal State
  const [openForgot, setOpenForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPass, setShowNewPass] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm();

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginMutation();

  const handleLogin = async (data) => {
    try {
      const res = await login(data).unwrap();
      dispatch(setCredentials(res));
      toast.success(`Welcome back, ${res?.name || "User"}!`);
      navigate("/dashboard");
    } catch (err) {
      toast.error(err?.data?.message || err.error || "Invalid credentials");
    }
  };

  const openResetModal = () => {
    const typedEmail = getValues("email") || "";
    setResetEmail(typedEmail);
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setOpenForgot(true);
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    if (!resetEmail.trim() || !oldPassword) {
      return toast.error("Please enter your email and previous password.");
    }
    if (false) {
      return toast.error("Please enter your registered email address.");
    }
    if (newPassword.length < 6) {
      return toast.error("New password must be at least 6 characters long.");
    }
    if (newPassword !== confirmPassword) {
      return toast.error("Passwords do not match!");
    }

    setResetLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/user/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: resetEmail.trim(),
          oldPassword,
          newPassword,
        }),
      });
      const result = await response.json();

      if (!response.ok || !result.status) {
        throw new Error(result.message || "Failed to reset password.");
      }

      toast.success(result.message || "Password reset successful!");
      setValue("email", resetEmail.trim());
      setOpenForgot(false);
    } catch (err) {
      toast.error(err.message || "Could not reset password.");
    } finally {
      setResetLoading(false);
    }
  };

  useEffect(() => {
    if (user) navigate("/dashboard");
  }, [user, navigate]);

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50/60 to-indigo-100/70 flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl shadow-slate-300/60 border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Brand & Feature Showcase */}
        <div
          style={{ padding: "40px" }}
          className="lg:col-span-6 bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 text-white flex flex-col justify-between relative overflow-hidden"
        >
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-indigo-400/20 blur-2xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <div style={{ padding: "14px 24px" }} className="w-full flex items-center justify-center bg-white rounded-2xl shadow-xl">
              <img
                src="/logo.png"
                alt="EduTasker"
                className="h-24 w-full max-w-[340px] object-contain"
              />
            </div>

            <div className="space-y-3 pt-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest bg-white/15 border border-white/25 px-3 py-1 rounded-full text-blue-100">
                Academic Task & Workflow Platform
              </span>
              <h1 className="text-3xl sm:text-4xl font-black leading-tight tracking-tight">
                Manage Assignments, Teams & Deadlines Effortlessly.
              </h1>
              <p className="text-sm text-blue-100/90 leading-relaxed max-w-md">
                A unified workspace for instructors and students to assign coursework, track real-time progress, and review submissions seamlessly.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {[
                {
                  icon: <MdTaskAlt className="text-lg text-emerald-300" />,
                  title: "Smart Assignment Board",
                  desc: "Organize tasks across To Do, In Progress, and Completed stages.",
                },
                {
                  icon: <MdInsights className="text-lg text-amber-300" />,
                  title: "Real-Time Priority Analytics",
                  desc: "Monitor completion rates and workload distribution at a glance.",
                },
                {
                  icon: <MdGroups className="text-lg text-sky-300" />,
                  title: "Instructor & Student Collaboration",
                  desc: "Role-based access with instant team visibility and feedback.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  style={{ padding: "12px 14px" }}
                  className="flex items-start gap-3 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs"
                >
                  <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center shrink-0 mt-0.5">
                    {item.icon}
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-white">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-blue-100/80 mt-0.5">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 pt-8 mt-6 border-t border-white/15 flex items-center justify-between text-xs text-blue-100/80">
            <span className="font-bold text-white">
              Developed by Md. Kawser Ahmed
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-white">
              <MdCheckCircle className="text-emerald-300" /> Secure Portal
            </span>
          </div>
        </div>

        {/* Right Interactive Login Form */}
        <div
          style={{ padding: "40px" }}
          className="lg:col-span-6 flex flex-col justify-center bg-white"
        >
          <div className="w-full max-w-md mx-auto space-y-6">
            <div className="space-y-1.5">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Welcome back!
              </h2>
              <p className="text-sm text-slate-500">
                Sign in with your account credentials to access your dashboard.
              </p>
            </div>

            <form onSubmit={handleSubmit(handleLogin)} className="space-y-5">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <MdEmail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
                  <input
                    type="email"
                    placeholder="kawser27ahmed@gmail.com"
                    style={{ padding: "12px 16px 12px 42px" }}
                    className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 rounded-2xl text-sm font-medium text-slate-800 outline-none transition-all"
                    {...register("email", {
                      required: "Email Address is required!",
                    })}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-rose-500 font-semibold mt-1.5">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={openResetModal}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>

                <div className="relative">
                  <MdLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    style={{ padding: "12px 44px 12px 42px" }}
                    className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 rounded-2xl text-sm font-medium text-slate-800 outline-none transition-all"
                    {...register("password", {
                      required: "Password is required!",
                    })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <MdVisibilityOff className="text-lg" />
                    ) : (
                      <MdVisibility className="text-lg" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-rose-500 font-semibold mt-1.5">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    defaultChecked
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>Keep me signed in on this device</span>
                </label>
              </div>

              {isLoading ? (
                <div className="py-2">
                  <Loading />
                </div>
              ) : (
                <button
                  type="submit"
                  style={{ padding: "13px 20px" }}
                  className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-extrabold shadow-lg shadow-blue-200/80 flex items-center justify-center gap-2 transition-all cursor-pointer group"
                >
                  <span>Log in to Workspace</span>
                  <MdArrowForward className="text-base group-hover:translate-x-1 transition-transform" />
                </button>
              )}
            </form>

            <div className="pt-4 border-t border-slate-100 text-center">
              <p className="text-sm text-slate-600">
                Don&apos;t have an account yet?{" "}
                <Link
                  to="/register"
                  className="text-blue-600 font-extrabold hover:text-blue-700 hover:underline"
                >
                  Create an Account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Forgot / Reset Password Modal */}
      {openForgot && (
        <div
          onClick={() => setOpenForgot(false)}
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
          >
            {/* Modal Header */}
            <div
              style={{ padding: "20px 24px" }}
              className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center text-2xl">
                  <MdLockReset />
                </div>
                <div>
                  <h3 className="text-base font-black tracking-tight">
                    Reset Account Password
                  </h3>
                  <p className="text-[11px] text-blue-100">
                    Verify your email & previous password to set a new one
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpenForgot(false)}
                className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
              >
                <MdClose />
              </button>
            </div>

            {/* Modal Form */}
            <form
              onSubmit={handlePasswordReset}
              style={{ padding: "24px" }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                  Registered Email Address
                </label>
                <div className="relative">
                  <MdEmail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="Enter your account email"
                    style={{ padding: "11px 14px 11px 40px" }}
                    className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-600 rounded-xl text-sm font-medium text-slate-800 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                  Previous Password
                </label>
                <div className="relative">
                  <MdLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
                  <input
                    type={showNewPass ? "text" : "password"}
                    required
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder="Enter your previous password"
                    style={{ padding: "11px 40px 11px 40px" }}
                    className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-600 rounded-xl text-sm font-medium text-slate-800 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPass((p) => !p)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 cursor-pointer"
                  >
                    {showNewPass ? <MdVisibilityOff /> : <MdVisibility />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <MdLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
                  <input
                    type={showNewPass ? "text" : "password"}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    style={{ padding: "11px 40px 11px 40px" }}
                    className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-600 rounded-xl text-sm font-medium text-slate-800 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPass((p) => !p)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 cursor-pointer"
                  >
                    {showNewPass ? <MdVisibilityOff /> : <MdVisibility />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <MdLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
                  <input
                    type={showNewPass ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    style={{ padding: "11px 14px 11px 40px" }}
                    className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-600 rounded-xl text-sm font-medium text-slate-800 outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setOpenForgot(false)}
                  style={{ padding: "10px 18px" }}
                  className="rounded-xl border border-slate-200 text-xs font-extrabold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetLoading}
                  style={{ padding: "10px 22px" }}
                  className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-extrabold shadow-md cursor-pointer disabled:opacity-60"
                >
                  {resetLoading ? "Updating..." : "Reset Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;



