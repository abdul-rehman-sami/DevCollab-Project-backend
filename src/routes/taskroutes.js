import express from "express";
import { getTasks, createTask, updateTask, deleteTask } from "../controller/taskcontroller.js";
import protect from "../middleware/authenticationmiddleware.js";

const router = express.Router();

// Every task route needs a logged-in user
router.use(protect);

// These are added to "/api/tasks" in app.js, so the full addresses are:
router.get("/", getTasks); //         GET    /api/tasks?workspaceId=1 -> list a workspace's tasks
router.post("/", createTask); //      POST   /api/tasks               -> create a task
router.put("/:id", updateTask); //    PUT    /api/tasks/123            -> edit a task
router.delete("/:id", deleteTask); // DELETE /api/tasks/123            -> delete a task

export default router;
