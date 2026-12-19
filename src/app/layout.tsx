import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RecordShow | Artistas para tu evento",
  description:
    "Agencia de contratación de artistas en Loja, Ecuador. Bodas, fiestas, eventos y discotecas. Cotiza por WhatsApp.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
