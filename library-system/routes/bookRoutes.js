const express = require("express");
const router = express.Router();
const {
  createBook,
  getAllBooks,
  getBook,
  updateBook,
  deleteBook,
  borrowBook,
  returnBook,
} = require("../controllers/bookController");
const { bookRules } = require("../middleware/validate");

router.route("/").get(getAllBooks).post(bookRules.create, createBook);
router
  .route("/:id")
  .get(getBook)
  .put(bookRules.update, updateBook)
  .delete(deleteBook);

router.post("/:id/borrow", bookRules.borrow, borrowBook);
router.post("/:id/return", returnBook);

module.exports = router;
