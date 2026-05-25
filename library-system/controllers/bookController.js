const Book = require("../models/Book");
const Student = require("../models/Student");
const LibraryAttendant = require("../models/LibraryAttendant");

// POST /books
exports.createBook = async (req, res) => {
  try {
    // Bonus: prevent duplicate ISBN
    if (req.body.isbn) {
      const existing = await Book.findOne({ isbn: req.body.isbn });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `A book with ISBN "${req.body.isbn}" already exists.`,
        });
      }
    }

    const book = await Book.create(req.body);
    await book.populate("authors");
    res.status(201).json({ success: true, data: book });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: "Duplicate ISBN." });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /books  (with pagination + search bonus)
exports.getAllBooks = async (req, res) => {
  try {
    const { title, author, page = 1, limit = 10, overdue } = req.query;

    // Build query filter
    let filter = {};

    if (title) {
      filter.title = { $regex: title, $options: "i" };
    }

    // Bonus: overdue filter
    if (overdue === "true") {
      filter.status = "OUT";
      filter.returnDate = { $lt: new Date() };
    }

    // Bonus: search by author name
    if (author) {
      const Author = require("../models/Author");
      const matchingAuthors = await Author.find({
        name: { $regex: author, $options: "i" },
      }).select("_id");
      const authorIds = matchingAuthors.map((a) => a._id);
      filter.authors = { $in: authorIds };
    }

    // Pagination
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const total = await Book.countDocuments(filter);
    const books = await Book.find(filter)
      .populate("authors")
      .populate("borrowedBy")
      .populate("issuedBy")
      .skip(skip)
      .limit(limitNum)
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: books.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      data: books,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /books/:id
exports.getBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate("authors")
      .populate("borrowedBy")
      .populate("issuedBy");

    if (!book) {
      return res.status(404).json({ success: false, message: "Book not found" });
    }

    // Build response — include borrowing details only when OUT
    const bookData = book.toObject();
    const response = { success: true, data: bookData };

    if (book.status === "OUT") {
      response.borrowingInfo = {
        student: book.borrowedBy,
        issuedBy: book.issuedBy,
        returnDate: book.returnDate,
        isOverdue: book.isOverdue,
      };
    }

    res.status(200).json(response);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /books/:id
exports.updateBook = async (req, res) => {
  try {
    // Prevent changing status directly via update — use borrow/return endpoints
    delete req.body.status;
    delete req.body.borrowedBy;
    delete req.body.issuedBy;
    delete req.body.returnDate;

    const book = await Book.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("authors");

    if (!book) {
      return res.status(404).json({ success: false, message: "Book not found" });
    }
    res.status(200).json({ success: true, data: book });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: "Duplicate ISBN." });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /books/:id
exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: "Book not found" });
    }
    res.status(200).json({ success: true, message: "Book deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /books/:id/borrow
exports.borrowBook = async (req, res) => {
  try {
    const { studentId, attendantId, returnDate } = req.body;
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ success: false, message: "Book not found" });
    }

    // Rule: book must be IN
    if (book.status !== "IN") {
      return res.status(400).json({
        success: false,
        message: "Book is already borrowed and not available.",
      });
    }

    // Validate student exists
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    // Validate attendant exists
    const attendant = await LibraryAttendant.findById(attendantId);
    if (!attendant) {
      return res
        .status(404)
        .json({ success: false, message: "Library attendant not found" });
    }

    // Update book
    book.status = "OUT";
    book.borrowedBy = studentId;
    book.issuedBy = attendantId;
    book.returnDate = new Date(returnDate);
    await book.save();

    await book.populate(["authors", "borrowedBy", "issuedBy"]);

    res.status(200).json({
      success: true,
      message: "Book borrowed successfully",
      data: book,
      borrowingInfo: {
        student: book.borrowedBy,
        issuedBy: book.issuedBy,
        returnDate: book.returnDate,
        isOverdue: book.isOverdue,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /books/:id/return
exports.returnBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate([
      "authors",
      "borrowedBy",
      "issuedBy",
    ]);

    if (!book) {
      return res.status(404).json({ success: false, message: "Book not found" });
    }

    // Rule: book must be OUT
    if (book.status !== "OUT") {
      return res.status(400).json({
        success: false,
        message: "Book is not currently borrowed.",
      });
    }

    const wasOverdue = book.isOverdue;

    // Clear borrowing info
    book.status = "IN";
    book.borrowedBy = null;
    book.issuedBy = null;
    book.returnDate = null;
    await book.save();

    res.status(200).json({
      success: true,
      message: wasOverdue
        ? "Book returned successfully (was overdue)."
        : "Book returned successfully.",
      data: book,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
