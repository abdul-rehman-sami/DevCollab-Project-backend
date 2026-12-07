import jwt from "jsonwebtoken";

// Make a JWT token that holds the user's id,
// and save it in a cookie called "token".
// The token and the cookie both last 7 days.
function generateToken(res, userId) {
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  res.cookie("token", token, {
    httpOnly: true, // JavaScript in the browser can't read it (safer)
    secure: process.env.NODE_ENV === "production", // only over https when live
    sameSite: "strict", // only sent from our own website
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days, in milliseconds
  });

  return token;
}

export default generateToken;
