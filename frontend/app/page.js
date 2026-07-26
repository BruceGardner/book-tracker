import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Book Tracker</h1>
      <p>Keep track of books you've read or want to read.</p>
      <div className="row">
        <Link href="/login">Login</Link>
        <Link href="/signup">Sign Up</Link>
        <Link href="/books">My Books</Link>
      </div>
    </main>
  );
}
