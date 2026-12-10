import React, { useEffect, useState } from "react";
import moment from "moment";
import { FaBookOpen, FaBullhorn, FaExternalLinkAlt, FaPlus, FaTrash } from "react-icons/fa";
import { toast } from "sonner";
import { Title } from "../components";

const BASE_URL = (import.meta.env.VITE_APP_BASE_URL || "http://localhost:5000") + "/api";

const AdminNotices = () => {
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState("");
  const [type, setType] = useState("Notice");
  const [description, setDescription] = useState("");
  const [link, setLink] = useState("");

  const fetchResources = async () => {
    try {
      const res = await fetch(`${BASE_URL}/extra/resources`, { credentials: "include" });
      const data = await res.json();
      if (data.status) setItems(data.resources);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  const handlePublish = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${BASE_URL}/extra/resources`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ title, type, description, link }),
      });
      const data = await res.json();
      if (data.status) {
        toast.success(data.message);
        setTitle("");
        setDescription("");
        setLink("");
        fetchResources();
      }
    } catch (err) {
      toast.error("Failed to publish");
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${BASE_URL}/extra/resources/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (data.status) {
        toast.success(data.message);
        fetchResources();
      }
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <FaBullhorn className="text-teal-600 text-2xl" />
        <Title title="Post Notice & Study Resources" />
      </div>

      <form onSubmit={handlePublish} className="bg-white p-6 rounded-xl shadow-md space-y-4">
        <h3 className="font-bold text-gray-800 flex items-center gap-2">
          <FaPlus className="text-blue-600" /> Publish New Class Announcement or Slide
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (e.g., Midterm Syllabus / Lecture 6 PDF)"
            className="md:col-span-2 border rounded-lg px-3.5 py-2 text-sm outline-none focus:ring-2 ring-blue-500"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="border rounded-lg px-3.5 py-2 text-sm outline-none"
          >
            <option value="Notice">Class Notice</option>
            <option value="Resource">Study Resource</option>
          </select>
        </div>

        <textarea
          required
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Write notice details or study instructions for students..."
          className="w-full border rounded-lg p-3.5 text-sm outline-none focus:ring-2 ring-blue-500"
        />

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="url"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="Google Drive / Slides / Video Link (Optional)"
            className="flex-1 border rounded-lg px-3.5 py-2 text-sm outline-none focus:ring-2 ring-blue-500"
          />
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg text-sm font-semibold transition">
            Publish to Students
          </button>
        </div>
      </form>

      <div className="space-y-4">
        {items.map((item) => (
          <div key={item._id} className="bg-white p-5 rounded-xl shadow-md flex justify-between items-start gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-0.5 rounded-full ${item.type === "Notice" ? "bg-amber-100 text-amber-800" : "bg-teal-100 text-teal-800"}`}>
                  {item.type === "Notice" ? <FaBullhorn /> : <FaBookOpen />}
                  {item.type}
                </span>
                <span className="text-xs text-gray-400">{moment(item.createdAt).fromNow()}</span>
              </div>
              <h4 className="text-lg font-bold text-gray-800">{item.title}</h4>
              <p className="text-sm text-gray-600 whitespace-pre-line">{item.description}</p>
              {item.link && (
                <a href={item.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline pt-1">
                  <FaExternalLinkAlt /> View Attached Resource
                </a>
              )}
            </div>

            <button
              onClick={() => handleDelete(item._id)}
              title="Delete Post"
              className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition"
            >
              <FaTrash />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminNotices;
