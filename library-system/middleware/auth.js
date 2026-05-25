const jwt = require("jsonwebtoken");
const LibraryAttendant = require("../models/LibraryAttendant");

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Not authorized. No token provided.",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.attendant = await LibraryAttendant.findById(decoded.id);
    if (!req.attendant) {
      return res.status(401).json({ success: false, message: "User not found." });
    }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid token." });
  }
};

module.exports = { protect };
