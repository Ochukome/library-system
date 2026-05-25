const express = require("express");
const router = express.Router();
const {
  createStudent,
  getAllStudents,
  getStudent,
} = require("../controllers/studentController");
const { studentRules } = require("../middleware/validate");

router.route("/").get(getAllStudents).post(studentRules.create, createStudent);
router.route("/:id").get(getStudent);

module.exports = router;
