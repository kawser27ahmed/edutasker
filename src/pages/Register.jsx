import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  MdPerson,
  MdBadge,
  MdEmail,
  MdPhone,
  MdNumbers,
  MdLock,
  MdVisibility,
  MdVisibilityOff,
  MdSchool,
  MdAdminPanelSettings,
  MdCheckCircle,
  MdArrowForward,
} from "react-icons/md";
import { Loading } from "../components";
import { useRegisterMutation } from "../redux/slices/api/authApiSlice";
import clsx from "clsx";

const Register = () => {
  const { user } = useSelector((state) => state.auth);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      accountType: "student",
    },
  });

  const navigate = useNavigate();
  const [registerUser, { isLoading }] = useRegisterMutation();

  const accountType = watch("accountType") || "student";
  const passwordValue = watch("password") || "";

  const getPasswordStrength = (pwd) => {
    if (!pwd) return { label: "", color: "bg-slate-200", width: "w-0" };
    if (pwd.length < 6)
      return { label: "Weak (min 6 chars)", color: "bg-rose-500", width: "w-1/3" };
    if (pwd.length < 9)
      return { label: "Fair", color: "bg-amber-500", width: "w-2/3" };
    return { label: "Strong", color: "bg-emerald-500", width: "w-full" };
  };

  const strength = getPasswordStrength(passwordValue);

  const handleRegister = async (data) => {
    try {
      const isAdmin = data.accountType === "admin";
      const payload = {
        name: data.name,
        title: data.title,
        role: isAdmin ? "Admin" : "Student",
        email: data.email,
        phone: data.phone,
        academicId: data.academicId,
        password: data.password,
        isAdmin: isAdmin,
      };

      await registerUser(payload).unwrap();
      toast.success("Registration successful! Please log in.");
      navigate("/log-in");
    } catch (err) {
      toast.error(err?.data?.message || err.error || "Registration failed");
    }
  };

  useEffect(() => {
    if (user) navigate("/dashboard");
  }, [user, navigate]);

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50/60 to-indigo-100/70 flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl shadow-slate-300/60 border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Brand & Onboarding Guide */}
        <div
          style={{ padding: "40px" }}
          className="lg:col-span-5 bg-gradient-to-br from-indigo-600 via-blue-600 to-violet-700 text-white flex flex-col justify-between relative overflow-hidden"
        >
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-blue-400/20 blur-2xl pointer-events-none" />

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
                Join EduTasker Today
              </span>
              <h1 className="text-3xl font-black leading-tight tracking-tight">
                Start Organizing Your Academic Workflow.
              </h1>
              <p className="text-sm text-blue-100/90 leading-relaxed">
                Create your account as a Student or Course Administrator to collaborate on projects, submit tasks, and track grades.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {[
                "Choose Student or Instructor / Admin workspace role",
                "Receive real-time task notifications and deadlines",
                "Track submission reviews and performance reports",
              ].map((point) => (
                <div key={point} className="flex items-center gap-2.5 text-xs text-blue-50">
                  <MdCheckCircle className="text-emerald-300 text-base shrink-0" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 pt-8 mt-6 border-t border-white/15 text-xs text-blue-100/80">
            Developed by Md. Kawser Ahmed
          </div>
        </div>

        {/* Right Registration Form */}
        <div
          style={{ padding: "36px 40px" }}
          className="lg:col-span-7 flex flex-col justify-center bg-white"
        >
          <div className="w-full max-w-lg mx-auto space-y-5">
            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Create Account
              </h2>
              <p className="text-sm text-slate-500">
                Select your role and fill in your details to get started.
              </p>
            </div>

            <form onSubmit={handleSubmit(handleRegister)} className="space-y-4">
              {/* Interactive Account Type Cards */}
              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                  Register As
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      value: "student",
                      label: "Student",
                      desc: "View tasks & submit work",
                      icon: <MdSchool className="text-xl" />,
                    },
                    {
                      value: "admin",
                      label: "Instructor / Admin",
                      desc: "Assign tasks & manage team",
                      icon: <MdAdminPanelSettings className="text-xl" />,
                    },
                  ].map((roleItem) => {
                    const active = accountType === roleItem.value;
                    return (
                      <button
                        key={roleItem.value}
                        type="button"
                        onClick={() =>
                          setValue("accountType", roleItem.value, {
                            shouldValidate: true,
                          })
                        }
                        style={{ padding: "12px 14px" }}
                        className={clsx(
                          "flex items-center gap-3 rounded-2xl border text-left transition-all cursor-pointer",
                          active
                            ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/15"
                            : "border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50"
                        )}
                      >
                        <div
                          className={clsx(
                            "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                            active
                              ? "bg-blue-600 text-white shadow-sm"
                              : "bg-slate-100 text-slate-600"
                          )}
                        >
                          {roleItem.icon}
                        </div>
                        <div className="min-w-0">
                          <p
                            className={clsx(
                              "text-xs font-extrabold truncate",
                              active ? "text-blue-700" : "text-slate-800"
                            )}
                          >
                            {roleItem.label}
                          </p>
                          <p className="text-[10.5px] text-slate-500 truncate mt-0.5">
                            {roleItem.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

                            {/* Dynamic Student ID / Teacher ID */}
              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                  {accountType === "admin" ? "Teacher / Instructor ID" : "Student ID"}
                </label>
                <div className="relative">
                  <MdNumbers className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
                  <input
                    type="text"
                    placeholder={accountType === "admin" ? "e.g. TCH-2026-101" : "e.g. 221-15-XXXX"}
                    style={{ padding: "11px 14px 11px 40px" }}
                    className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 rounded-xl text-sm font-medium text-slate-800 outline-none transition-all"
                    {...register("academicId", {
                      required: accountType === "admin" ? "Teacher ID is required!" : "Student ID is required!",
                    })}
                  />
                </div>
                {errors.academicId && (
                  <p className="text-xs text-rose-500 font-semibold mt-1">
                    {errors.academicId.message}
                  </p>
                )}
              </div>

              {/* Full Name & Department/Title Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <MdPerson className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
                    <input
                      type="text"
                      placeholder="Md Kawser Ahmed"
                      style={{ padding: "11px 14px 11px 40px" }}
                      className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 rounded-xl text-sm font-medium text-slate-800 outline-none transition-all"
                      {...register("name", {
                        required: "Full Name is required!",
                      })}
                    />
                  </div>
                  {errors.name && (
                    <p className="text-xs text-rose-500 font-semibold mt-1">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                    Department / Title
                  </label>
                  <div className="relative">
                    <MdBadge className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
                    <input
                      type="text"
                      placeholder="e.g. CSE Final Year / Lecturer"
                      style={{ padding: "11px 14px 11px 40px" }}
                      className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 rounded-xl text-sm font-medium text-slate-800 outline-none transition-all"
                      {...register("title", { required: "Title is required!" })}
                    />
                  </div>
                  {errors.title && (
                    <p className="text-xs text-rose-500 font-semibold mt-1">
                      {errors.title.message}
                    </p>
                  )}
                </div>
              </div>

                            {/* Email & Mobile Phone Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <MdEmail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
                    <input
                      type="email"
                      placeholder="kawser27ahmed@gmail.com"
                      style={{ padding: "11px 14px 11px 40px" }}
                      className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 rounded-xl text-sm font-medium text-slate-800 outline-none transition-all"
                      {...register("email", {
                        required: "Email Address is required!",
                      })}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-xs text-rose-500 font-semibold mt-1">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                    Phone Number (SMS)
                  </label>
                  <div className="relative">
                    <MdPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
                    <input
                      type="tel"
                      placeholder="017XXXXXXXX"
                      style={{ padding: "11px 14px 11px 40px" }}
                      className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 rounded-xl text-sm font-medium text-slate-800 outline-none transition-all"
                      {...register("phone", {
                        required: "Phone Number is required for SMS alerts!",
                      })}
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-xs text-rose-500 font-semibold mt-1">
                      {errors.phone.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Password with Strength Indicator & Show/Hide Toggle */}
              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <MdLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a secure password"
                    style={{ padding: "11px 44px 11px 40px" }}
                    className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 rounded-xl text-sm font-medium text-slate-800 outline-none transition-all"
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

                {passwordValue && (
                  <div className="mt-2 space-y-1">
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${strength.color} ${strength.width}`}
                      />
                    </div>
                    <p className="text-[11px] font-semibold text-slate-500">
                      Password strength: <span className="text-slate-700">{strength.label}</span>
                    </p>
                  </div>
                )}

                {errors.password && (
                  <p className="text-xs text-rose-500 font-semibold mt-1">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              {isLoading ? (
                <div className="py-2">
                  <Loading />
                </div>
              ) : (
                <button
                  type="submit"
                  style={{ padding: "13px 20px" }}
                  className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-extrabold shadow-lg shadow-blue-200/80 flex items-center justify-center gap-2 transition-all cursor-pointer group mt-2"
                >
                  <span>Create Account</span>
                  <MdArrowForward className="text-base group-hover:translate-x-1 transition-transform" />
                </button>
              )}
            </form>

            {/* Footer Link */}
            <div className="pt-3 border-t border-slate-100 text-center">
              <p className="text-sm text-slate-600">
                Already have an account?{" "}
                <Link
                  to="/log-in"
                  className="text-blue-600 font-extrabold hover:text-blue-700 hover:underline"
                >
                  Log in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;




