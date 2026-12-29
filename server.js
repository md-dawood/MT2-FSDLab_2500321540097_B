const express = require("express");
const fs = require("fs");
const path = require("path");
const { buildSchema, graphql } = require("graphql");

const app = express();
const PORT = 3000;

app.use(express.json());

const schema = buildSchema(`
  type Book {
    id: ID!
    title: String!
    author: String!
  }

  type Query {
    books: [Book!]!
    book(id: ID!): Book
  }
`);

const books = [
  { id: "1", title: "The Hobbit", author: "J. R. R. Tolkien" },
  { id: "2", title: "Pride and Prejudice", author: "Jane Austen" },
];

const rootValue = {
  books: () => books,
  book: ({ id }) => books.find((book) => book.id === id) || null,
};

app.get("/", (req, res) => {
  const indexPath = path.join(__dirname, "public", "index.html");

  fs.readFile(indexPath, "utf8", (error, html) => {
    if (error) {
      console.error("Could not read index.html:", error);
      res.status(500).send("Internal Server Error");
      return;
    }

    res.type("html").send(html);
  });
});

app.get("/api/message", (req, res) => {
  res.json({
    experiment: 1,
    message: "Express server is working",
  });
});

app.post("/graphql", async (req, res) => {
  const { query, variables, operationName } = req.body || {};

  if (typeof query !== "string") {
    res.status(400).json({ errors: [{ message: "A GraphQL query is required." }] });
    return;
  }

  const result = await graphql({
    schema,
    source: query,
    rootValue,
    variableValues: variables,
    operationName,
  });

  res.json(result);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`GraphQL endpoint at http://localhost:${PORT}/graphql`);
});
