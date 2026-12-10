const BASE_URL = (import.meta.env.VITE_APP_BASE_URL || "http://localhost:5000") + "/api";
import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { FaPaperPlane, FaComments } from "react-icons/fa";
import moment from "moment";
import { toast } from "sonner";
import { Title } from "../components";
import { getInitials } from "../utils";

const Chat = () => {
  const { user } = useSelector((state) => state.auth);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef(null);

  const fetchMessages = async () => {
    try {
      const res = await fetch(`${BASE_URL}/extra/chat`, { credentials: "include" });
      const data = await res.json();
      if (data.status) setMessages(data.messages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      const res = await fetch(`${BASE_URL}/extra/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (data.status) {
        setMessages((prev) => [...prev, data.message]);
        setText("");
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error("Failed to send message");
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col h-[calc(100vh-120px)]">
      <div className="mb-3 flex items-center gap-2">
        <FaComments className="text-blue-600 text-2xl" />
        <Title title="Group Discussion & Class Chat" />
      </div>

      <div className="flex-1 bg-white rounded-lg shadow-md p-4 overflow-y-auto space-y-4">
        {loading ? (
          <p className="text-center text-gray-500 py-10">Loading messages...</p>
        ) : messages.length === 0 ? (
          <p className="text-center text-gray-400 py-10">No messages yet. Start the discussion!</p>
        ) : (
          messages.map((msg) => {
            const isMe = msg?.sender?._id === user?._id;
            return (
              <div key={msg._id} className={`flex gap-3 ${isMe ? "flex-row-reverse" : ""}`}>
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${msg?.sender?.isAdmin ? "bg-purple-600" : "bg-blue-600"}`}>
                  {getInitials(msg?.sender?.name || "U")}
                </div>
                <div className={`max-w-[70%] rounded-xl px-4 py-2.5 ${isMe ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-800"}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold">
                      {isMe ? "You" : msg?.sender?.name}
                    </span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${isMe ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-600"}`}>
                      {msg?.sender?.isAdmin ? "Admin" : msg?.sender?.role || "Student"}
                    </span>
                  </div>
                  <p className="text-sm break-words">{msg.text}</p>
                  <p className={`text-[10px] mt-1 text-right ${isMe ? "text-blue-100" : "text-gray-400"}`}>
                    {moment(msg.createdAt).format("h:mm A")}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="mt-3 flex gap-2 bg-white p-2 rounded-lg shadow-md">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message to classmates or teacher..."
          className="flex-1 px-4 py-2 outline-none text-sm text-gray-800"
        />
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-md flex items-center gap-2 text-sm font-medium transition"
        >
          <FaPaperPlane /> Send
        </button>
      </form>
    </div>
  );
};

export default Chat;


