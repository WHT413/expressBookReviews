const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// Register a new user
public_users.post("/register", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }
  if (!isValid(username)) {
    return res.status(409).json({ message: "Customer already exists!" });
  }
  users.push({ username, password });
  return res.status(200).json({ message: "Customer successfully registered. Now you can login" });
});

// Task 1: Get the book list available in the shop
public_users.get('/', async function (req, res) {
  try {
    const allBooks = await new Promise((resolve) => resolve(books));
    return res.status(200).send(JSON.stringify(allBooks, null, 4));
  } catch (err) {
    return res.status(500).json({ message: "Error retrieving books" });
  }
});

// Task 2: Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  new Promise((resolve, reject) => {
    if (books[isbn]) {
      resolve(books[isbn]);
    } else {
      reject({ status: 404, message: `Book with ISBN ${isbn} not found` });
    }
  })
    .then((book) => res.status(200).send(JSON.stringify(book, null, 4)))
    .catch((err) => res.status(err.status || 500).json({ message: err.message }));
});

// Task 3: Get book details based on author
public_users.get('/author/:author', async function (req, res) {
  const author = req.params.author;
  try {
    const booksByAuthor = await new Promise((resolve) => {
      const matched = [];
      for (const isbn of Object.keys(books)) {
        if (books[isbn].author.toLowerCase() === author.toLowerCase()) {
          matched.push({ isbn, title: books[isbn].title, reviews: books[isbn].reviews });
        }
      }
      resolve(matched);
    });
    if (booksByAuthor.length > 0) {
      return res.status(200).send(JSON.stringify({ booksbyauthor: booksByAuthor }, null, 4));
    }
    return res.status(404).json({ message: `No books found by author ${author}` });
  } catch (err) {
    return res.status(500).json({ message: "Error retrieving books by author" });
  }
});

// Task 4: Get all books based on title
public_users.get('/title/:title', async function (req, res) {
  const title = req.params.title;
  try {
    const booksByTitle = await new Promise((resolve) => {
      const matched = [];
      for (const isbn of Object.keys(books)) {
        if (books[isbn].title.toLowerCase() === title.toLowerCase()) {
          matched.push({ isbn, author: books[isbn].author, reviews: books[isbn].reviews });
        }
      }
      resolve(matched);
    });
    if (booksByTitle.length > 0) {
      return res.status(200).send(JSON.stringify({ booksbytitle: booksByTitle }, null, 4));
    }
    return res.status(404).json({ message: `No books found with title ${title}` });
  } catch (err) {
    return res.status(500).json({ message: "Error retrieving books by title" });
  }
});

// Task 5: Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
  }
  return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
});

// Task 10: Get the list of books available in the shop using async/await with Axios
const getAllBooks = async (baseUrl = 'http://localhost:5000') => {
  try {
    const response = await axios.get(`${baseUrl}/`);
    return response.data;
  } catch (error) {
    throw new Error(`Error fetching all books: ${error.message}`);
  }
};

// Task 11: Get book details based on ISBN using Promise callbacks with Axios
const getBookByISBN = (isbn, baseUrl = 'http://localhost:5000') => {
  return axios
    .get(`${baseUrl}/isbn/${encodeURIComponent(isbn)}`)
    .then((response) => response.data)
    .catch((error) => {
      throw new Error(`Error fetching book by ISBN ${isbn}: ${error.message}`);
    });
};

// Task 12: Get book details based on Author using async/await with Axios
const getBooksByAuthor = async (author, baseUrl = 'http://localhost:5000') => {
  try {
    const response = await axios.get(`${baseUrl}/author/${encodeURIComponent(author)}`);
    return response.data;
  } catch (error) {
    throw new Error(`Error fetching books by author ${author}: ${error.message}`);
  }
};

// Task 13: Get book details based on Title using async/await with Axios
const getBooksByTitle = async (title, baseUrl = 'http://localhost:5000') => {
  try {
    const response = await axios.get(`${baseUrl}/title/${encodeURIComponent(title)}`);
    return response.data;
  } catch (error) {
    throw new Error(`Error fetching books by title ${title}: ${error.message}`);
  }
};

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
