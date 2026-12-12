import express from "express";
import {
  getMembers,
  createMember,
  updateMember,
  deleteMember,
} from "../controller/membercontroller.js";
import protect from "../middleware/authenticationmiddleware.js";

const router = express.Router();

// Every member route needs a logged-in user
router.use(protect);

// These are added to "/api/members" in app.js, so the full addresses are:
router.get("/", getMembers); //        GET    /api/members      -> list all members
router.post("/", createMember); //     POST   /api/members      -> add a member
router.put("/:id", updateMember); //   PUT    /api/members/123  -> edit a member
router.delete("/:id", deleteMember); // DELETE /api/members/123  -> remove a member

export default router;
