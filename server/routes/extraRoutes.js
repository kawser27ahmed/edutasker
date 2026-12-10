import express from "express";
import {
  createResource,
  deleteResource,
  getClassmates,
  getMessages,
  getResources,
  gradeSubmission,
  sendMessage,
} from "../controllers/extraController.js";
import { isAdminRoute, protectRoute } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/chat", protectRoute, getMessages);
router.post("/chat", protectRoute, sendMessage);

router.get("/resources", protectRoute, getResources);
router.post("/resources", protectRoute, createResource);
router.delete("/resources/:id", protectRoute, isAdminRoute, deleteResource);

router.get("/classmates", protectRoute, getClassmates);
router.put("/grade/:taskId/:subId", protectRoute, isAdminRoute, gradeSubmission);

export default router;
