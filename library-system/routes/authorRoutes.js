const express = require("express");
const router = express.Router();
const {
  createAuthor,
  getAllAuthors,
  getAuthor,
  updateAuthor,
  deleteAuthor,
} = require("../controllers/authorController");
const { authorRules } = require("../middleware/validate");

router.route("/").get(getAllAuthors).post(authorRules.create, createAuthor);
router
  .route("/:id")
  .get(getAuthor)
  .put(authorRules.update, updateAuthor)
  .delete(deleteAuthor);

module.exports = router;
