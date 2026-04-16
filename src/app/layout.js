import "./globals.css";

export const metadata = {
  title: "Flight Tracker - Live Flight Status",
  description: "Search and track any flight with real-time status, departure, and arrival information.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
