import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import {
  FaComments,
  FaPaperPlane,
  FaUsers,
  FaHashtag,
  FaCircle,
  FaSmile,
} from "react-icons/fa";
import moment from "moment";
import clsx from "clsx";

const CHANNELS = [
  { id: "general", name: "General Class Chat", desc: "Course announcements & open discussion" },
  { id: "assignments", name: "Assignments & Labs", desc: "Discuss lab reports, deadlines & queries" },
  { id: "projects", name: "Group Projects", desc: "Coordinate presentations & teamwork" },
];

const INITIAL_MESSAGES = {
  general: [
    {
      id: 1,
      sender: "Md Kawser Ahmed",
      role: "Instructor",
      text: "Welcome to EduTasker Class Chat! Feel free to ask questions about upcoming tasks and presentations.",
      time: moment().subtract(2, "hours").format("hh:mm A"),
    },
    {
      id: 2,
      sender: "Kawser01",
      role: "Student",
      text: "Sir, when is the final submission deadline for the Lab Report?",
      time: moment().subtract(45, "minutes").format("hh:mm A"),
    },
  ],
  assignments: [
    {
      id: 3,
      sender: "Md Kawser Ahmed",
      role: "Instructor",
      text: "Please upload your Lab Report PDF inside the task submission tab before the deadline.",
      time: moment().subtract(1, "hour").format("hh:mm A"),
    },
  ],
  projects: [
    {
      id: 4,
      sender: "Kawser01",
      role: "Student",
      text: "Anyone working on the Presentation slides? Let us finalize our topic outline today.",
      time: moment().subtract(20, "minutes").format("hh:mm A"),
    },
  ],
};

const QUICK_REPLIES = ["Got it, thanks!", "When is the deadline?", "Uploaded my work", "Need help with this"];

const ClassChat = () => {
  const { user } = useSelector((state) => state.auth);
  const [activeChannel, setActiveChannel] = useState("general");
  const [messagesMap, setMessagesMap] = useState(() => {
    try {
      const saved = localStorage.getItem("edutasker_class_chat");
      return saved ? JSON.parse(saved) : INITIAL_MESSAGES;
    } catch {
      return INITIAL_MESSAGES;
    }
  });
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  const currentMessages = messagesMap[activeChannel] || [];

  useEffect(() => {
    try {
      localStorage.setItem("edutasker_class_chat", JSON.stringify(messagesMap));
    } catch {}
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messagesMap, activeChannel]);

  const handleSend = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const newMsg = {
      id: Date.now(),
      sender: user?.name || "Student",
      role: user?.isAdmin ? "Instructor" : user?.role || "Student",
      text: trimmed,
      time: moment().format("hh:mm A"),
    };

    setMessagesMap((prev) => ({
      ...prev,
      [activeChannel]: [...(prev[activeChannel] || []), newMsg],
    }));
    setInput("");
  };

  const activeMeta = CHANNELS.find((c) => c.id === activeChannel) || CHANNELS[0];

  return (
    <div className="w-full max-w-6xl mx-auto h-[calc(100vh-120px)] min-h-[520px] bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden grid grid-cols-1 md:grid-cols-12">
      {/* Left Channels Sidebar */}
      <div
        style={{ padding: "22px" }}
        className="md:col-span-4 lg:col-span-3 bg-slate-50/80 border-b md:border-b-0 md:border-r border-slate-200/80 flex flex-col justify-between"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md">
              <FaComments className="text-lg" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900">Class Chat</h2>
              <p className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                <FaCircle className="text-[7px] animate-pulse" /> Live Discussion
              </p>
            </div>
          </div>

          <div className="space-y-1.5 pt-2">
            <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 px-2">
              Study Channels
            </p>
            {CHANNELS.map((ch) => {
              const isSelected = activeChannel === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setActiveChannel(ch.id)}
                  style={{ padding: "11px 14px" }}
                  className={clsx(
                    "w-full text-left rounded-2xl transition-all cursor-pointer flex items-start gap-2.5",
                    isSelected
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-200/70"
                      : "hover:bg-white text-slate-700"
                  )}
                >
                  <FaHashtag
                    className={clsx(
                      "mt-1 text-xs shrink-0",
                      isSelected ? "text-blue-200" : "text-slate-400"
                    )}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold truncate">{ch.name}</p>
                    <p
                      className={clsx(
                        "text-[10.5px] truncate mt-0.5",
                        isSelected ? "text-blue-100" : "text-slate-400"
                      )}
                    >
                      {ch.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div
          style={{ padding: "12px 14px" }}
          className="hidden md:flex items-center gap-2.5 rounded-2xl bg-white border border-slate-200/80 mt-4"
        >
          <FaUsers className="text-blue-600 text-base shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-slate-800 truncate">
              {user?.name || "Student"}
            </p>
            <p className="text-[10.5px] text-emerald-600 font-semibold">
              Connected to workspace
            </p>
          </div>
        </div>
      </div>

      {/* Right Chat Stream */}
      <div className="md:col-span-8 lg:col-span-9 flex flex-col h-full bg-white">
        {/* Chat Header */}
        <div
          style={{ padding: "16px 24px" }}
          className="border-b border-slate-100 flex items-center justify-between bg-white"
        >
          <div>
            <h3 className="text-base font-black text-slate-900 flex items-center gap-1.5">
              <FaHashtag className="text-blue-600 text-sm" />
              <span>{activeMeta.name}</span>
            </h3>
            <p className="text-xs text-slate-500">{activeMeta.desc}</p>
          </div>
          <span className="text-xs font-bold bg-blue-50 text-blue-600 px-3 py-1 rounded-full">
            {currentMessages.length} Messages
          </span>
        </div>

        {/* Messages Area */}
        <div
          style={{ padding: "20px 24px" }}
          className="flex-1 overflow-y-auto space-y-4 bg-slate-50/40"
        >
          {currentMessages.map((msg) => {
            const isMe = msg.sender === user?.name;
            return (
              <div
                key={msg.id}
                className={clsx("flex flex-col max-w-[80%]", isMe ? "ml-auto items-end" : "items-start")}
              >
                <div className="flex items-center gap-2 mb-1 px-1">
                  <span className="text-xs font-extrabold text-slate-700">{msg.sender}</span>
                  <span
                    className={clsx(
                      "text-[10px] font-bold px-2 py-0.5 rounded-full",
                      msg.role === "Instructor"
                        ? "bg-purple-100 text-purple-700"
                        : "bg-blue-100 text-blue-700"
                    )}
                  >
                    {msg.role}
                  </span>
                  <span className="text-[10px] text-slate-400">{msg.time}</span>
                </div>
                <div
                  style={{ padding: "11px 16px" }}
                  className={clsx(
                    "rounded-2xl text-sm leading-relaxed shadow-xs",
                    isMe
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-sm"
                      : "bg-white border border-slate-200/80 text-slate-800 rounded-bl-sm"
                  )}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Quick Replies & Message Composer */}
        <div style={{ padding: "14px 20px" }} className="border-t border-slate-100 bg-white space-y-2.5">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <FaSmile className="text-slate-400 text-sm shrink-0" />
            {QUICK_REPLIES.map((qr) => (
              <button
                key={qr}
                type="button"
                onClick={() => setInput(qr)}
                style={{ padding: "5px 12px" }}
                className="text-[11px] font-bold bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-600 rounded-full whitespace-nowrap transition-colors cursor-pointer"
              >
                {qr}
              </button>
            ))}
          </div>

          <form onSubmit={handleSend} className="flex items-center gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Message #${activeMeta.name}...`}
              style={{ padding: "12px 16px" }}
              className="flex-1 bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 rounded-2xl text-sm font-medium text-slate-800 outline-none transition-all"
            />
            <button
              type="submit"
              style={{ padding: "12px 20px" }}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-2xl text-xs font-extrabold flex items-center gap-2 shadow-md shadow-blue-200/80 transition-all cursor-pointer shrink-0"
            >
              <span>Send</span>
              <FaPaperPlane className="text-xs" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ClassChat;
