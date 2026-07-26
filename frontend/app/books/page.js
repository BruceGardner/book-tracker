"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../lib/api";

const STATUSES = ["TO_READ", "READING", "FINISHED"];

export default function BooksPage() {
  const router = useRouter();
  const [books, setBooks] = useState([]);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    author: "",
    genre: "",
    status: "TO_READ",
  });

  async function loadBooks(status) {
    try {
      setError("");
      const data = await api.getBooks(status);
      setBooks(data);
    } catch (err) {
      // Not signed in (or session expired) -> bounce to login
      router.push("/login");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBooks(filter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  async function handleLogout() {
    await api.signout();
    router.push("/login");
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await api.createBook(form);
      setForm({ title: "", author: "", genre: "", status: "TO_READ" });
      loadBooks(filter);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await api.deleteBook(id);
      loadBooks(filter);
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(book) {
    setEditingId(book.id);
  }

  async function handleUpdateStatus(id, status) {
    try {
      await api.updateBook(id, { status });
      setEditingId(null);
      loadBooks(filter);
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <main>Loading...</main>;

  return (
    <main>
      <nav>
        <h1>My Books</h1>
        <button onClick={handleLogout}>Log Out</button>
      </nav>

      {error && <p className="error">{error}</p>}

      <h2>Add a Book</h2>
      <form onSubmit={handleCreate}>
        <div>
          <input
            type="text"
            placeholder="Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>
        <div>
          <input
            type="text"
            placeholder="Author"
            required
            value={form.author}
            onChange={(e) => setForm({ ...form, author: e.target.value })}
          />
        </div>
        <div>
          <input
            type="text"
            placeholder="Genre"
            required
            value={form.genre}
            onChange={(e) => setForm({ ...form, genre: e.target.value })}
          />
        </div>
        <div>
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <button type="submit">Add Book</button>
      </form>

      <h2>Filter</h2>
      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="">All</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>

      <h2>Books ({books.length})</h2>
      {books.length === 0 && <p>No books yet.</p>}
      {books.map((book) => (
        <div className="book-card" key={book.id}>
          <strong>{book.title}</strong> by {book.author} — {book.genre}
          <div className="row">
            {editingId === book.id ? (
              <select
                defaultValue={book.status}
                onChange={(e) => handleUpdateStatus(book.id, e.target.value)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            ) : (
              <span>{book.status}</span>
            )}
            <button onClick={() => startEdit(book)}>Edit Status</button>
            <button onClick={() => handleDelete(book.id)}>Delete</button>
          </div>
        </div>
      ))}
    </main>
  );
}
