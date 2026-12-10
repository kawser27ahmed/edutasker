const BASE_URL = (import.meta.env.VITE_APP_BASE_URL || "http://localhost:5000") + "/api";
import React, { useEffect, useState } from "react";
import { FaUserGraduate, FaUserShield, FaEnvelope } from "react-icons/fa";
import { Title } from "../components";
import { getInitials } from "../utils";

const Classmates = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const res = await fetch(`${BASE_URL}/extra/classmates`, { credentials: "include" });
        const data = await res.json();
        if (data.status) setMembers(data.users);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMembers();
  }, []);

  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <Title title="Team & Classmates" />
        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
          Members: {members.length}
        </span>
      </div>

      {loading ? (
        <p className="text-center text-gray-500 py-10">Loading members...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {members.map((m) => (
            <div key={m._id} className="bg-white p-5 rounded-lg shadow-md flex items-center gap-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-base shrink-0 ${m.isAdmin ? "bg-purple-600" : "bg-blue-600"}`}>
                {getInitials(m.name)}
              </div>
              <div className="overflow-hidden">
                <h4 className="font-bold text-gray-800 truncate">{m.name}</h4>
                <p className="text-xs text-gray-500 truncate">{m.title || "Department Member"}</p>
                <p className="text-xs text-gray-400 flex items-center gap-1 mt-1 truncate">
                  <FaEnvelope className="shrink-0" /> {m.email}
                </p>
                <span className={`inline-flex items-center gap-1 mt-2 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${m.isAdmin ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"}`}>
                  {m.isAdmin ? <FaUserShield /> : <FaUserGraduate />}
                  {m.isAdmin ? "Admin / Instructor" : m.role || "Student"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Classmates;


