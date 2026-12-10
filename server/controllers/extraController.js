import Message from "../models/message.js";
import Resource from "../models/resource.js";
import User from "../models/user.js";
import Task from "../models/task.js";

export const getMessages = async (req, res) => {
  try {
    const messages = await Message.find()
      .populate("sender", "name role title isAdmin")
      .sort({ createdAt: 1 })
      .limit(100);
    res.status(200).json({ status: true, messages });
  } catch (error) {
    res.status(400).json({ status: false, message: error.message });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { userId } = req.user;
    const { text } = req.body;
    if (!text?.trim()) return res.status(400).json({ status: false, message: "Message cannot be empty" });

    const msg = await Message.create({ sender: userId, text: text.trim() });
    const populated = await msg.populate("sender", "name role title isAdmin");
    res.status(200).json({ status: true, message: populated });
  } catch (error) {
    res.status(400).json({ status: false, message: error.message });
  }
};

export const getResources = async (req, res) => {
  try {
    const resources = await Resource.find()
      .populate("postedBy", "name role")
      .sort({ createdAt: -1 });
    res.status(200).json({ status: true, resources });
  } catch (error) {
    res.status(400).json({ status: false, message: error.message });
  }
};

export const createResource = async (req, res) => {
  try {
    const { userId } = req.user;
    const { title, type, description, link } = req.body;
    const resource = await Resource.create({
      title,
      type: type || "Notice",
      description,
      link,
      postedBy: userId,
    });
    res.status(200).json({ status: true, resource, message: "Published successfully!" });
  } catch (error) {
    res.status(400).json({ status: false, message: error.message });
  }
};

export const deleteResource = async (req, res) => {
  try {
    await Resource.findByIdAndDelete(req.params.id);
    res.status(200).json({ status: true, message: "Notice/Resource deleted!" });
  } catch (error) {
    res.status(400).json({ status: false, message: error.message });
  }
};

export const getClassmates = async (req, res) => {
  try {
    const users = await User.find({ isActive: true }).select("name email title role isAdmin createdAt").sort({ name: 1 });
    res.status(200).json({ status: true, users });
  } catch (error) {
    res.status(400).json({ status: false, message: error.message });
  }
};

export const gradeSubmission = async (req, res) => {
  try {
    const { taskId, subId } = req.params;
    const { grade, feedback } = req.body;

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ status: false, message: "Task not found" });

    const submission = task.submissions.id(subId);
    if (!submission) return res.status(404).json({ status: false, message: "Submission not found" });

    submission.grade = grade;
    submission.feedback = feedback;
    await task.save();

    res.status(200).json({ status: true, message: "Grade & feedback saved successfully!" });
  } catch (error) {
    res.status(400).json({ status: false, message: error.message });
  }
};
