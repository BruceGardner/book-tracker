import "./globals.css";

export const metadata = {
  title: "Book Tracker",
  description: "Track books you've read or want to read.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
