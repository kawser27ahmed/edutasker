import React, { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { MdEmail, MdBadge, MdVerifiedUser } from "react-icons/md";

const getInitials = (name = "U") =>
  name
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

const UserInfo = ({ user, sizeClass = "w-7 h-7 text-[11px]", bgClass = "bg-blue-600" }) => {
  const [coords, setCoords] = useState(null);
  const triggerRef = useRef(null);

  if (!user) return null;

  const isActive = user?.isActive !== false;

  const handleMouseEnter = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const cardWidth = 288;
    const margin = 12;
    let left = rect.left + rect.width / 2 - cardWidth / 2;
    if (left < margin) left = margin;
    if (left + cardWidth > window.innerWidth - margin) {
      left = window.innerWidth - cardWidth - margin;
    }
    const openAbove = rect.bottom + 210 > window.innerHeight;
    setCoords({
      left,
      top: openAbove ? rect.top - 10 : rect.bottom + 10,
      openAbove,
    });
  };

  return (
    <div
      ref={triggerRef}
      className="inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setCoords(null)}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        className="group inline-flex items-center outline-none focus:outline-none cursor-pointer"
      >
        <span
          className={`${sizeClass} ${bgClass} rounded-full flex items-center justify-center text-white font-bold ring-2 ring-white shadow-xs transition-transform duration-200 group-hover:scale-110 group-hover:ring-blue-400`}
        >
          {getInitials(user?.name || "U")}
        </span>
      </button>

      {coords &&
        createPortal(
          <div
            style={{
              position: "fixed",
              left: `${coords.left}px`,
              top: `${coords.top}px`,
              transform: coords.openAbove ? "translateY(-100%)" : "translateY(0)",
              zIndex: 2147483647,
            }}
            className="w-72 pointer-events-none"
          >
            <div className="overflow-hidden rounded-2xl bg-white shadow-2xl shadow-slate-500/30 ring-1 ring-slate-200 p-4 text-left">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <div className="relative shrink-0">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center text-base font-extrabold shadow-md shadow-blue-200">
                    {getInitials(user?.name || "U")}
                  </div>
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ring-2 ring-white ${
                      isActive ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-slate-900 truncate">
                    {user?.name || "Team Member"}
                  </p>

                  <div className="flex items-center gap-1.5 mt-1">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        isActive
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200/70"
                          : "bg-amber-50 text-amber-700 border border-amber-200/70"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isActive ? "bg-emerald-500" : "bg-amber-500"
                        }`}
                      />
                      {isActive ? "Active" : "Disabled"}
                    </span>

                    {user?.isAdmin && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                        <MdVerifiedUser className="text-xs" />
                        Admin
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-3 space-y-2.5 text-xs">
                <div className="flex items-center gap-2.5 text-slate-600">
                  <MdBadge className="text-indigo-500 text-base shrink-0" />
                  <div className="truncate">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Title / Role
                    </span>
                    <span className="font-semibold text-slate-800">
                      {user?.title || user?.role || "Member"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 text-slate-600">
                  <MdEmail className="text-blue-500 text-base shrink-0" />
                  <div className="truncate">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Email Address
                    </span>
                    <span className="font-medium text-blue-600 truncate block">
                      {user?.email || "No email provided"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default UserInfo;
