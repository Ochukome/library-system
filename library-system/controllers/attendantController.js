const jwt = require("jsonwebtoken");
const LibraryAttendant = require("../models/LibraryAttendant");

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

// POST /attendants
exports.createAttendant = async (req, res) => {
  try {
    const attendant = await LibraryAttendant.create(req.body);
    res.status(201).json({ success: true, data: attendant });
  } catch (err) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue)[0];
      return res.status(400).json({
        success: false,
        message: `An attendant with that ${field} already exists.`,
      });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /attendants
exports.getAllAttendants = async (req, res) => {
  try {
    const attendants = await LibraryAttendant.find().sort({ createdAt: -1 });
    res
      .status(200)
      .json({ success: true, count: attendants.length, data: attendants });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /attendants/login  (Bonus: JWT auth)
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required." });
    }

    const attendant = await LibraryAttendant.findOne({ email }).select(
      "+password"
    );

    if (!attendant || !(await attendant.comparePassword(password))) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password." });
    }

    const token = signToken(attendant._id);

    // Remove password from output
    attendant.password = undefined;

    res.status(200).json({
      success: true,
      token,
      data: attendant,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
