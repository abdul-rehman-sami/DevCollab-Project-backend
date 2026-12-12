import express from "express";
import { /* register, */ login, logout, getMe } from "../controller/authenticationcontroller.js";
import protect from "../middleware/authenticationmiddleware.js";

const router = express.Router();

// These are added to "/api/auth" in app.js, so the full addresses are:
// Sign up is turned off: only existing users can log in.
// router.post("/register", register); // POST /api/auth/register
router.post("/login", login); //       POST /api/auth/login
router.post("/logout", logout); //     POST /api/auth/logout
router.get("/me", protect, getMe); //  GET  /api/auth/me  (needs to be logged in)

export default router;
