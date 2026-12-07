import jwt from "jsonwebtoken";
import User from "../model/user.js";

// Put this before any route that needs a logged-in user.
// It reads the token from the "token" cookie,
// which the browser sends automatically after login.
async function protect(req, res, next) {
  try {
    // 1. Get the token from the cookie
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({ message: "Not logged in. No token." });
    }

    // 2. Check the token is real and not expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Find the user that the token belongs to
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: "User not found." });
    }

    // 4. Save the user on the request, so the next function can use it
    req.user = user;

    next(); // go on to the route
  } catch {
    // jwt.verify throws an error if the token is fake or expired
    res.status(401).json({ message: "Not logged in. Token is invalid or expired." });
  }
}

export default protect;
