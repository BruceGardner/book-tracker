const express = require("express");
const prisma = require("../lib/prisma");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

const VALID_STATUSES = ["TO_READ", "READING", "FINISHED"];

router.use(requireAuth);

router.get("/", async (req, res) => {
  try {
    const { status } = req.query;

    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}`,
      });
    }

    const books = await prisma.book.findMany({
      where: {
        userId: req.user.id,
        ...(status ? { status } : {}),
      },
    });

    res.json(books);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong fetching books." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const book = await prisma.book.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!book) return res.status(404).json({ error: "Book not found." });
    res.json(book);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong fetching the book." });
  }
});

router.post("/", async (req, res) => {
  try {
    const { title, author, genre, status } = req.body;

    if (!title || !author || !genre) {
      return res.status(400).json({ error: "title, author, and genre are required." });
    }

    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}`,
      });
    }

    const book = await prisma.book.create({
      data: {
        title,
        author,
        genre,
        status: status || "TO_READ",
        userId: req.user.id,
      },
    });

    res.status(201).json(book);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong creating the book." });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const { title, author, genre, status } = req.body;

    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}`,
      });
    }

    const existing = await prisma.book.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ error: "Book not found." });

    const book = await prisma.book.update({
      where: { id: req.params.id },
      data: {
        ...(title && { title }),
        ...(author && { author }),
        ...(genre && { genre }),
        ...(status && { status }),
      },
    });

    res.json(book);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong updating the book." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const existing = await prisma.book.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ error: "Book not found." });

    await prisma.book.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong deleting the book." });
  }
});

module.exports = router;