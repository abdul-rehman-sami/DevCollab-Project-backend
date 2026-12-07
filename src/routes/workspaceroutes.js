import express from "express";
import {
  getWorkspaces,
  getWorkspace,
  createWorkspace,
  updateWorkspace,
  deleteWorkspace,
} from "../controller/workspacecontroller.js";
import protect from "../middleware/authenticationmiddleware.js";

const router = express.Router();

// Every workspace route needs a logged-in user
router.use(protect);

// These are added to "/api/workspaces" in app.js, so the full addresses are:
router.get("/", getWorkspaces); //         GET    /api/workspaces      -> list my workspaces
router.post("/", createWorkspace); //      POST   /api/workspaces      -> create a workspace
router.get("/:id", getWorkspace); //       GET    /api/workspaces/123  -> read one workspace
router.put("/:id", updateWorkspace); //    PUT    /api/workspaces/123  -> edit a workspace
router.delete("/:id", deleteWorkspace); // DELETE /api/workspaces/123  -> delete a workspace

export default router;
