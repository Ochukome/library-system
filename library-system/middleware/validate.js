const { body, param, query, validationResult } = require("express-validator");

// Helper: run validations and return errors
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

// Author validations
const authorRules = {
  create: [
    body("name").notEmpty().withMessage("Author name is required").trim(),
    body("bio").optional().trim(),
    validate,
  ],
  update: [
    body("name").optional().notEmpty().withMessage("Name cannot be empty").trim(),
    body("bio").optional().trim(),
    validate,
  ],
};

// Book validations
const bookRules = {
  create: [
    body("title").notEmpty().withMessage("Book title is required").trim(),
    body("isbn").optional().trim(),
    body("authors")
      .optional()
      .isArray()
      .withMessage("Authors must be an array of IDs"),
    validate,
  ],
  update: [
    body("title").optional().notEmpty().withMessage("Title cannot be empty").trim(),
    body("isbn").optional().trim(),
    body("authors").optional().isArray().withMessage("Authors must be an array"),
    validate,
  ],
  borrow: [
    body("studentId").notEmpty().withMessage("studentId is required"),
    body("attendantId").notEmpty().withMessage("attendantId is required"),
    body("returnDate")
      .notEmpty()
      .withMessage("returnDate is required")
      .isISO8601()
      .withMessage("returnDate must be a valid date (YYYY-MM-DD)"),
    validate,
  ],
};

// Student validations
const studentRules = {
  create: [
    body("name").notEmpty().withMessage("Student name is required").trim(),
    body("email")
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Must be a valid email"),
    body("studentId").notEmpty().withMessage("Student ID is required").trim(),
    validate,
  ],
};

// Attendant validations
const attendantRules = {
  create: [
    body("name").notEmpty().withMessage("Attendant name is required").trim(),
    body("staffId").notEmpty().withMessage("Staff ID is required").trim(),
    body("email").optional().isEmail().withMessage("Must be a valid email"),
    body("password")
      .optional()
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
    validate,
  ],
};

module.exports = { authorRules, bookRules, studentRules, attendantRules };
