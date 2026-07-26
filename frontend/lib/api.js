const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// Thin wrapper around fetch: always includes cookies, always sends/parses JSON,
// and throws with the backend's error message so callers can just try/catch.
async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: "include", // required to send/receive the httpOnly auth cookie
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  // DELETE returns 204 with no body
  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "Something went wrong.");
  }

  return data;
}

export const api = {
  signup: (body) => request("/auth/signup", { method: "POST", body: JSON.stringify(body) }),
  signin: (body) => request("/auth/signin", { method: "POST", body: JSON.stringify(body) }),
  signout: () => request("/auth/signout", { method: "POST" }),

  getBooks: (status) =>
    request(`/books${status ? `?status=${status}` : ""}`),
  createBook: (body) => request("/books", { method: "POST", body: JSON.stringify(body) }),
  updateBook: (id, body) =>
    request(`/books/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  deleteBook: (id) => request(`/books/${id}`, { method: "DELETE" }),
};
