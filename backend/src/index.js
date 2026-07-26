require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const bookRoutes = require("./routes/books");

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true, // required so the browser sends/receives the auth cookie
  })
);

app.get("/", (req, res) => res.json({ status: "ok" }));

app.use("/auth", authRoutes);
app.use("/books", bookRoutes);

// catch-all 404
app.use((req, res) => res.status(404).json({ error: "Not found." }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Book tracker API running on port ${PORT}`));
