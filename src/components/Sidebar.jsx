import React, { useState } from "react";
import {
  MdDashboard,
  MdSettings,
  MdAnalytics,
  MdCampaign,
  MdRateReview,
} from "react-icons/md";
import { FaComments, FaTasks, FaTrashAlt, FaUsers } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { setOpenSidebar } from "../redux/slices/authSlice";
import clsx from "clsx";

const Sidebar = ({ isMobile = false }) => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const location = useLocation();
  const path = location.pathname.toLowerCase();

  // Collapsed by default on desktop; opens smoothly on mouse hover
  const [isHovered, setIsHovered] = useState(false);
  const isExpanded = isMobile || isHovered;

  const closeSidebar = () => {
    if (isMobile) dispatch(setOpenSidebar(false));
  };

  const navSections = [
    {
      heading: user?.isAdmin ? "INSTRUCTOR OVERVIEW" : "STUDENT OVERVIEW",
      items: [
        {
          label: "Dashboard",
          sub: "Overview & quick stats",
          link: "/dashboard",
          icon: <MdDashboard />,
        },
        {
          label: "Tasks",
          sub: user?.isAdmin ? "Create & assign tasks" : "My assigned tasks",
          link: "/tasks",
          icon: <FaTasks />,
        },
      ],
    },
    ...(user?.isAdmin
      ? [
          {
            heading: "TEACHING & CONTROL",
            items: [
              {
                label: "Submission Review",
                sub: "Review & grade student work",
                link: "/completed/completed",
                badge: "GRADE",
                icon: <MdRateReview />,
              },
              {
                label: "Analytics & Reports",
                sub: "Student progress metrics",
                link: "/in-progress/in progress",
                icon: <MdAnalytics />,
              },
              {
                label: "Post Notice / Resource",
                sub: "Announcements & slides",
                link: "/todo/todo",
                icon: <MdCampaign />,
              },
              {
                label: "Class Chat",
                sub: "Live discussion with students",
                link: "/chat",
                badge: "LIVE",
                icon: <FaComments />,
              },
            ],
          },
        ]
      : [
          {
            heading: "STUDENT WORKSPACE",
            items: [
              {
                label: "Class Chat",
                sub: "Chat with classmates & teacher",
                link: "/chat",
                badge: "LIVE",
                icon: <FaComments />,
              },
              {
                label: "My Submissions",
                sub: "Completed & graded tasks",
                link: "/completed/completed",
                icon: <MdRateReview />,
              },
              {
                label: "Course Notices",
                sub: "Announcements & study slides",
                link: "/todo/todo",
                icon: <MdCampaign />,
              },
            ],
          },
        ]),
    ...(user?.isAdmin
      ? [
          {
            heading: "ADMINISTRATION",
            items: [
              {
                label: "Team Management",
                sub: "Students & user roles",
                link: "/team",
                icon: <FaUsers />,
              },
              {
                label: "Trash & Recovery",
                sub: "Restore deleted tasks",
                link: "/trashed",
                icon: <FaTrashAlt />,
              },
            ],
          },
        ]
      : []),
  ];

  return (
    <aside
      onMouseEnter={() => !isMobile && setIsHovered(true)}
      onMouseLeave={() => !isMobile && setIsHovered(false)}
      className={clsx(
        "h-full flex flex-col justify-between bg-gradient-to-b from-white via-slate-50/40 to-white border-r border-slate-200/80 py-5 select-none overflow-y-auto overflow-x-hidden transition-all duration-300 ease-in-out",
        isExpanded ? "w-72 px-4 shadow-xl shadow-slate-200/50" : "w-20 px-2.5"
      )}
    >
      <div className="space-y-6">
        {/* Interactive Logo Showcase */}
        <Link
          to="/dashboard"
          onClick={closeSidebar}
          className={clsx(
            "flex items-center justify-center rounded-2xl bg-gradient-to-r from-slate-50 via-blue-50/50 to-indigo-50/50 border border-slate-100 hover:border-blue-200 transition-all duration-300 group overflow-hidden",
            isExpanded ? "py-3.5 px-4" : "py-2.5 px-1"
          )}
        >
          <img
            src="/logo.png"
            alt="EduTasker"
            className={clsx(
              "object-contain transition-all duration-300 group-hover:scale-105",
              isExpanded ? "h-16 w-full max-w-[210px]" : "h-10 w-14"
            )}
          />
        </Link>

        {/* Navigation Sections */}
        <div className="space-y-5">
          {navSections.map((section) => (
            <div key={section.heading} className="space-y-2">
              {isExpanded ? (
                <div className="flex items-center gap-2 px-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500/70 shrink-0" />
                  <p className="text-[10.5px] font-extrabold tracking-[0.12em] text-slate-400 uppercase whitespace-nowrap">
                    {section.heading}
                  </p>
                </div>
              ) : (
                <div className="w-6 h-[1.5px] bg-slate-200 mx-auto rounded-full" />
              )}

              <div className="space-y-1.5">
                {section.items.map((el) => {
                  const isActive = path === el.link.toLowerCase();
                  return (
                    <Link
                      key={el.label}
                      to={el.link}
                      onClick={closeSidebar}
                      title={!isExpanded ? el.label : undefined}
                      className={clsx(
                        "relative w-full flex items-center rounded-2xl transition-all duration-200 group overflow-hidden",
                        isExpanded
                          ? "justify-between px-3.5 py-2.5"
                          : "justify-center py-2.5 px-0",
                        isActive
                          ? "bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white shadow-md shadow-blue-200/80"
                          : "text-slate-700 hover:bg-blue-50/70"
                      )}
                    >
                      {/* Left Active Indicator Bar */}
                      {isActive && (
                        <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-white" />
                      )}

                      <div
                        className={clsx(
                          "flex items-center min-w-0",
                          isExpanded ? "gap-3.5" : "justify-center"
                        )}
                      >
                        <span
                          className={clsx(
                            "w-9 h-9 rounded-xl flex items-center justify-center text-[17px] shrink-0 transition-all duration-200",
                            isActive
                              ? "bg-white/20 text-white shadow-inner"
                              : "bg-slate-100/90 text-indigo-600 group-hover:bg-blue-600 group-hover:text-white group-hover:scale-105"
                          )}
                        >
                          {el.icon}
                        </span>

                        {isExpanded && (
                          <div className="truncate">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={clsx(
                                  "text-[13.5px] font-extrabold tracking-tight truncate transition-colors",
                                  isActive
                                    ? "text-white"
                                    : "text-slate-800 group-hover:text-blue-700"
                                )}
                              >
                                {el.label}
                              </span>
                              {el.badge && (
                                <span
                                  className={clsx(
                                    "text-[9px] font-black px-1.5 py-0.5 rounded-md tracking-wider uppercase",
                                    isActive
                                      ? "bg-white/25 text-white"
                                      : "bg-purple-100 text-purple-700"
                                  )}
                                >
                                  {el.badge}
                                </span>
                              )}
                            </div>
                            <p
                              className={clsx(
                                "text-[11px] font-medium truncate mt-0.5",
                                isActive
                                  ? "text-blue-100"
                                  : "text-slate-400 group-hover:text-slate-500"
                              )}
                            >
                              {el.sub}
                            </p>
                          </div>
                        )}
                      </div>

                      {isExpanded && (
                        <span
                          className={clsx(
                            "text-base font-bold transition-transform duration-200 group-hover:translate-x-1",
                            isActive
                              ? "text-white"
                              : "text-slate-300 group-hover:text-blue-600"
                          )}
                        >
                          ›
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Logged-in User & Settings Card */}
      <div className="pt-4 border-t border-slate-100 mt-4">
        <Link
          to="/settings"
          onClick={closeSidebar}
          title={!isExpanded ? `${user?.name || "User"} (Active) - Settings` : undefined}
          className={clsx(
            "w-full flex items-center rounded-2xl transition-all duration-200 group",
            isExpanded
              ? "justify-between px-3.5 py-3"
              : "justify-center py-2.5 px-0",
            path === "/settings"
              ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-200/80"
              : "bg-slate-50/90 hover:bg-blue-50/80 border border-slate-200/70 hover:border-blue-200"
          )}
        >
          <div
            className={clsx(
              "flex items-center min-w-0",
              isExpanded ? "gap-3" : "justify-center"
            )}
          >
            <div className="relative shrink-0">
              <span
                className={clsx(
                  "w-9 h-9 rounded-xl flex items-center justify-center text-xs font-extrabold",
                  path === "/settings"
                    ? "bg-white/20 text-white"
                    : "bg-blue-600 text-white shadow-xs"
                )}
              >
                {(user?.name || "U").slice(0, 2).toUpperCase()}
              </span>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white animate-pulse" />
            </div>

            {isExpanded && (
              <div className="truncate">
                <div className="flex items-center gap-1.5">
                  <p
                    className={clsx(
                      "text-[13px] font-extrabold tracking-tight truncate leading-tight",
                      path === "/settings"
                        ? "text-white"
                        : "text-slate-800 group-hover:text-blue-700"
                    )}
                  >
                    {user?.name || "User"}
                  </p>
                  <span
                    className={clsx(
                      "inline-flex items-center gap-1 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full shrink-0",
                      path === "/settings"
                        ? "bg-emerald-400/25 text-emerald-100"
                        : "bg-emerald-100 text-emerald-700"
                    )}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Active
                  </span>
                </div>

                <p
                  className={clsx(
                    "text-[11px] font-medium mt-0.5 flex items-center gap-1",
                    path === "/settings" ? "text-blue-100" : "text-slate-400"
                  )}
                >
                  <MdSettings className="text-xs group-hover:rotate-90 transition-transform duration-300" />
                  <span>Account & settings</span>
                </p>
              </div>
            )}
          </div>

          {isExpanded && (
            <span
              className={clsx(
                "text-base font-bold transition-transform duration-200 group-hover:translate-x-1 shrink-0",
                path === "/settings" ? "text-white" : "text-blue-500"
              )}
            >
              ›
            </span>
          )}
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;


