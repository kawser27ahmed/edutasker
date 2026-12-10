import Notice from "../models/notification.js";
import Task from "../models/task.js";
import User from "../models/user.js";
import { sendTaskSMS } from "../utils/sendSMS.js";

export const createTask = async (req, res) => {
  try {
    const { userId } = req.user;
    const { title, team, stage, date, priority, assets, description, links } = req.body;

    let text = "New task has been assigned to you";
    if (team?.length > 1) {
      text = text + ` and ${team?.length - 1} others.`;
    }
    text = text + ` The task priority is set a ${priority} priority. The task date is ${new Date(date).toDateString()}.`;

    const activity = { type: "assigned", activity: text, by: userId };

    const task = await Task.create({
      title,
      team,
      stage: stage.toLowerCase(),
      date,
      priority: priority.toLowerCase(),
      assets,
      description,
      links,
      activities: activity,
    });

        await Notice.create({ team, text, task: task._id });

    // Send instant offline SMS to assigned students
    if (team?.length > 0) {
      const assignedUsers = await User.find({ _id: { $in: team } }).select("name phone");
      const smsText = `EduTasker: New Task "${title}" assigned. Priority: ${priority.toUpperCase()}, Due: ${new Date(date).toDateString()}.`;
      sendTaskSMS(assignedUsers, smsText);
    }
    res.status(200).json({ status: true, task, message: "Task created successfully." });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

export const duplicateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findById(id);

    const newTask = await Task.create({
      ...task.toObject(),
      _id: undefined,
      title: task.title + " - Duplicate",
    });

    await newTask.save();
    res.status(200).json({ status: true, message: "Task duplicated successfully." });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

export const postTaskActivity = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.user;
    const { type, activity } = req.body;

    const task = await Task.findById(id);
    task.activities.push({ type, activity, by: userId });
    await task.save();

    res.status(200).json({ status: true, message: "Activity posted successfully." });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

export const submitTaskWork = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.user;
    const { note, link, fileName, fileData, markCompleted } = req.body;

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ status: false, message: "Task not found." });
    }

    task.submissions.push({
      submittedBy: userId,
      note,
      link,
      fileName,
      fileData,
      submittedAt: new Date(),
    });

    if (markCompleted) {
      task.stage = "completed";
    } else if (task.stage === "todo") {
      task.stage = "in progress";
    }

    task.activities.push({
      type: markCompleted ? "completed" : "in progress",
      activity: `Submitted task work${fileName ? ` (${fileName})` : ""}${note ? `: ${note}` : ""}`,
      by: userId,
    });

    await task.save();
    res.status(200).json({ status: true, message: "Task submitted successfully!" });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

export const dashboardStatistics = async (req, res) => {
  try {
    const { userId, isAdmin } = req.user;
    const allTasks = isAdmin
      ? await Task.find({ isTrashed: false }).populate({ path: "team", select: "name role title email" }).sort({ _id: -1 })
      : await Task.find({ isTrashed: false, team: { $all: [userId] } }).populate({ path: "team", select: "name role title email" }).sort({ _id: -1 });

    const users = await User.find({ isActive: true }).select("name title role isAdmin createdAt").limit(10).sort({ _id: -1 });

    const groupTaskks = allTasks.reduce((result, task) => {
      const stage = task.stage;
      result[stage] = (result[stage] || 0) + 1;
      return result;
    }, {});

    const groupData = Object.entries(
      allTasks.reduce((result, task) => {
        const { priority } = task;
        result[priority] = (result[priority] || 0) + 1;
        return result;
      }, {})
    ).map(([name, total]) => ({ name, total }));

    const totalTasks = allTasks?.length;
    const last10Task = allTasks?.slice(0, 10);

    res.status(200).json({
      status: true,
      message: "Successfully",
      totalTasks,
      last10Task,
      users: isAdmin ? users : [],
      tasks: groupTaskks,
      graphData: groupData,
    });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

export const getTasks = async (req, res) => {
  try {
    const { stage, isTrashed, search } = req.query;
    let query = { isTrashed: isTrashed ? true : false };
    if (stage) query.stage = stage;
    if (search) {
      query.title = { $regex: search, $options: "i" };
    }

    const tasks = await Task.find(query).populate({ path: "team", select: "name title email" }).sort({ _id: -1 });
    res.status(200).json({ status: true, tasks });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

export const getTask = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findById(id)
      .populate({ path: "team", select: "name title role email" })
      .populate({ path: "activities.by", select: "name" })
      .populate({ path: "submissions.submittedBy", select: "name title email" });
    res.status(200).json({ status: true, task });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

export const createSubTask = async (req, res) => {
  try {
    const { title, tag, date } = req.body;
    const { id } = req.params;

    const task = await Task.findById(id);
    task.subTasks.push({ title, date, tag });
    await task.save();

    res.status(200).json({ status: true, message: "SubTask added successfully." });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, date, team, stage, priority, assets } = req.body;

    const task = await Task.findById(id);
    task.title = title;
    task.date = date;
    task.priority = priority.toLowerCase();
    task.assets = assets;
    task.stage = stage.toLowerCase();
    task.team = team;

        await task.save();

    // Send instant offline SMS on task update
    if (team?.length > 0) {
      const assignedUsers = await User.find({ _id: { $in: team } }).select("name phone");
      const smsText = `EduTasker Update: Task "${title}" updated. Stage: ${stage.toUpperCase()}, Priority: ${priority.toUpperCase()}, Due: ${new Date(date).toDateString()}.`;
      sendTaskSMS(assignedUsers, smsText);
    }
    res.status(200).json({ status: true, message: "Task updated successfully." });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

export const trashTask = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findById(id);
    task.isTrashed = true;
    await task.save();
    res.status(200).json({ status: true, message: `Task trashed successfully.` });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

export const deleteRestoreTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { actionType } = req.query;

    if (actionType === "delete") {
      await Task.findByIdAndDelete(id);
    } else if (actionType === "deleteAll") {
      await Task.deleteMany({ isTrashed: true });
    } else if (actionType === "restore") {
      const resp = await Task.findById(id);
      resp.isTrashed = false;
      await resp.save();
    } else if (actionType === "restoreAll") {
      await Task.updateMany({ isTrashed: true }, { $set: { isTrashed: false } });
    }

    res.status(200).json({ status: true, message: `Operation performed successfully.` });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

export const gradeSubmission = async (req, res) => {
  try {
    const { id, subId } = req.params;
    const { grade, feedback } = req.body;

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ status: false, message: "Task not found." });
    }

    const submission = task.submissions.id(subId);
    if (!submission) {
      return res.status(404).json({ status: false, message: "Submission not found." });
    }

    submission.grade = grade ?? submission.grade;
    submission.feedback = feedback ?? submission.feedback;
    submission.gradedAt = new Date();

    task.activities.push({
      type: "commented",
      activity: `Graded submission (${grade || "Reviewed"})`,
      by: req.user.userId,
    });

    await task.save();

    return res.status(200).json({
      status: true,
      message: "Grade & feedback saved successfully!",
    });
  } catch (error) {
    console.log(error);
    return res.status(400).json({ status: false, message: error.message });
  }
};


