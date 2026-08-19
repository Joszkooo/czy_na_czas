import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Czy na czas? — status wypłaty",
  description: "Jedyne źródło prawdy o tym, czy wypłata dziś wpłynęła.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl">
      <body className="grid-bg min-h-dvh antialiased">{children}</body>
    </html>
  );
}
