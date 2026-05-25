const express = require("express");
const router = express.Router();
const {
  createAttendant,
  getAllAttendants,
  login,
} = require("../controllers/attendantController");
const { attendantRules } = require("../middleware/validate");

router.post("/login", login);
router
  .route("/")
  .get(getAllAttendants)
  .post(attendantRules.create, createAttendant);

module.exports = router;
