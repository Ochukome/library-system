const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const libraryAttendantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Attendant name is required"],
      trim: true,
    },
    staffId: {
      type: String,
      unique: true,
      required: [true, "Staff ID is required"],
      trim: true,
    },
    // Bonus: for JWT auth
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      select: false,
    },
  },
  { timestamps: true }
);

// Hash password before saving
libraryAttendantSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password method
libraryAttendantSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model("LibraryAttendant", libraryAttendantSchema);
