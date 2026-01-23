import express from "express";
import db from "../db.js";
import axios from "axios";

const router = express.Router();

// GET all books
router.get("/", async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM books ORDER BY id DESC");
    res.render("index", { books: result.rows });
  } catch (err) {
    console.log(err);
    res.send("Error fetching books");
  }
});

// Show add form
router.get("/add", (req, res) => {
  res.render("add");
});

// Add new book
router.post("/add", async (req, res) => {
  try {
    const { title, author, rating, notes, date_read } = req.body;

    // Call Open Library API
    const response = await axios.get(
      `https://openlibrary.org/search.json?title=${encodeURIComponent(title)}`
    );

    console.log(response.data.docs[0]); // DEBUG LINE

    const cover_id = response.data.docs[0]?.cover_i || null;

    await db.query(
      "INSERT INTO books (title, author, rating, notes, cover_id, date_read) VALUES ($1,$2,$3,$4,$5,$6)",
      [title, author, rating, notes, cover_id, date_read]
    );

    res.redirect("/");
  } catch (err) {
    console.log("API ERROR:", err.message);
    res.send("Error adding book");
  }
});


router.get("/edit/:id", async (req, res) => {
  const result = await db.query(
    "SELECT * FROM books WHERE id = $1",
    [req.params.id]
  );
  res.render("edit", { book: result.rows[0] });
});


router.post("/edit/:id", async (req, res) => {
  try {
    const { title, author, rating, notes, cover_id, date_read } = req.body;
    await db.query(
      "UPDATE books SET title=$1, author=$2, rating=$3, notes=$4, cover_id=$5, date_read=$6 WHERE id=$7",
      [title, author, rating, notes, cover_id, date_read, req.params.id]
    );  

    res.redirect("/");
  } catch (err) {
    console.log(err);
    res.send("Error updating book");
  }
});


// Delete book
router.post("/delete/:id", async (req, res) => {
  try {
    await db.query("DELETE FROM books WHERE id = $1", [req.params.id]);
    res.redirect("/");
  } catch (err) {
    console.log(err);
    res.send("Error deleting book");
  }
});

export default router;
