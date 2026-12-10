import User from "../models/user.js";
import Notice from "../models/notification.js";
import { createJWT } from "../utils/index.js";

export const registerUser = async (req, res) => {
  try {
    const { name, email, password, isAdmin, role, title, phone, academicId } = req.body;
    const userExist = await User.findOne({ email });

    if (userExist) {
      return res.status(400).json({ status: false, message: "User already exists" });
    }

    const user = await User.create({ name, email, password, isAdmin, role, title, phone, academicId });

    if (user) {
      isAdmin ? createJWT(res, user._id) : null;
      user.password = undefined;
      res.status(201).json(user);
    } else {
      return res.status(400).json({ status: false, message: "Invalid user data" });
    }
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ status: false, message: "Invalid email or password." });
    }
    if (!user?.isActive) {
      return res.status(401).json({ status: false, message: "User account has been deactivated" });
    }

    const isMatch = await user.matchPassword(password);
    if (user && isMatch) {
      createJWT(res, user._id);
      user.password = undefined;
      res.status(200).json(user);
    } else {
      return res.status(401).json({ status: false, message: "Invalid email or password" });
    }
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

export const logoutUser = async (req, res) => {
  try {
    res.cookie("token", "", { httpOnly: true, expires: new Date(0) });
    res.status(200).json({ message: "Logout successful" });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

export const getTeamList = async (req, res) => {
  try {
    const users = await User.find().select("name title role email phone academicId isActive");
    res.status(200).json(users);
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

export const getNotificationsList = async (req, res) => {
  try {
    const { userId } = req.user;
    const notice = await Notice.find({
      team: userId,
      isRead: { $nin: [userId] },
    }).populate("task", "title");
    res.status(201).json(notice);
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const { userId, isAdmin } = req.user;
    const { _id } = req.body;
    const id = isAdmin && userId === _id ? userId : isAdmin && userId !== _id ? _id : userId;

    const user = await User.findById(id);
    if (user) {
      user.name = req.body.name || user.name;
      user.title = req.body.title || user.title;
      user.role = req.body.role || user.role;
      if (req.body.phone !== undefined) user.phone = req.body.phone;
      if (req.body.academicId !== undefined) user.academicId = req.body.academicId;
      if (req.body.phone !== undefined) user.phone = req.body.phone;
      if (req.body.academicId !== undefined) user.academicId = req.body.academicId;
      const updatedUser = await user.save();
      user.password = undefined;
      res.status(201).json({ status: true, message: "Profile Updated Successfully.", user: updatedUser });
    } else {
      res.status(404).json({ status: false, message: "User not found" });
    }
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

export const markNotificationRead = async (req, res) => {
  try {
    const { userId } = req.user;
    const { isReadType, id } = req.query;

    if (isReadType === "all") {
      await Notice.updateMany({ team: userId, isRead: { $nin: [userId] } }, { $push: { isRead: userId } });
    } else {
      await Notice.findOneAndUpdate({ _id: id, isRead: { $nin: [userId] } }, { $push: { isRead: userId } });
    }
    res.status(201).json({ status: true, message: "Done" });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

export const changeUserPassword = async (req, res) => {
  try {
    const { userId } = req.user;
    const user = await User.findById(userId);
    if (user) {
      user.password = req.body.password;
      await user.save();
      user.password = undefined;
      res.status(201).json({ status: true, message: "Password changed successfully." });
    } else {
      res.status(404).json({ status: false, message: "User not found" });
    }
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

export const activateUserProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (user) {
      user.isActive = req.body.isActive;
      await user.save();
      res.status(201).json({ status: true, message: `User account has been ${user?.isActive ? "activated" : "disabled"}` });
    } else {
      res.status(404).json({ status: false, message: "User not found" });
    }
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

export const deleteUserProfile = async (req, res) => {
  try {
    const { id } = req.params;
    await User.findByIdAndDelete(id);
    res.status(200).json({ status: true, message: "User deleted successfully" });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email, oldPassword, newPassword } = req.body;

    if (!email || !oldPassword || !newPassword) {
      return res
        .status(400)
        .json({ status: false, message: "Email, previous password, and new password are required." });
    }

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ status: false, message: "New password must be at least 6 characters." });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    if (!user) {
      return res
        .status(404)
        .json({ status: false, message: "No account found with this email address." });
    }

    const isMatch = await user.matchPassword(oldPassword);
    if (!isMatch) {
      return res
        .status(401)
        .json({ status: false, message: "Previous password is incorrect!" });
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      status: true,
      message: "Password updated successfully! Please log in with your new password.",
    });
  } catch (error) {
    console.log(error);
    return res.status(400).json({ status: false, message: error.message });
  }
};



