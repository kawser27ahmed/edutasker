const BASE_URL = (import.meta.env.VITE_APP_BASE_URL || "http://localhost:5000") + "/api";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import moment from "moment";
import { FaBookOpen, FaBullhorn, FaExternalLinkAlt, FaPlus } from "react-icons/fa";
import { toast } from "sonner";
import { Title } from "../components";

const StudyResources = () => {
  const { user } = useSelector((state) => state.auth);
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [type, setType] = useState("Resource");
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

  const handleCreate = async (e) => {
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
        setShowForm(false);
        fetchResources();
      }
    } catch (err) {
      toast.error("Failed to post");
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Title title="Study Resources & Notice Board" />
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center gap-2 text-sm font-medium"
        >
          <FaPlus /> Share Resource / Notice
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white p-6 rounded-lg shadow-md mb-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title (e.g., Lecture 5 Slides / Exam Notice)"
              className="md:col-span-2 border rounded-md px-3 py-2 text-sm outline-none focus:ring-2 ring-blue-500"
            />
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="border rounded-md px-3 py-2 text-sm outline-none"
            >
              <option value="Resource">Study Resource</option>
              <option value="Notice">Class Notice</option>
            </select>
          </div>

          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write details or instructions..."
            className="w-full border rounded-md p-3 text-sm outline-none focus:ring-2 ring-blue-500"
          />

          <input
            type="url"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="Google Drive / PDF / Video Link (Optional)"
            className="w-full border rounded-md px-3 py-2 text-sm outline-none focus:ring-2 ring-blue-500"
          />

          <button type="submit" className="bg-blue-600 text-white px-5 py-2 rounded-md text-sm font-semibold">
            Publish Now
          </button>
        </form>
      )}

      <div className="space-y-4">
        {items.length === 0 ? (
          <div className="bg-white p-10 rounded-lg shadow text-center text-gray-500">
            No study resources or notices posted yet.
          </div>
        ) : (
          items.map((item) => (
            <div key={item._id} className="bg-white p-5 rounded-lg shadow-md flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full ${item.type === "Notice" ? "bg-amber-100 text-amber-800" : "bg-blue-100 text-blue-700"}`}>
                  {item.type === "Notice" ? <FaBullhorn /> : <FaBookOpen />}
                  {item.type}
                </span>
                <span className="text-xs text-gray-400">{moment(item.createdAt).fromNow()}</span>
              </div>

              <h3 className="text-lg font-bold text-gray-800 mt-1">{item.title}</h3>
              <p className="text-sm text-gray-600 whitespace-pre-line">{item.description}</p>

              <div className="flex items-center justify-between pt-2 border-t mt-2">
                <span className="text-xs text-gray-500">
                  Posted by: <strong>{item?.postedBy?.name || user?.name}</strong>
                </span>
                {item.link && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
                  >
                    <FaExternalLinkAlt /> Open Resource Link
                  </a>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default StudyResources;


